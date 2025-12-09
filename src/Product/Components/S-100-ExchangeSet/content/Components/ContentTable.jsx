import React, { useCallback, useMemo, useState } from "react";
import { Table } from "react-bootstrap";
import ContentSignModal from "../ContentSignModal";
import { deleteContentFromExchangeSet, unSignContent } from "../../APIServices/ContentService";
import { toast } from "react-toastify";
import { useS100ExchangeSet } from "../../Context/S100ExchangeSetContext";
import { getWorkspaceCache } from "../../APIServices/authCache";
import { MESSAGES } from "../Utils";
import CustomConfirmModel from "../../../../Reusable/CustomConfirmModel";
import PropTypes from 'prop-types'; // Import PropTypes

const ContentTable = ({
    paginatedData = [],
    filteredData = [],
    selectedRows = [],
    loading = false,
    setLoading,
    setSortConfig,
    sortConfig,
    setSelectedRows,
    setContentData,
    fetchContents
}) => {
    const { selectedExchangeSet } = useS100ExchangeSet();
    const workspace = useMemo(() => getWorkspaceCache(), []);
    const [showSignModal, setShowSignModal] = useState(false);
    const [signingContent, setSigningContent] = useState(null);
    const [showUnsignConfirm, setShowUnsignConfirm] = useState(false);
    const [targetSignItem, setTargetSignItem] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const handleSelectAll = useCallback((e) => {
        const checked = e.target.checked;
        if (checked) setSelectedRows(filteredData.map((c) => c.id));
        else setSelectedRows([]);
    }, [filteredData]);

    const handleRowCheckboxChange = useCallback((id) => {
        setSelectedRows((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
    }, []);

    const isAllSelected = useMemo(() => filteredData.length > 0 && filteredData.every((i) => selectedRows.includes(i.id)), [filteredData, selectedRows]);

    const handleSort = useCallback((key) => {
        setSortConfig((prev) => ({ key, direction: prev.key === key && prev.direction === 'ascending' ? 'descending' : 'ascending' }));
    }, []);

    const renderHeader = (key, title) => {
        const isCurrent = sortConfig.key === key;
        const iconClass = isCurrent ? (sortConfig.direction === 'ascending' ? 'bi-sort-up' : 'bi-sort-down') : 'bi-sort-alpha-down';
        return (
            <th onClick={() => handleSort(key)} style={{ cursor: 'pointer' }}>
                {title} <i className={`bi ${iconClass}`} style={{ fontSize: '0.8em', marginLeft: 6 }} />
            </th>
        );
    };

    const handleDeleteClick = useCallback((item) => {
        if (!item) return;
        if (item.status === 'pending') {
            setContentData((prev) => prev.filter((c) => c.id !== item.id));
            setSelectedRows((prev) => prev.filter((id) => id !== item.id));
            toast.info(`Removed pending file "${item.fileName}"`);
            return;
        }
        setDeleteTarget(item);
        setConfirmDelete(true);
    }, []);

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setConfirmDelete(false);
        setLoading(true);
        try {
            if (!selectedExchangeSet) throw new Error(MESSAGES.apiResponseError.missingExchangeSetID);
            if (!workspace) throw new Error(MESSAGES.apiResponseError.missingWorkspaceID);

            const apiDeleteResponse = await deleteContentFromExchangeSet(workspace, selectedExchangeSet, deleteTarget.fileName);

            if (typeof apiDeleteResponse === 'string' && apiDeleteResponse.toLowerCase().includes('locked')) {
                toast.info(apiDeleteResponse);
            } else {
                toast.success(apiDeleteResponse || MESSAGES.apiResponseSuccess.deleteContent);
                setContentData((prev) => prev.filter((c) => c.fileName !== deleteTarget.fileName));
                setSelectedRows((prev) => prev.filter((id) => id !== deleteTarget.id));
            }
        } catch (err) {
            console.error('Delete Error:', err);
            toast.error(err?.message || MESSAGES.apiResponseError.deleteContent);
        } finally {
            setDeleteTarget(null);
            setLoading(false);
        }
    }

    const handleConfirmUnsign = async () => {
        if (!targetSignItem) return;
        setShowUnsignConfirm(false);
        setLoading(true);
        try {
            const apiUnSignRespone = await unSignContent(workspace, selectedExchangeSet, targetSignItem.fileName);
            toast.success(apiUnSignRespone || `Successfully unsigned ${targetSignItem.fileName}`);
            setContentData((prev) => prev.map((c) => c.fileName === targetSignItem.fileName ? { ...c, signed: 'unsigned' } : c));
        } catch (err) {
            console.error('Unsign Error:', err);
            toast.error(`Failed to unsign content: ${err?.message || err}`);
        } finally {
            setTargetSignItem(null);
            setLoading(false);
        }
    }

    const renderContentActionButtons = useCallback((row) => {
        const isSigned = row.signed && row.signed !== 'unsigned';

        const handleSignClick = () => {
            setTargetSignItem(row);
            setSigningContent(row);
            setShowSignModal(true);
        };

        const handleUnsignClick = () => {
            if (isSigned) {
                setTargetSignItem(row);
                setShowUnsignConfirm(true);
            }
        };

        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {row.status !== 'pending' && (
                    <>
                        <span
                            className={`action-sign-toggle text-success`}
                            title={isSigned ? `Re-sign (${row.signed})` : "Sign Content"}
                            onClick={handleSignClick}
                            style={{ cursor: 'pointer' }}
                        >
                            <i className="bi bi-pencil-square"></i>
                        </span>
                        <span
                            className={`action-unsign ${isSigned ? 'text-danger' : 'text-secondary'}`}
                            title={isSigned ? "Unsign Content" : "Not Signed"}
                            onClick={handleUnsignClick}
                            style={{ cursor: isSigned ? 'pointer' : 'not-allowed' }}
                        >
                            <i className={`bi ${isSigned ? 'bi-pencil-square' : 'bi-pencil-square'}`}></i>
                        </span>
                    </>
                )}
                <span
                    className="action-delete text-danger"
                    title="Delete"
                    onClick={() => handleDeleteClick(row)}
                    style={{ cursor: 'pointer' }}
                >
                    <i className="bi bi-trash"></i>
                </span>
            </div>
        );
    }, [handleDeleteClick]);

    const getMaxProductNameDisplay = (data) => {
        const MAX_LENGTH = 50;
        if (!data) return '';
        if (data.length > MAX_LENGTH) return <span title={data} style={{ display: 'inline-block', maxWidth: 300, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{data}</span>;
        return data;
    };

    return (
        <>
            <Table responsive bordered striped className="mb-3 w-100">
                <thead>
                    <tr>
                        <th style={{ width: 30 }} className="text-center">
                            <input
                                type="checkbox"
                                checked={isAllSelected}
                                onChange={handleSelectAll}
                                disabled={loading || filteredData.length === 0}
                            />
                        </th>
                        {renderHeader("displayName", "Product")}
                        {renderHeader("productType", "Product Type")}
                        {renderHeader("contentType", "Content Type")}
                        {renderHeader("status", "Content Status")}
                        {renderHeader("signed", "Sign Status")}
                        <th className="text-center">Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {paginatedData.length > 0 ? (
                        paginatedData.map((row) => (
                            <tr key={row.id}>
                                <td className="text-center">
                                    <input
                                        type="checkbox"
                                        checked={selectedRows.includes(row.id)}
                                        onChange={() => handleRowCheckboxChange(row.id)}
                                        disabled={loading}
                                    />
                                </td>
                                <td>{getMaxProductNameDisplay(row.displayName)}</td>
                                <td>{row.productType}</td>
                                <td className="text-center">{row.contentType}</td>
                                <td className="text-center">
                                    <span
                                        className={`badge ${row.status === "pending"
                                            ? "bg-warning text-dark"
                                            : "bg-success"
                                            }`}
                                    >
                                        {row.status === "pending"
                                            ? "Pending (Unsaved)"
                                            : "Saved"}
                                    </span>
                                </td>
                                <td className="text-center">
                                    <span
                                        className={`badge ${row.signed === "unsigned"
                                            ? "bg-danger"
                                            : "bg-success"
                                            }`}
                                    >
                                        {row.signed}
                                    </span>
                                </td>
                                <td className="text-center">
                                    {renderContentActionButtons(row)}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={7} className="text-center">
                                No content files found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </Table>

            <ContentSignModal show={showSignModal} setShow={setShowSignModal}
                workspacePath={workspace} selectedExchangeSetId={selectedExchangeSet}
                content={signingContent} fetchContents={fetchContents} />

            <CustomConfirmModel show={showUnsignConfirm} title="Unsign Content"
                content={`Are you sure you want to unsign "${targetSignItem?.fileName}"?`}
                onHide={() => { setShowUnsignConfirm(false); setTargetSignItem(null); }}
                onSaveChanges={handleConfirmUnsign} isSaving={loading} />

            <CustomConfirmModel show={confirmDelete} title="Delete Content"
                content={`Are you sure you want to delete "${deleteTarget?.fileName}"?`}
                onHide={() => setConfirmDelete(false)} onSaveChanges={handleDelete} isSaving={loading} />
        </>
    );
};

// Adding PropTypes
ContentTable.propTypes = {
    paginatedData: PropTypes.array.isRequired,
    filteredData: PropTypes.array.isRequired,
    selectedRows: PropTypes.array.isRequired,
    loading: PropTypes.bool.isRequired,
    setLoading: PropTypes.func.isRequired,
    setSortConfig: PropTypes.func.isRequired,
    sortConfig: PropTypes.object.isRequired,
    setSelectedRows: PropTypes.func.isRequired,
    setContentData: PropTypes.func.isRequired,
    fetchContents: PropTypes.func.isRequired
};

export default ContentTable;
