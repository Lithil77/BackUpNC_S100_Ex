import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Table, Row, Col, InputGroup, Form, Pagination } from "react-bootstrap";
import { toast } from "react-toastify";

import ExchangeSetModal from "./Modals/ExchangeSetModal";
import PackageModal from "./Modals/PackageModal";
import CustomConfirmModel from "../../../Reusable/CustomConfirmModel";
import {
    listExchangeSets,
    deleteExchangeSet,
    deleteMultipleExchangeSets,
    signExchangeSet,
    unSignExchangeSet,
    lockExchangeSet,
    unlockExchangeSet
} from "../APIServices/ExchangeSetService";
import WorkspaceDropdown from "../utils/WorkspaceDropdown";
import { setWorkspaceCache } from "../APIServices/authCache";
import { useS100ExchangeSet } from "../Context/S100ExchangeSetContext";
import { useColor } from "../../../../Context/ColorContext";
import {
    StyledButton,
    StyledLoaderInner,
    StyledLoaderWraper,
} from "../../../Reusable/StyledComponent";

export const MESSAGES = {
    apiResponseError: {
        fetchExchangeSets: "Failed to load exchange sets.",
        deleteExchangeSet: "Failed to delete exchange set.",
        lockUnlockFailed: "Lock/Unlock failed.",
        lockedDelete: "Cannot delete a locked exchange set.",
        lockedUnSign: "Cannot unsign a locked exchange set.",
        lockedPackage: "Cannot package a locked exchange set.",
        signExchangeSet: "Failed to sign exchange set.",
        removeSignature: "Failed to remove signature.",
    },
    validation: {
        missingExchangeSetID: "Exchange Set ID is missing.",
        checkPreference:
            "The private key and certificate needed to sign the exchange set are not present in this workspace. Please try again after updating the workspace preferences.",
        noExchangeSetsSelected: "Please select at least one exchange set to delete.",
        lockedBulkDelete: "Cannot delete selected exchange sets because one or more of them are locked.",
    },
};

