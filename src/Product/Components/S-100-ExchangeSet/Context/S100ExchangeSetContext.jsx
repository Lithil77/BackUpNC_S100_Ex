import React, { createContext, useState, useContext, useEffect } from 'react';
import PropTypes from 'prop-types'; 
import { setAuthKey } from '../APIServices/authCache';
import { getWorkspacePreferences, listWorkspaces } from '../APIServices/WorkspaceService';
import { listExchangeSets } from '../APIServices/ExchangeSetService';

const S100ExchangeSetContext = createContext();

export const S100ExchangeSetProvider = ({ children }) => {
    useEffect(() => {
        setAuthKey('D89D11D265B19CA5C2BE97A7FCB1EF21');
    }, []);

    const [workspaceList, setWorkspaceList] = useState([]);
    const [selectedWorkspace, setSelectedWorkspace] = useState('');
    const [exchangeSets, setExchangeSets] = useState([]);
    const [selectedExchangeSet, setSelectedExchangeSet] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const updateWorkspaceList = (data) => {
        setWorkspaceList(data);
    };

    const updateSelectedWorkspace = (value) => {
        setSelectedWorkspace(value);
    };

    const updateExchangeSetData = (data) => {
        setExchangeSets(data);
    };

    const updateSelectedExchangeSet = (value) => {
        setSelectedExchangeSet(value);
    };

    const getWorkspaces = async () => {
        setIsLoading(true);
        try {
            const workspaceList = await listWorkspaces();
            if (workspaceList && Array.isArray(workspaceList) && workspaceList.length > 0) {
                const filteredWorkspaceList = workspaceList.filter(workspace => workspace !== 'etc');
                if (filteredWorkspaceList.length > 0) {
                    setWorkspaceList(filteredWorkspaceList);
                    if (!selectedWorkspace) {
                        setSelectedWorkspace(filteredWorkspaceList[0]);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching workspaces:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getExchangeSets = async () => {
        if (selectedWorkspace) {
            setIsLoading(true);
            try {
                const data = await listExchangeSets(selectedWorkspace);
                if (data && Array.isArray(data)) {
                    const formattedData = data.map((item, idx) => ({
                        id: idx,
                        exchangeSetId: item.exchangesetId,
                        lockStatus: item.lockStatus,
                        signStatus: item.signStatus,
                    }));
                    updateExchangeSetData(formattedData);
                }
            } catch (error) {
                console.error('Error fetching exchange sets:', error);
            } finally {
                setIsLoading(false);
            }
        }
    };

    const getWorkspacePreferencesList = async () => {
        if (selectedWorkspace) {
            try {
                const prefs = await getWorkspacePreferences(selectedWorkspace);
                if (prefs) {
                    const { pubKey, privateKey, certificate, signingKeys } = prefs;
                    return {
                        publicKey: pubKey ? { name: pubKey } : null,
                        privateKey: privateKey ? { name: privateKey } : null,
                        certificate: certificate ? { name: certificate } : null,
                        signingKeys: signingKeys ? { name: signingKeys[0] } : null,
                    };
                }
            } catch (error) {
                console.error('Error fetching preferences:', error);
            }
        }
    };

    useEffect(() => {
        getWorkspaces();
    }, []);

    useEffect(() => {
        if (selectedWorkspace) {
            getExchangeSets();
            getWorkspacePreferencesList();
        }
    }, [selectedWorkspace]);

    return (
        <S100ExchangeSetContext.Provider
            value={{
                workspaceList,
                updateWorkspaceList,
                getWorkspaces,
                selectedWorkspace,
                updateSelectedWorkspace,
                exchangeSets,
                updateExchangeSetData,
                getExchangeSets,
                getWorkspacePreferencesList,
                updateSelectedExchangeSet,
                selectedExchangeSet,
                isLoading,
            }}
        >
            {children}
        </S100ExchangeSetContext.Provider>
    );
};

S100ExchangeSetProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export const useS100ExchangeSet = () => {
    return useContext(S100ExchangeSetContext);
};
