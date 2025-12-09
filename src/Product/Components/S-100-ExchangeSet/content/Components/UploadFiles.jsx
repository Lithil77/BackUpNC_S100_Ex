import React, { useCallback, useMemo } from "react";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { StyledButton } from "../../../../Reusable/StyledComponent";
import { getLockInfo } from "../../APIServices/ExchangeSetService";
import { useS100ExchangeSet } from "../../Context/S100ExchangeSetContext";
import { getWorkspaceCache } from "../../APIServices/authCache";
import { toast } from "react-toastify";
import { FILE_TYPE_RULES, getFileTypeInfo, MESSAGES, uid } from "../Utils";
import PropTypes from "prop-types";  // Add PropTypes for validation

const UploadFiles = ({
    loading,
    setLoading,
    contentData,
    setContentData,
    setUploadMode   // ⭐ ADDED — must be received from parent
}) => {

    const { selectedExchangeSet } = useS100ExchangeSet();
    const workspace = useMemo(() => getWorkspaceCache(), []);

    // Allowed extensions
    const datasetAccept = useMemo(() => {
        const zeroExt = Array.from({ length: 10 }, (_, i) => `.${i.toString().padStart(3, '0')}`);
        return [...zeroExt, '.h5', '.hdf5', '.gml'].join(',');
    }, []);
    const supportFileAccept = useMemo(() => FILE_TYPE_RULES.SupportFile.join(','), []);
    const catalogueAccept = useMemo(() => FILE_TYPE_RULES.Catalogue.join(','), []);

    // Check lock
    const checkExchangeSetLock = useCallback(async () => {
        try {
            const apiResponse = await getLockInfo(workspace, selectedExchangeSet);
            const responseText = (apiResponse || '').toLowerCase();
            if (responseText.includes('unlocked')) return false;
            if (responseText.includes('locked')) {
                toast.info(apiResponse);
                return true;
            }
            toast.error('Unable to determine lock status.');
            return true;
        } catch (err) {
            console.error('checkExchangeSetLock', err);
            toast.error('Failed to fetch lock status.');
            return true;
        }
    }, [workspace, selectedExchangeSet]);

    const triggerInput = async (id, mode) => {
        const locked = await checkExchangeSetLock();
        if (!locked) {
            setUploadMode(mode); // ⭐ set upload mode BEFORE picking files
            document.getElementById(id)?.click();
        }
    };

    const isValidFileExt = useCallback((fileName, type) => {
        if (!fileName) return false;
        const ext = '.' + fileName.split('.').pop().toLowerCase();
        return FILE_TYPE_RULES[type]?.includes(ext);
    }, []);

    const addNewItems = useCallback((newItems) => {
        if (!newItems || newItems.length === 0) return 0;
        setContentData((prev) => [...prev, ...newItems]);
        return newItems.length;
    }, []);

    // Handle file selection respecting uploadMode
    const handleFileSelect = useCallback(
        (event, type) => {
            const files = Array.from(event.target.files || []);

            if (!selectedExchangeSet || !workspace) {
                toast.warn(MESSAGES.apiResponseError.missingExchangeSetID);
                return;
            }
            if (files.length === 0) {
                toast.warn(MESSAGES.validation.noFilesSelected);
                return;
            }

            const savedFileNames = new Set(
                contentData.filter((c) => c.status === 'saved').map((c) => c.fileName)
            );

            const newItems = [];

            for (const file of files) {
                if (!file.name || file.name.includes(" ")) continue;

                // validate strictly by type (dataset/support/catalogue)
                if (!isValidFileExt(file.name, type)) continue;

                if (savedFileNames.has(file.name)) continue;

                const info = getFileTypeInfo(file.name);

                newItems.push({
                    id: uid(),
                    fileName: file.name,
                    displayName: file.name,
                    productType: info.productType,
                    contentType: info.contentType,
                    exchangeSetId: selectedExchangeSet,
                    fileObject: file,
                    filePath: file.name,
                    signed: "unsigned",
                    status: "pending",
                });
            }

            const added = addNewItems(newItems);
            if (added > 0) {
                toast.info(`${added} ${type} file(s) added.`);
            }

            event.target.value = "";
        },
        [contentData, selectedExchangeSet, workspace]
    );

    // Handle folder selection for multi-file upload
    const handleFolderPick = useCallback(async () => {
        setUploadMode("folder"); // ⭐ critical

        if (!selectedExchangeSet || !workspace) {
            toast.warn(MESSAGES.apiResponseError.missingExchangeSetID);
            return;
        }

        const savedFileNames = new Set(
            contentData.filter((c) => c.status === "saved").map((c) => c.fileName)
        );

        const archiveExt = new Set([".zip", ".rar", ".7z", ".tar", ".gz", ".tgz"]);

        const processFiles = async (files) => {
            const newItems = [];

            for (const f of files) {
                const fullName = f.fullPath || f.webkitRelativePath || f.name;
                if (!fullName) continue;

                const baseName = fullName.split("/").pop();
                if (!baseName || baseName.includes(" ")) continue;

                if (savedFileNames.has(baseName)) continue;

                const ext = "." + baseName.split(".").pop().toLowerCase();
                if (archiveExt.has(ext)) continue;

                const allowed =
                    /^\.00\d+$/.test(ext) ||
                    Object.values(FILE_TYPE_RULES).flat().includes(ext);

                if (!allowed) continue;

                const info = getFileTypeInfo(baseName);

                newItems.push({
                    id: uid(),
                    fileName: baseName,
                    displayName: baseName,
                    productType: info.productType,
                    contentType: info.contentType,
                    exchangeSetId: selectedExchangeSet,
                    fileObject: f,
                    filePath: fullName,
                    signed: "unsigned",
                    status: "pending",
                });
            }

            const added = addNewItems(newItems);

            if (added > 0) toast.success(`${added} file(s) added from folder.`);
            else toast.info("No valid files found.");
        };

        // Native directory picker
        if (window.isSecureContext && window.showDirectoryPicker) {
            try {
                setLoading(true);
                const dir = await window.showDirectoryPicker();
                const allFiles = [];

                const recurse = async (handle, path = "") => {
                    for await (const entry of handle.values()) {
                        const fullPath = path ? `${path}/${entry.name}` : entry.name;
                        if (entry.kind === "file") {
                            const file = await entry.getFile();
                            file.fullPath = fullPath;
                            allFiles.push(file);
                        } else if (entry.kind === "directory") {
                            await recurse(entry, fullPath);
                        }
                    }
                };

                await recurse(dir);
                await processFiles(allFiles);
            } catch (e) {
                console.error(e);
                toast.error("Unable to read folder.");
            } finally {
                setLoading(false);
            }
            return;
        }

        // Fallback for non-supported browsers
        const input = document.createElement("input");
        input.type = "file";
        input.multiple = true;
        input.webkitdirectory = true;

        input.onchange = async (e) => {
            const files = Array.from(e.target.files || []).map((f) => {
                f.fullPath = f.webkitRelativePath || f.name;
                return f;
            });

            await processFiles(files);
        };

        input.click();
    }, [contentData, selectedExchangeSet, workspace]);

    return (
        <div className="d-flex gap-1 flex-wrap justify-content-center align-items-center w-100">

            {/* Dataset */}
            <OverlayTrigger placement="top" overlay={<Tooltip>Allowed: .00*, .h5, .hdf5, .gml</Tooltip>}>
                <StyledButton
                    onClick={() => triggerInput("datasetInput", "dataset")}
                    disabled={loading || !selectedExchangeSet}
                >
                    <i className="bi bi-plus me-1" />Dataset
                </StyledButton>
            </OverlayTrigger>
            <input
                id="datasetInput"
                type="file"
                accept={datasetAccept}
                multiple
                style={{ display: "none" }}
                onChange={(e) => handleFileSelect(e, "Dataset")}
            />

            {/* Support Files */}
            <OverlayTrigger placement="top" overlay={<Tooltip>Allowed: .txt, .tif</Tooltip>}>
                <StyledButton
                    onClick={() => triggerInput("supportFileInput", "support")}
                    disabled={loading || !selectedExchangeSet}
                >
                    <i className="bi bi-plus me-1" />Support Files
                </StyledButton>
            </OverlayTrigger>
            <input
                id="supportFileInput"
                type="file"
                accept={supportFileAccept}
                multiple
                style={{ display: "none" }}
                onChange={(e) => handleFileSelect(e, "SupportFile")}
            />

            {/* Catalogue */}
            <OverlayTrigger placement="top" overlay={<Tooltip>Allowed: .xml</Tooltip>}>
                <StyledButton
                    onClick={() => triggerInput("catalogueInput", "catalogue")}
                    disabled={loading || !selectedExchangeSet}
                >
                    <i className="bi bi-plus me-1" />Catalogue
                </StyledButton>
            </OverlayTrigger>
            <input
                id="catalogueInput"
                type="file"
                accept={catalogueAccept}
                multiple
                style={{ display: "none" }}
                onChange={(e) => handleFileSelect(e, "Catalogue")}
            />

            {/* Folder */}
            <OverlayTrigger
                placement="top"
                overlay={<Tooltip>Allowed: .00*, .h5, .hdf5, .gml, .txt, .tif, .xml</Tooltip>}
            >
                <StyledButton
                    onClick={async () => {
                        const locked = await checkExchangeSetLock();
                        if (!locked) {
                            setUploadMode("folder");
                            handleFolderPick();
                        }
                    }}
                    disabled={loading || !selectedExchangeSet}
                >
                    <i className="bi bi-folder2-open me-1" />Folder
                </StyledButton>
            </OverlayTrigger>
        </div>
    );
};

// Prop validation with PropTypes
UploadFiles.propTypes = {
    loading: PropTypes.bool.isRequired,
    setLoading: PropTypes.func.isRequired,
    contentData: PropTypes.array.isRequired,
    setContentData: PropTypes.func.isRequired,
    setUploadMode: PropTypes.func.isRequired,  // Custom prop to manage upload mode
};

export default UploadFiles;
