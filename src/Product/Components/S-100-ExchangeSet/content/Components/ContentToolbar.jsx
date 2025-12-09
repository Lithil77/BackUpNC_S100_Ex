import React, { useState, useMemo } from "react";
import { Col, Form, InputGroup, OverlayTrigger, Tooltip } from "react-bootstrap";
import { StyledButton } from "../../../../Reusable/StyledComponent";
import { toast } from "react-toastify";
import { useS100ExchangeSet } from "../../Context/S100ExchangeSetContext";
import { getWorkspaceCache } from "../../APIServices/authCache";
import { deleteMultipleContents } from "../../APIServices/ContentService";
import CustomConfirmModel from "../../../../Reusable/CustomConfirmModel";
import PropTypes from "prop-types";  // Import PropTypes for validation

const ContentToolbar = ({
    selectedRows = [],
    loading = false,
    setLoading,
    searchTerm = "",
    setSearchTerm,
    setCurrentPage,
    contentData,
    setContentData,
    setSelectedRows
}) => {
    const { selectedExchangeSet } = useS100ExchangeSet();
    const workspace = useMemo(() => getWorkspaceCache(), []);
    const [confirmMultiDelete, setConfirmMultiDelete] = useState(false);

    // Helper function to filter pending and saved items
    const getItemsToDelete = () => {
        const itemsToDelete = contentData.filter((c) => selectedRows.includes(c.id));
        const pendingItems = itemsToDelete.filter((i) => i.status === "pending");
        const savedItems = itemsToDelete.filter((i) => i.status !== "pending");
        return { pendingItems, savedItems };
    };

    // Handle deletion of selected items
    const handleMultiDelete = async () => {
        if (selectedRows.length === 0) {
            toast.warn("No items selected for deletion.");
            return;
        }

        setConfirmMultiDelete(false);
        setLoading(true);

        try {
            const { pendingItems, savedItems } = getItemsToDelete();

            // Handle pending items removal
            if (pendingItems.length > 0) {
                const pendingIds = new Set(pendingItems.map((p) => p.id));
                setContentData((prev) => prev.filter((c) => !pendingIds.has(c.id)));
                toast.info(`${pendingItems.length} pending item(s) removed.`);
            }

            // Handle saved items deletion
            if (savedItems.length > 0) {
                const fileNamesToDelete = savedItems.map((s) => s.fileName);

                const apiDeleteResponse = await deleteMultipleContents(
                    workspace,
                    selectedExchangeSet,
                    fileNamesToDelete
                );

                if (typeof apiDeleteResponse === "string" && apiDeleteResponse.toLowerCase().includes("locked")) {
                    toast.info(apiDeleteResponse);
                } else {
                    setContentData((prev) => prev.filter((c) => !fileNamesToDelete.includes(c.fileName)));
                    toast.success(apiDeleteResponse || `${savedItems.length} item(s) deleted successfully.`);
                }
            }

            setSelectedRows([]);
        } catch (err) {
            console.error("Error deleting items:", err);
            toast.error(err?.message || "Failed to delete content.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Delete Button */}
            <Col md="auto" className="mb-2 mb-md-0">
                {selectedRows.length > 0 && (
                    <OverlayTrigger placement="top" overlay={<Tooltip>Delete ({selectedRows.length})</Tooltip>}>
                        <StyledButton
                            variant="danger"
                            onClick={() => setConfirmMultiDelete(true)}
                            disabled={loading}
                        >
                            <i className="bi bi-trash me-1" /> Delete ({selectedRows.length})
                        </StyledButton>
                    </OverlayTrigger>
                )}
            </Col>

            {/* Search Bar */}
            <Col md={4} sm={12} className="mb-2 mb-md-0 ms-auto">
                <InputGroup>
                    <Form.Control
                        placeholder="Search for Products"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        disabled={loading}
                    />
                    <StyledButton
                        variant="outline-secondary"
                        onClick={() => {
                            setSearchTerm("");
                            setCurrentPage(1);
                        }}
                    >
                        Clear
                    </StyledButton>
                </InputGroup>
            </Col>

            {/* Confirmation Modal */}
            <CustomConfirmModel
                show={confirmMultiDelete}
                title="Delete Selected Items"
                content={`Are you sure you want to delete ${selectedRows.length} selected item(s)?`}
                onHide={() => setConfirmMultiDelete(false)}
                onSaveChanges={handleMultiDelete}
                isSaving={loading}
            />
        </>
    );
};

ContentToolbar.propTypes = {
    selectedRows: PropTypes.array.isRequired,
    loading: PropTypes.bool.isRequired,
    setLoading: PropTypes.func.isRequired,
    searchTerm: PropTypes.string.isRequired,
    setSearchTerm: PropTypes.func.isRequired,
    setCurrentPage: PropTypes.func.isRequired,
    contentData: PropTypes.array.isRequired,
    setContentData: PropTypes.func.isRequired,
    setSelectedRows: PropTypes.func.isRequired
};

export default ContentToolbar;
