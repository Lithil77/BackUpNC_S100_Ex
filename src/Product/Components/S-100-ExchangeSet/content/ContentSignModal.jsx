import React, { useState, useEffect, useMemo } from "react";
import { Modal, Form, Spinner } from "react-bootstrap";
import { CloseButton, StyledButton } from "../../../Reusable/StyledComponent";
import { toast } from "react-toastify";
import { signContent } from "../APIServices/ContentService";
import { useColor } from "../../../../Context/ColorContext";
import { useS100ExchangeSet } from "../Context/S100ExchangeSetContext";
import PropTypes from "prop-types"; // Import PropTypes

const MESSAGES = {
    validation: {
        missingSignatureType: "Please select a signature type.",
        missingExchangeSetID: "Exchange Set ID is missing.",
        missingContent: "No content selected for signing.",
    },
    apiResponseError: {
        signFailed: "Failed to sign content.",
    },
};

const allSignatureTypes = ["DataSignature", "AdditionalDataSignature", "SignatureOnSignature"];

const ContentSignModal = ({ show, setShow, workspacePath, selectedExchangeSetId, content, fetchContents }) => {
    const { backgroundColor, textColor } = useColor();
    const { getWorkspacePreferencesList } = useS100ExchangeSet();

    const [signatureType, setSignatureType] = useState(allSignatureTypes[0]);
    const [errors, setErrors] = useState({ signatureType: "" });
    const [loadingSign, setLoadingSign] = useState(false);

    const isXML = content?.fileName?.toLowerCase().endsWith(".xml");

    // Normalize signed
    const signed = content?.signed || "unsigned";

    // ---------------- UPDATED LOGIC (YOUR RULES) ----------------
    const availableSignatureTypes = useMemo(() => {
        if (!content) return ["DataSignature"];

        // XML RULE: always only DataSignature
        if (isXML) {
            if (signed === "DataSignature") return []; // already signed → none
            return ["DataSignature"];
        }

        // UNSIGNED RULE
        if (signed === "unsigned") return ["DataSignature"];

        // DataSignature signed
        if (signed === "DataSignature") {
            return ["AdditionalDataSignature", "SignatureOnSignature"];
        }

        // AdditionalDataSignature signed
        if (signed === "AdditionalDataSignature") {
            return ["SignatureOnSignature", "DataSignature"];
        }

        // SignatureOnSignature signed
        if (signed === "SignatureOnSignature") {
            return ["AdditionalDataSignature", "DataSignature"];
        }

        return ["DataSignature"];
    }, [content, signed, isXML]);
    // -------------------------------------------------------------


    useEffect(() => {
        if (show) {
            setSignatureType(availableSignatureTypes[0]);
        } else {
            handleReset();
        }
    }, [show, availableSignatureTypes]);


    const handleReset = () => {
        setSignatureType(allSignatureTypes[0]);
        setErrors({ signatureType: "" });
        setLoadingSign(false);
    };

    const handleClose = () => {
        setShow(false);
        handleReset();
    };


    const handleSave = async () => {

        if (!content) {
            toast.error(MESSAGES.validation.missingContent);
            return;
        }

        if (!signatureType) {
            setErrors({ signatureType: MESSAGES.validation.missingSignatureType });
            toast.error("Please fix the errors before submitting.");
            return;
        }

        if (!selectedExchangeSetId) {
            toast.error(MESSAGES.validation.missingExchangeSetID);
            return;
        }

        try {
            const preferences = await getWorkspacePreferencesList();

            if (!preferences?.publicKey || !preferences?.privateKey || !preferences?.certificate || !preferences?.signingKeys) {
                toast.info("The private key and certificate needed to sign the exchange set are not present in this workspace. Please try again after updating the workspace preferences.");
                return;
            }

            setLoadingSign(true);

            const resp = await signContent(
                workspacePath,
                selectedExchangeSetId,
                content.fileName,
                signatureType
            );

            if (resp) toast.success(resp);

            handleClose();
            fetchContents();

        } catch (err) {
            toast.error(err?.response?.data?.message || err?.message || MESSAGES.apiResponseError.signFailed);
        } finally {
            setLoadingSign(false);
        }
    };


    return (
        <Modal show={show} onHide={handleClose} centered size="md">
            <Modal.Header style={{ backgroundColor, color: textColor }}>
                <Modal.Title>Sign Content</Modal.Title>
                <CloseButton onClick={handleClose} className="ms-auto" style={{ cursor: "pointer" }}>
                    <i className="bi bi-x" />
                </CloseButton>
            </Modal.Header>

            <Modal.Body>
                <Form>
                    <Form.Floating className="mb-3">
                        <Form.Control
                            type="text"
                            value={content ? content.fileName : "N/A"}
                            readOnly
                        />
                        <label>Selected Content</label>
                    </Form.Floating>

                    {availableSignatureTypes.length > 0 && (
                        <Form.Floating className="mb-3">
                            <Form.Select
                                id="signatureTypeSelect"
                                value={signatureType}
                                onChange={(e) => setSignatureType(e.target.value)}
                                isInvalid={!!errors.signatureType}
                            >
                                {availableSignatureTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </Form.Select>
                            <label htmlFor="signatureTypeSelect">
                                Signature Type <span className="text-danger">*</span>
                            </label>
                            <Form.Control.Feedback type="invalid">
                                {errors.signatureType}
                            </Form.Control.Feedback>
                        </Form.Floating>
                    )}

                    {isXML && signed === "DataSignature" && (
                        <p className="text-warning small">
                            *XML already signed with <strong>DataSignature</strong>. No further signatures allowed.
                        </p>
                    )}
                </Form>
            </Modal.Body>

            <Modal.Footer>
                <StyledButton
                    variant="primary"
                    onClick={handleSave}
                    disabled={loadingSign || availableSignatureTypes.length === 0}
                    style={{ width: "120px", height: "42px" }}
                >
                    {loadingSign ? (
                        <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Signing...
                        </>
                    ) : (
                        "Sign"
                    )}
                </StyledButton>

                <StyledButton
                    variant="secondary"
                    onClick={handleClose}
                    disabled={loadingSign}
                    style={{ width: "120px", height: "42px" }}
                >
                    Close
                </StyledButton>
            </Modal.Footer>
        </Modal>
    );
};

ContentSignModal.propTypes = {
    show: PropTypes.bool.isRequired,
    setShow: PropTypes.func.isRequired,
    workspacePath: PropTypes.string.isRequired,
    selectedExchangeSetId: PropTypes.string.isRequired,
    content: PropTypes.object.isRequired,
    fetchContents: PropTypes.func.isRequired,
};

export default ContentSignModal;
