import React, { useState, useCallback } from "react";
import { Modal, Form, FloatingLabel, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { saveAs } from "file-saver";
import { CloseButton, StyledButton } from "../../../../Reusable/StyledComponent";
import { packageExchangeSet } from "../../APIServices/ExchangeSetService";
import { getAuthKey } from "../../APIServices/authCache";
import { useColor } from "../../../../../Context/ColorContext";
import PropTypes from 'prop-types'; // Import PropTypes

const sanitizeInput = (value) => value.replace(/[^a-zA-Z0-9 _-]/g, "");

const MESSAGES = {
    validation: {
        exchangeSetId: "Exchange Set ID is required.",
        refAuthKey: "REF Auth Key is required.",
        fillRequired: "Please fill all required fields.",
        refAuthKeyLength: "REF Auth Key limited to 100 characters."
    },
    apiResponseSuccess: {
        packageExchangeSet: (id) => `Exchange Set "${id}" packaged and downloaded.`
    },
    apiResponseError: {
        invalidResponse: "Invalid response received from server.",
        packageExchangeSet: "Failed to package or download exchange set."
    }
};

const controlHeight = { height: "45px", minWidth: "120px" };

const PackageModal = ({ show, onHide, workspaceID, exchangeSetId }) => {
    const { backgroundColor, textColor } = useColor();

    const [refAuthKey, setRefAuthKey] = useState(getAuthKey() || "");
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const handleClose = useCallback(() => {
        setRefAuthKey(getAuthKey() || "");
        setErrors({});
        setIsLoading(false);
        onHide();
    }, [onHide]);

    const validateForm = () => {
        const newErrors = {};
        if (!exchangeSetId || exchangeSetId.trim() === "") {
            newErrors.exchangeSetId = MESSAGES.validation.exchangeSetId;
        }
        if (!refAuthKey || refAuthKey.trim() === "") {
            newErrors.refAuthKey = MESSAGES.validation.refAuthKey;
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePackage = async () => {
        if (!validateForm()) {
            toast.error(MESSAGES.validation.fillRequired);
            return;
        }

        setIsLoading(true);
        try {
            const response = await packageExchangeSet(
                workspaceID,
                exchangeSetId,
                refAuthKey,
                "downloads"
            );

            if (response?.blob instanceof Blob && typeof response.fileName === 'string') {
                saveAs(response.blob, response.fileName);
                toast.success(MESSAGES.apiResponseSuccess.packageExchangeSet(exchangeSetId));
                handleClose();
            } else {
                toast.error(MESSAGES.apiResponseError.invalidResponse);
                console.error("Invalid packageExchangeSet response:", response);
            }
        } catch (error) {
            console.error("Error packaging exchange set:", error);
            toast.error(error.message || MESSAGES.apiResponseError.packageExchangeSet);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={handleClose} centered size="md">
            <Modal.Header style={{ backgroundColor, color: textColor }}>
                <Modal.Title>Package Exchange Set</Modal.Title>
                <CloseButton
                    onClick={handleClose}
                    className="ms-auto"
                    style={{ cursor: "pointer" }}
                    aria-label="Close"
                >
                    <i className="bi bi-x" />
                </CloseButton>
            </Modal.Header>

            <Modal.Body>
                <Form>
                    <Form.Group className="mb-3">
                        <FloatingLabel controlId="exchangeSetId" label={<span>Exchange Set ID <span className="text-danger">*</span></span>}>
                            <Form.Control
                                type="text"
                                value={exchangeSetId || ""} 
                                readOnly
                                className="bg-light"
                                style={controlHeight}
                                isInvalid={!!errors.exchangeSetId}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.exchangeSetId}
                            </Form.Control.Feedback>
                        </FloatingLabel>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <FloatingLabel controlId="refAuthKey" label={<span>REF Auth Key <span className="text-danger">*</span></span>}>
                            <Form.Control
                                type="password"
                                value={refAuthKey}
                                onChange={(e) => {
                                    let value = sanitizeInput(e.target.value);
                                    if (value.length > 100) value = value.slice(0, 100);
                                    setRefAuthKey(value);
                                }}
                                placeholder="Enter REF Authentication Key"
                                style={controlHeight}
                                isInvalid={!!errors.refAuthKey}
                                disabled={isLoading}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.refAuthKey}
                            </Form.Control.Feedback>
                        </FloatingLabel>
                        {refAuthKey.length >= 100 && (
                            <Form.Text className="text-muted">
                                {MESSAGES.validation.refAuthKeyLength}
                            </Form.Text>
                        )}
                    </Form.Group>
                </Form>
            </Modal.Body>

            <Modal.Footer>
                <StyledButton
                    variant="primary"
                    onClick={handlePackage}
                    style={controlHeight}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>
                            <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                                className="me-2"
                            />
                            Packaging...
                        </>
                    ) : (
                        "Package"
                    )}
                </StyledButton>
                <StyledButton
                    variant="secondary"
                    onClick={handleClose}
                    style={controlHeight}
                    disabled={isLoading}
                >
                    Close
                </StyledButton>
            </Modal.Footer>
        </Modal>
    );
};

PackageModal.propTypes = {
    show: PropTypes.bool.isRequired,
    onHide: PropTypes.func.isRequired,
    workspaceID: PropTypes.string.isRequired,
    exchangeSetId: PropTypes.string.isRequired,
};

export default PackageModal;