const ExchangeSets = () => {
    // context & preferences
    const {
        workspaceList,
        selectedWorkspace,
        updateSelectedWorkspace,
        getWorkspacePreferencesList,
        selectedExchangeSet,
        updateSelectedExchangeSet,
        updateExchangeSetData,
    } = useS100ExchangeSet();

    // theme
    const { backgroundColor, textColor, borderColor, cardbodyColor, fontFamily } = useColor();

    // UI state
    const [loading, setLoading] = useState(false);
    const [exchangeSetData, setExchangeSetData] = useState([]);

    // modals / confirms
    const [showExchangeSetModal, setShowExchangeSetModal] = useState(false);
    const [showPackageModal, setShowPackageModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showLockConfirm, setShowLockConfirm] = useState(false);
    const [showSignConfirm, setShowSignConfirm] = useState(false);
    const [showRemoveSignConfirm, setShowRemoveSignConfirm] = useState(false);

    // lock/unlock pending values for confirm dialog
    const [lockUnlockValues, setLockUnlockValues] = useState({});

    // selection + pagination + search + sort
    const [selectedIDs, setSelectedIDs] = useState([]);
    const [search, setSearch] = useState("");
    const [entriesPerPage] = useState(5);
    const [currentPage, setCurrentPage] = useState(1); // 1-based for Pagination
    const [sortBy, setSortBy] = useState({ key: "exchangesetId", dir: "asc" });

    // -----------------------
    // Fetch & format data
    // -----------------------
    const fetchExchangeSetsData = useCallback(async () => {
        if (!selectedWorkspace) return;
        setLoading(true);
        try {
            const listResponse = await listExchangeSets(selectedWorkspace);
            const formatted = (listResponse || []).map((row) => ({
                exchangesetId: row.exchangesetId,
                signed: !!row.signStatus,
                lock: row.lockStatus ? "locked" : "unlocked",
                __raw: row,
            }));
            setExchangeSetData(formatted);
            updateExchangeSetData(formatted);
            setWorkspaceCache(selectedWorkspace);
            setSelectedIDs([]);
        } catch (err) {
            console.error(err);
            toast.error(MESSAGES.apiResponseError.fetchExchangeSets);
        } finally {
            setLoading(false);
        }
    }, [selectedWorkspace]);

    const reloadTablePreservingPage = useCallback(async () => {
        const savedPage = currentPage;
        await fetchExchangeSetsData();
        setCurrentPage(savedPage);
    }, [fetchExchangeSetsData, currentPage]);

    useEffect(() => {
        if (!selectedWorkspace) return;
        setCurrentPage(1);
        fetchExchangeSetsData();
    }, [selectedWorkspace, fetchExchangeSetsData]);

    // -----------------------
    // Action handlers
    // -----------------------
    const handleLockUnlock = useCallback((lockStatus, exchangeSetID) => {
        if (!exchangeSetID) return toast.error(MESSAGES.validation.missingExchangeSetID);
        setLockUnlockValues({ lockStatus, exchangeSetID });
        setShowLockConfirm(true);
    }, []);

    const handleLockUnlockConfirm = useCallback(async () => {
        if (!lockUnlockValues?.exchangeSetID)
            return toast.error(MESSAGES.validation.missingExchangeSetID);

        setLoading(true);
        try {
            let resp;
            if (lockUnlockValues.lockStatus === "unlocked") {
                resp = await lockExchangeSet(selectedWorkspace, lockUnlockValues.exchangeSetID);
                toast.success(resp || "Locked successfully");
            } else {
                resp = await unlockExchangeSet(selectedWorkspace, lockUnlockValues.exchangeSetID);
                toast.success(resp || "Unlocked successfully");
            }
            await reloadTablePreservingPage();
        } catch (err) {
            console.error(err);
            toast.error(err?.message || MESSAGES.apiResponseError.lockUnlockFailed);
        } finally {
            setShowLockConfirm(false);
            setLoading(false);
        }
    }, [lockUnlockValues, reloadTablePreservingPage, selectedWorkspace]);

    const handleDeleteExchange = useCallback(async () => {
        const idsToDelete =
            selectedIDs.length > 0
                ? selectedIDs
                : selectedExchangeSet
                    ? [selectedExchangeSet]
                    : [];

        if (idsToDelete.length === 0) return toast.error(MESSAGES.validation.missingExchangeSetID);

        setLoading(true);
        try {
            if (idsToDelete.length === 1) {
                const resp = await deleteExchangeSet(selectedWorkspace, idsToDelete[0]);
                toast.success(resp || "Exchange set deleted successfully.");
            } else {
                const resp = await deleteMultipleExchangeSets(selectedWorkspace, idsToDelete);
                toast.success(resp || `${idsToDelete.length} exchange set(s) deleted successfully.`);
            }
            await reloadTablePreservingPage();
        } catch (err) {
            console.error(err);
            toast.error(err?.message || MESSAGES.apiResponseError.deleteExchangeSet);
        } finally {
            setShowDeleteConfirm(false);
            setSelectedIDs([]);
            updateSelectedExchangeSet("");
            setLoading(false);
        }
    }, [selectedIDs, selectedExchangeSet, selectedWorkspace, reloadTablePreservingPage, updateSelectedExchangeSet]);

    const handleSignExchangeSet = useCallback(async () => {
        try {
            const preferences = await getWorkspacePreferencesList();
            if (!preferences?.privateKey || !preferences?.certificate) {
                toast.info(MESSAGES.validation.checkPreference);
                return;
            }
            setLoading(true);
            const resp = await signExchangeSet(
                selectedWorkspace,
                selectedExchangeSet,
                preferences.privateKey?.name,
                preferences.certificate?.name
            );
            toast.success(resp || "Signed successfully");
            await reloadTablePreservingPage();
        } catch (err) {
            console.error(err);
            toast.error(err?.message || MESSAGES.apiResponseError.signExchangeSet);
        } finally {
            setShowSignConfirm(false);
            updateSelectedExchangeSet("");
            setLoading(false);
        }
    }, [getWorkspacePreferencesList, selectedWorkspace, selectedExchangeSet, reloadTablePreservingPage, updateSelectedExchangeSet]);

    const handleRemoveSignature = useCallback(async () => {
        if (!selectedExchangeSet) return toast.error(MESSAGES.validation.missingExchangeSetID);
        setLoading(true);
        try {
            const resp = await unSignExchangeSet(selectedWorkspace, selectedExchangeSet);
            toast.success(resp || "Signature removed successfully");
            await reloadTablePreservingPage();
        } catch (err) {
            console.error(err);
            toast.error(err?.message || MESSAGES.apiResponseError.removeSignature);
        } finally {
            setShowRemoveSignConfirm(false);
            updateSelectedExchangeSet("");
            setLoading(false);
        }
    }, [selectedExchangeSet, selectedWorkspace, reloadTablePreservingPage, updateSelectedExchangeSet]);

    // Multi-delete UI trigger
    const handleMultiDeleteClick = useCallback(() => {
        if (selectedIDs.length === 0) {
            toast.warn(MESSAGES.validation.noExchangeSetsSelected);
            return;
        }

        const selectedSetsData = exchangeSetData.filter(set => selectedIDs.includes(set.exchangesetId));
        const isAnyLocked = selectedSetsData.some(set => set.lock === 'locked');
        if (isAnyLocked) {
            toast.info(MESSAGES.validation.lockedBulkDelete);
            return;
        }

        updateSelectedExchangeSet("");
        setShowDeleteConfirm(true);
    }, [selectedIDs, exchangeSetData, updateSelectedExchangeSet]);

    // -----------------------
    // Row action helpers
    // -----------------------
    const onRowSignClick = useCallback((row) => {
        if (!row) return;
        updateSelectedExchangeSet(row.exchangesetId);
        setSelectedIDs([]);
        if (row.lock === "locked") {
            toast.info(MESSAGES.apiResponseError.lockedUnSign);
            return;
        }
        if (row.signed) setShowRemoveSignConfirm(true);
        else setShowSignConfirm(true);
    }, [updateSelectedExchangeSet]);

    const onRowPackageClick = useCallback((row) => {
        if (!row) return;
        updateSelectedExchangeSet(row.exchangesetId);
        setSelectedIDs([]);
        if (row.lock === "locked") {
            toast.info(MESSAGES.apiResponseError.lockedPackage);
            return;
        }
        setShowPackageModal(true);
    }, [updateSelectedExchangeSet]);

    const onRowLockClick = useCallback((row) => {
        if (!row) return;
        setSelectedIDs([]);
        handleLockUnlock(row.lock, row.exchangesetId);
    }, [handleLockUnlock]);

    const onRowDeleteClick = useCallback((row) => {
        if (!row) return;
        if (row.lock === "locked") {
            toast.info(MESSAGES.apiResponseError.lockedDelete);
            return;
        }
        setSelectedIDs([]);
        updateSelectedExchangeSet(row.exchangesetId);
        setShowDeleteConfirm(true);
    }, [updateSelectedExchangeSet]);

    // -----------------------
    // Selection handlers
    // -----------------------
    const toggleRowSelection = useCallback((id, checked) => {
        setSelectedIDs(prev => {
            if (checked) return Array.from(new Set([...prev, id]));
            else return prev.filter(pid => pid !== id);
        });
    }, []);

    const toggleSelectAll = useCallback((checked) => {
        if (checked) {
            const allUnlocked = exchangeSetData
                .filter(item => item.lock === "unlocked")
                .map(item => item.exchangesetId);
            setSelectedIDs(allUnlocked);
        } else {
            setSelectedIDs([]);
        }
    }, [exchangeSetData]);

    // -----------------------
    // Search / Sort / Pagination (memoized)
    // -----------------------
    const filteredData = useMemo(() => {
        const q = (search || "").trim().toLowerCase();
        let data = exchangeSetData.slice();
        if (q) {
            data = data.filter(d => (d.exchangesetId || "").toLowerCase().includes(q));
        }
        const { key, dir } = sortBy;
        data.sort((a, b) => {
            const av = (a[key] ?? "").toString().toLowerCase();
            const bv = (b[key] ?? "").toString().toLowerCase();
            if (av < bv) return dir === "asc" ? -1 : 1;
            if (av > bv) return dir === "asc" ? 1 : -1;
            return 0;
        });
        return data;
    }, [exchangeSetData, search, sortBy]);

    const totalItems = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / entriesPerPage));
    const startIndex = (currentPage - 1) * entriesPerPage;

    useEffect(() => {
        if (currentPage > totalPages) setCurrentPage(totalPages);
        if (currentPage < 1) setCurrentPage(1);
    }, [totalPages, currentPage]);

    const pageData = useMemo(() => {
        const start = (currentPage - 1) * entriesPerPage;
        return filteredData.slice(start, start + entriesPerPage);
    }, [filteredData, currentPage, entriesPerPage]);

    const gotoPage = useCallback((pageIndex) => {
        if (pageIndex < 1 || pageIndex > totalPages) return;
        setCurrentPage(pageIndex);
    }, [totalPages]);

    const unlockedCount = useMemo(() => exchangeSetData.filter(d => d.lock === "unlocked").length, [exchangeSetData]);
    const allUnlockedSelected = unlockedCount > 0 && selectedIDs.length === unlockedCount;

    const handleWorkSpaceChange = useCallback((e) => updateSelectedWorkspace(e.target.value), [updateSelectedWorkspace]);
    const handleExchangeSetClick = useCallback(() => {
        if (!selectedWorkspace) return toast.warn("Please select a workspace.");
        setShowExchangeSetModal(true);
    }, [selectedWorkspace]);

    const handleSortToggle = useCallback((key) => {
        setSortBy(prev => prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" });
    }, []);


    // -----------------------
    // Render helpers
    // -----------------------
    const renderHeader = (key, title, width) => {
        const isCurrentSort = sortBy.key === key;
        const iconClass = isCurrentSort ? (sortBy.dir === "asc" ? "bi-sort-up" : "bi-sort-down") : "bi-sort-alpha-down";
        return (
            <th className="text-center align-middle" onClick={() => handleSortToggle(key)} style={{ cursor: "pointer", width: width || "auto" }}>
                {title} <i className={`bi ${iconClass}`} style={{ fontSize: "0.8em", marginLeft: "5px" }} />
            </th>
        );
    };

    return (
        <div className="fade-in">
            <Card className="mb-3" style={{ fontFamily, borderColor, backgroundColor: cardbodyColor }}>
                {loading && <StyledLoaderWraper><StyledLoaderInner /></StyledLoaderWraper>}

                {/* Header */}
                <Card.Header className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center p-3" style={{ backgroundColor, color: textColor, borderColor }}>
                    <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-3 mb-md-0 w-100 w-md-auto">
                        <h6 className="mb-2 mb-md-0 me-md-3 fw-semibold">Workspace</h6>
                        <WorkspaceDropdown selectedValue={selectedWorkspace} data={workspaceList} onChange={handleWorkSpaceChange} isWorkSpace={false} required />
                    </div>

                    <div className="d-flex">
                        <StyledButton variant="primary" style={{ height: "40px", minWidth: "180px" }} onClick={handleExchangeSetClick} disabled={!selectedWorkspace || loading} title="Exchange Set">
                            <i className="bi bi-plus me-1"></i>Exchange Set
                        </StyledButton>
                    </div>
                </Card.Header>

                {/* Body */}
                <Card.Body className="p-3">
                    {/* Actions & Search */}
                    <Row className="mb-3 align-items-center">
                        <Col md="auto" className="mb-2 mb-md-0">
                            {selectedIDs.length > 0 && (
                                <StyledButton variant="danger" style={{ height: "40px", minWidth: "180px" }} onClick={handleMultiDeleteClick} disabled={loading}>
                                    <i className="bi bi-trash me-1"></i>Delete ({selectedIDs.length})
                                </StyledButton>
                            )}
                        </Col>
                        <Col md={4} sm={12} className="mb-2 mb-md-0 ms-auto">
                            <InputGroup>
                                <Form.Control placeholder="Search for Names" value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} />
                                <StyledButton variant="outline-secondary" onClick={() => { setSearch(""); setCurrentPage(1); }}>Clear</StyledButton>
                            </InputGroup>
                        </Col>
                    </Row>

                    {/* Table */}
                    <Table responsive bordered striped className="mb-0 w-100">
                        <thead>
                            <tr>
                                <th className="text-center align-middle" style={{ width: 64 }}>
                                    <input type="checkbox" checked={allUnlockedSelected} onChange={(e) => toggleSelectAll(e.target.checked)} disabled={unlockedCount === 0} />
                                </th>
                                {renderHeader("exchangesetId", "Name")}
                                {renderHeader("signed", "Signed", 300)}
                                <th className="text-center align-middle" style={{ width: 180 }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pageData.length === 0 ? (
                                <tr><td colSpan={4} className="text-center py-4">No exchange sets found.</td></tr>
                            ) : pageData.map((row) => {
                                const isLocked = row.lock === "locked";
                                const checked = selectedIDs.includes(row.exchangesetId);
                                return (
                                    <tr key={row.exchangesetId}>
                                        <td className="text-center align-middle">
                                            {isLocked ? <i className="bi bi-lock text-muted" title="Locked"></i> :
                                                <input type="checkbox" checked={checked} onChange={(e) => toggleRowSelection(row.exchangesetId, e.target.checked)} />}
                                        </td>
                                        <td className="text-center align-middle">{row.exchangesetId}</td>
                                        <td className="text-center align-middle"><span className={`badge ${row.signed ? "bg-success" : "bg-danger"}`}>{row.signed ? "Signed" : "Unsigned"}</span></td>
                                        <td className="text-center align-middle">
                                            <div className="d-flex justify-content-center gap-2">
                                                <button className="btn btn-link btn-sm" title={row.signed ? "Signed" : "Unsigned"} onClick={() => onRowSignClick(row)}>
                                                    <i className={`bi bi-pencil-square ${row.signed ? "text-success" : "text-danger"}`}></i>
                                                </button>
                                                <button className="btn btn-link btn-sm" title="Package" onClick={() => onRowPackageClick(row)}>
                                                    <i className="bi bi-box"></i>
                                                </button>
                                                <button className="btn btn-link btn-sm" title={row.lock === "locked" ? "Unlock" : "Lock"} onClick={() => onRowLockClick(row)}>
                                                    <i className={`bi ${row.lock === "locked" ? "bi-lock" : "bi-unlock"}`}></i>
                                                </button>
                                                <button className="btn btn-link btn-sm text-danger" title="Delete" onClick={() => onRowDeleteClick(row)}>
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </Table>

                    {/* Pagination */}
                    <div className="d-flex justify-content-between align-items-center flex-wrap mt-3">
                        <small className="text-muted">
                            Showing {totalItems > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + entriesPerPage, totalItems)} of {totalItems} entries
                        </small>
                        <Pagination className="mb-0 mt-2 mt-md-0">
                            <Pagination.First onClick={() => gotoPage(1)} disabled={currentPage === 1 || loading} />
                            <Pagination.Prev onClick={() => gotoPage(currentPage - 1)} disabled={currentPage === 1 || loading} />
                            {[...Array(totalPages)].map((_, idx) => {
                                const page = idx + 1;
                                if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                                    return <Pagination.Item key={page} active={page === currentPage} onClick={() => gotoPage(page)} disabled={loading}>{page}</Pagination.Item>;
                                } else if (page === currentPage - 2 || page === currentPage + 2) {
                                    return <Pagination.Ellipsis key={page} disabled />;
                                }
                                return null;
                            })}
                            <Pagination.Next onClick={() => gotoPage(currentPage + 1)} disabled={currentPage === totalPages || loading} />
                            <Pagination.Last onClick={() => gotoPage(totalPages)} disabled={currentPage === totalPages || loading} />
                        </Pagination>
                    </div>
                </Card.Body>
            </Card>

            {/* Modals */}
            <ExchangeSetModal show={showExchangeSetModal} onHide={() => setShowExchangeSetModal(false)} workspaceID={selectedWorkspace} onSave={reloadTablePreservingPage} />
            <PackageModal show={showPackageModal} onHide={() => setShowPackageModal(false)} workspaceID={selectedWorkspace} exchangeSetId={selectedExchangeSet} />

            {/* Confirm dialogs */}
            <CustomConfirmModel show={showDeleteConfirm} title="Exchange Set" content={selectedIDs.length > 0 ? `Are you sure you want to delete the ${selectedIDs.length} selected exchange set(s)?` : `Are you sure you want to delete "${selectedExchangeSet}"?`} onHide={() => setShowDeleteConfirm(false)} onSaveChanges={handleDeleteExchange} />
            <CustomConfirmModel show={showLockConfirm} title="Exchange Set" content={`Are you sure you want to ${lockUnlockValues?.lockStatus === "locked" ? "unlock" : "lock"} this exchange set?`} onHide={() => setShowLockConfirm(false)} onSaveChanges={handleLockUnlockConfirm} />
            <CustomConfirmModel show={showSignConfirm} title="Exchange Set" content={`Are you sure you want to sign "${selectedExchangeSet}"?`} onHide={() => setShowSignConfirm(false)} onSaveChanges={handleSignExchangeSet} />
            <CustomConfirmModel show={showRemoveSignConfirm} title="Exchange Set" content={`Are you sure you want to mark "${selectedExchangeSet}" as unsigned?`} onHide={() => setShowRemoveSignConfirm(false)} onSaveChanges={handleRemoveSignature} />
        </div>
    );
};

export default ExchangeSets;
