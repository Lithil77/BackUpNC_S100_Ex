import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Card, Form, Row } from 'react-bootstrap';
import { toast } from 'react-toastify';

import { useColor } from '../../../../Context/ColorContext';
import { StyledButton, StyledLoaderInner, StyledLoaderWraper } from '../../../Reusable/StyledComponent';

import {
    getAllContents,
    uploadMultipleFilesToExchangeSet,
    addDatasetToExchangeSet,
    addSupportingFileToExchangeSet,
    addProductCatalogueToExchangeSet
} from '../APIServices/ContentService';

import { getWorkspaceCache } from '../APIServices/authCache';
import { useS100ExchangeSet } from '../Context/S100ExchangeSetContext';

import { MESSAGES, getFileTypeInfo, uid } from './Utils';
import UploadFiles from './Components/UploadFiles';
import ContentPagination from './Components/ContentPagination';
import ContentTable from './Components/ContentTable';
import ContentToolbar from './Components/ContentToolbar';

export default function Content() {

    const { exchangeSets, selectedExchangeSet, updateSelectedExchangeSet } = useS100ExchangeSet();
    const { backgroundColor, textColor, borderColor, cardbodyColor, fontFamily } = useColor();

    const [contentData, setContentData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedRows, setSelectedRows] = useState([]);

    // ⭐ NEW — upload mode from UploadFiles.jsx
    const [uploadMode, setUploadMode] = useState(null);
    // values: dataset | support | catalogue | folder

    const workspace = useMemo(() => getWorkspaceCache(), []);

    // Table state
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);
    const [sortConfig, setSortConfig] = useState({ key: 'fileName', direction: 'ascending' });

    // Set default ExchangeSet
    useEffect(() => {
        if (exchangeSets?.length > 0 && !selectedExchangeSet) {
            updateSelectedExchangeSet(exchangeSets[0].exchangesetId);
        }
    }, [exchangeSets, selectedExchangeSet, updateSelectedExchangeSet]);

    // Fetch contents
    const fetchContents = useCallback(async () => {
        if (!selectedExchangeSet) return;

        setLoading(true);
        try {
            const result = await getAllContents(workspace, selectedExchangeSet);

            const contents = Array.isArray(result)
                ? result
                : result?.data ?? result?.contents ?? [];

            const processed = contents
                .filter(file => file?.fileName && !['CATALOG.SIGN', 'CATALOG.XML'].includes(file.fileName.toUpperCase()))
                .map(file => {
                    const { productType, contentType } = getFileTypeInfo(file.fileName);
                    return {
                        id: uid(),
                        fileName: file.fileName,
                        displayName: file.fileName,
                        productType: productType || 'Unknown',
                        contentType: contentType || '',
                        exchangeSetId: file.exchangesetId || selectedExchangeSet,
                        fileObject: null,
                        filePath: file.location || '',
                        signed: file.signed ?? 'unsigned',
                        status: 'saved',
                    };
                });

            setContentData(processed);
            setSelectedRows([]);
        } catch (err) {
            console.error('fetchContents error', err);
            toast.error(MESSAGES.apiResponseError.fetchContents);
            setContentData([]);
        } finally {
            setLoading(false);
        }
    }, [workspace, selectedExchangeSet]);

    useEffect(() => {
        if (selectedExchangeSet) {
            setCurrentPage(1);
            setSearchTerm('');
            fetchContents();
        }
    }, [selectedExchangeSet, fetchContents]);

    // Sorting
    const sortedData = useMemo(() => {
        const items = [...contentData];
        const { key, direction } = sortConfig;

        items.sort((a, b) => {

            if (a.status === 'pending' && b.status !== 'pending') return -1;
            if (b.status === 'pending' && a.status !== 'pending') return 1;

            const va = (a[key] ?? '').toString().toLowerCase();
            const vb = (b[key] ?? '').toString().toLowerCase();

            if (va < vb) return direction === 'ascending' ? -1 : 1;
            if (va > vb) return direction === 'ascending' ? 1 : -1;
            return 0;
        });

        return items;
    }, [contentData, sortConfig]);

    const filteredData = useMemo(() => {
        if (!searchTerm) return sortedData;
        return sortedData.filter(it => it.fileName.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [sortedData, searchTerm]);

    const totalItems = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;

    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    useEffect(() => {
        if (currentPage > totalPages) setCurrentPage(totalPages);
    }, [totalPages]);

    // ============================================================
    // ⭐ FINAL UPDATED SAVE LOGIC
    // ============================================================
    const handleSave = useCallback(async () => {

        if (!selectedExchangeSet || !workspace) {
            toast.warn(MESSAGES.apiResponseError.missingExchangeSetID);
            return;
        }

        const pendingItems = contentData.filter(c => c.status === "pending");

        if (pendingItems.length === 0) {
            toast.warn(MESSAGES.validation.noFilesSelected);
            return;
        }

        setLoading(true);

        try {
            // ======================================================
            // MODE 1: FOLDER → ONE BULK CALL (multi-file)
            // ======================================================
            if (uploadMode === "folder") {

                const files = pendingItems.map(p => p.fileObject);

                await uploadMultipleFilesToExchangeSet(
                    workspace,
                    selectedExchangeSet,
                    files
                );

                toast.success("Folder uploaded successfully!");
                fetchContents();
                return;
            }

            // ======================================================
            // MODE 2: DATASET / SUPPORT / CATALOGUE → Loop single file APIs
            // ======================================================
            for (const item of pendingItems) {

                if (uploadMode === "dataset" && item.productType === "Dataset") {
                    await addDatasetToExchangeSet(workspace, selectedExchangeSet, item.fileObject);
                }

                if (uploadMode === "support" && item.productType === "SupportFile") {
                    await addSupportingFileToExchangeSet(workspace, selectedExchangeSet, item.fileObject);
                }

                if (uploadMode === "catalogue" && item.productType === "Catalogue") {
                    await addProductCatalogueToExchangeSet(workspace, selectedExchangeSet, item.fileObject);
                }
            }

            toast.success("Files uploaded successfully!");
            fetchContents();

        } catch (err) {
            console.error("Save Error:", err);
            toast.error(err?.message || MESSAGES.apiResponseError.saveContent);
        } finally {
            setLoading(false);
        }

    }, [contentData, uploadMode, workspace, selectedExchangeSet, fetchContents]);


    return (
        <Card className="mb-3" style={{ fontFamily, borderColor, backgroundColor: cardbodyColor }}>

            {loading && (
                <StyledLoaderWraper>
                    <StyledLoaderInner />
                </StyledLoaderWraper>
            )}

            <Card.Header
                className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center p-3"
                style={{ backgroundColor, color: textColor, borderColor }}>

                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-3 mb-md-0 w-75 w-md-auto">
                    <h6 className="mb-2 mb-md-0 me-md-3 fw-semibold">Exchange Set</h6>

                    <Form.Select
                        value={selectedExchangeSet || ''}
                        onChange={e => updateSelectedExchangeSet(e.target.value)}
                        style={{ width: '100%', maxWidth: 250 }}
                        disabled={loading}
                    >
                        {exchangeSets?.map(es => (
                            <option key={es.exchangesetId} value={es.exchangesetId}>{es.exchangesetId}</option>
                        ))}
                    </Form.Select>
                </div>

                <UploadFiles
                    loading={loading}
                    setLoading={setLoading}
                    contentData={contentData}
                    setContentData={setContentData}

                    // ⭐ NEW — pass upload mode setter
                    setUploadMode={setUploadMode}
                />
            </Card.Header>

            <Card.Body className="p-3">

                <Row className="mb-3 align-items-center">
                    <ContentToolbar
                        selectedRows={selectedRows}
                        loading={loading}
                        setLoading={setLoading}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        setCurrentPage={setCurrentPage}
                        contentData={contentData}
                        setContentData={setContentData}
                        setSelectedRows={setSelectedRows}
                    />
                </Row>

                <ContentTable
                    paginatedData={paginatedData}
                    filteredData={filteredData}
                    selectedRows={selectedRows}
                    loading={loading}
                    setLoading={setLoading}
                    setSortConfig={setSortConfig}
                    sortConfig={sortConfig}
                    setSelectedRows={setSelectedRows}
                    setContentData={setContentData}
                    fetchContents={fetchContents}
                />

                <ContentPagination
                    totalItems={totalItems}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    loading={loading}
                />

                <StyledButton
                    onClick={handleSave}
                    className="float-end mt-3"
                    disabled={loading || contentData.filter(c => c.status === 'pending').length === 0}
                >
                    <i className="bi bi-save me-1" />Save
                </StyledButton>
            </Card.Body>
        </Card>
    );
}
