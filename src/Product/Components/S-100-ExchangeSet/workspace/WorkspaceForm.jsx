import React, { useState, useEffect, useCallback } from "react";
import { Container, Row, Col, Form, InputGroup, OverlayTrigger, Tooltip, Card } from 'react-bootstrap';
import { toast } from "react-toastify";
import { StyledButton } from "../../../Reusable/StyledComponent";
import { updateWorkspace, getWorkspacePreferences } from "../APIServices/WorkspaceService.js";
import WorkspaceModal from "./WorkspaceModal.jsx";
import WorkspaceSelector from "./WorkspaceSelector.jsx";
import { formatDateTime, setInitialValues, validateFileExtension } from "./utils.js";
import { useS100ExchangeSet } from "../Context/S100ExchangeSetContext.jsx";
import './WorkspaceForm.css';

const WorkspaceForm = () => {

    const { selectedWorkspace, updateSelectedWorkspace } = useS100ExchangeSet();
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState(setInitialValues(selectedWorkspace));
    const [originalData, setOriginalData] = useState({});
    const [errors, setErrors] = useState({});
    const [isEditable, setIsEditable] = useState(false);
    const isDisabled = !selectedWorkspace;

    // -------------------------
    // Validation rules
    // -------------------------
    const validationRules = {
        deliveryPoint: { required: true, label: "Delivery Point" },
        city: { required: true, label: "City" },
        dataServerId: { required: true, label: "Data Server ID" },
        producerCode: { required: true, label: "Producer Code" },
        email: { required: true, label: "Email", pattern: /^\S+@\S+\.\S+$/ },
        postCode: { required: true, label: "Postcode" },
        ssname: { required: true, label: "SSNAME" },
        administrativeArea: { required: true, label: "Administrative Area" },
        organisationName: { required: true, label: "Organisation Name" },
        dataServerName: { required: true, label: "Data Server Name" },
    };

    const validateField = (name, value) => {
        const rule = validationRules[name];
        if (!rule) return "";
        if (rule.required && !value) return `${rule.label} is required`;
        if (rule.pattern && !rule.pattern.test(value)) return `Invalid ${rule.label}`;
        return "";
    };

    const validateAllFields = () => {
        const newErrors = {};
        Object.keys(validationRules).forEach((key) => {
            const error = validateField(key, formData[key]);
            if (error) newErrors[key] = error;
        });

        ["enforceLocking", "signDataOnImport", "encryptDataOnImport"].forEach((f) => {
            if (!formData[f] || formData[f] === "Select" || formData[f] === "")
                newErrors[f] = `${f} must be selected`;
        });

        ["publicKey", "privateKey", "certificate", "signingKeys"].forEach((fileField) => {
            if (!formData[fileField]) newErrors[fileField] = `${fileField} file is required`;
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // -------------------------
    // Fetch Workspace Preferences
    // -------------------------
    const fetchPreferences = useCallback(async (workspaceID) => {
        let isMounted = true;
        try {
            const prefs = await getWorkspacePreferences(workspaceID);
            if (!isMounted || !prefs) return;

            const formattedData = {
                ...setInitialValues(selectedWorkspace),
                deliveryPoint: prefs.deliveryPoint || "",
                administrativeArea: prefs.administrativeArea || "",
                email: prefs.email || "",
                city: prefs.city || "",
                postCode: prefs.postcode || "",
                producerCode: prefs.producerCode || "",
                ssname: prefs.ssname || "",
                enforceLocking: prefs.enforceLocking != null ? prefs.enforceLocking.toString() : "",
                signDataOnImport: prefs.signDataOnImport != null ? prefs.signDataOnImport.toString() : "",
                encryptDataOnImport: prefs.encryptDataOnImport != null ? prefs.encryptDataOnImport.toString() : "",
                organisationName: prefs.organisationName || "",
                dataServerId: prefs.dataserverid || "",
                dataServerName: prefs.dataservername || "",
                lastSaved: formatDateTime(prefs.lastSaved) || "",
                publicKey: prefs.pubKey ? { name: prefs.pubKey } : "",
                privateKey: prefs.privateKey ? { name: prefs.privateKey } : "",
                certificate: prefs.certificate ? { name: prefs.certificate } : "",
                signingKeys: prefs.signingKeys ? { name: prefs.signingKeys[0] } : "",
            };

            setFormData(formattedData);
            setOriginalData(formattedData);
            setErrors({});
        } catch (error) {
            console.error(error);
        }
        return () => { isMounted = false; };
    }, [selectedWorkspace]);

    useEffect(() => {
        if (selectedWorkspace) fetchPreferences(selectedWorkspace);
        else setFormData(setInitialValues(selectedWorkspace));
    }, [selectedWorkspace, fetchPreferences]);

    // -------------------------
    // Handlers
    // -------------------------
    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
        const errorMsg = validateField(id, value);
        setErrors((prev) => ({ ...prev, [id]: errorMsg }));

        if (id === "workspace") updateSelectedWorkspace(value);
    };

    const handleFileChange = (e) => {
        const { id, files } = e.target;
        const fieldName = id.replace("File", "");
        const file = files[0] || null;
        const allowedExtensionsMap = {
            publicKey: [".pub"],
            privateKey: [".pri"],
            certificate: [".crt"],
            signingKeys: [".csv"]
        };
        const allowedExtensions = allowedExtensionsMap[fieldName] || [];

        if (file && !validateFileExtension(file, allowedExtensions)) {
            toast.error(`Invalid file type for ${fieldName}. Allowed: ${allowedExtensions.join(", ")}`);
            e.target.value = "";
            setErrors((prev) => ({
                ...prev,
                [fieldName]: `Invalid file type. Must be ${allowedExtensions.join(", ")}`
            }));
            return;
        }

        setFormData((prev) => ({ ...prev, [fieldName]: file }));
        setErrors((prev) => ({ ...prev, [fieldName]: "" }));
    };

    const handleClearPreferences = () => {
        setFormData((prev) => ({ ...setInitialValues(selectedWorkspace), workspace: prev.workspace }));
        setErrors({});
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!selectedWorkspace) {
            toast.error("Please select a workspace before saving.");
            return;
        }

        const valid = validateAllFields();
        if (!valid) {
            toast.error("Please fix all highlighted errors before saving.");
            return;
        }

        try {
            const preferences = {
                deliveryPoint: formData.deliveryPoint,
                administrativeArea: formData.administrativeArea,
                email: formData.email,
                city: formData.city,
                postCode: formData.postCode,
                producerCode: formData.producerCode,
                ssname: formData.ssname,
                enforceLocking: formData.enforceLocking,
                signDataOnImport: formData.signDataOnImport,
                encryptDataOnImport: formData.encryptDataOnImport,
                language: "eng",
                organisationName: formData.organisationName,
                dataServerId: formData.dataServerId,
                dataServerName: formData.dataServerName,
                lastSaved: formatDateTime(new Date().toISOString()),
            };



            const apiResponse = await updateWorkspace(selectedWorkspace, {
                pubKeyFile: formData.publicKey,
                privateKeyFile: formData.privateKey,
                certificateFile: formData.certificate,
                encryptionKeys: formData.signingKeys,
                preferences,
            });

            if (apiResponse) {
                setIsEditable(false);
                toast.success(apiResponse);
                setFormData((prev) => ({
                    ...prev,
                    lastSaved: formatDateTime(new Date()),
                }));
                setOriginalData(formData);
            }
        } catch (error) {
            toast.error("Failed to update workspace.");
            console.error("Failed to update workspace.", error);
        }
    };

    const handleEditClick = () => {
        if (isEditable) {
            setFormData(originalData);
            setIsEditable(false);
            setErrors({});
        } else {
            setIsEditable(true);
            setFormData((prev) => ({
                ...prev,
                privateKey: null,
                publicKey: null,
                certificate: null,
                signingKeys: null,
            }));
            setErrors((prev) => ({
                ...prev,
                privateKey: "",
                publicKey: "",
                certificate: "",
                signingKeys: "",
            }));
            document.querySelectorAll('input[type="file"]').forEach((input) => {
                input.value = "";
            });
        }
    };

    // -------------------------
    // Render Helpers
    // -------------------------

    const renderFloatingField = (id, label, type = "text", required = true, disabled = false) => (
        <Form.Floating className="mb-2">
            <Form.Control
                id={id}
                name={id}
                type={type}
                placeholder={label}
                value={formData[id] || ""}
                onChange={handleChange}
                required={required}
                disabled={disabled}
                isInvalid={!!errors[id]}
                autoComplete="off"
                inputMode={type === "email" ? "email" : "text"}
                maxLength={50}
            />
            <label htmlFor={id}>
                {label} {required && <span className="text-danger">*</span>}
            </label>
        </Form.Floating>
    );

    const renderBooleanDropdown = (id, label, disabled) => (
        <Form.Floating className="mb-2">
            <Form.Select
                id={id}
                name={id}
                value={formData[id] || ""}
                onChange={handleChange}
                disabled={disabled}
                isInvalid={!!errors[id]}
                autoComplete="off"
            >
                <option value="">Select</option>
                <option value="true">True</option>
                <option value="false">False</option>
            </Form.Select>
            <label htmlFor={id}>{label} <span className="text-danger">*</span></label>
        </Form.Floating>
    );

    const renderFloatingFileField = (id, label, accept) => {
        const tooltip = <Tooltip id={`tooltip-${id}`}>Accepted: {accept}</Tooltip>;
        const fileObj = formData[id];
        const fileName = fileObj ? fileObj.name || "" : "";

        return (
            <InputGroup className="mb-2">
                <Form.Floating className="flex-grow-1">
                    <Form.Control
                        id={id}
                        name={id}
                        type="text"
                        placeholder={label}
                        value={fileName}
                        readOnly
                        required
                        isInvalid={!!errors[id]}
                        disabled={isDisabled || !isEditable}
                        autoComplete="off"
                    />
                    <label htmlFor={id}>{label} <span className="text-danger">*</span></label>
                </Form.Floating>

                <OverlayTrigger placement="top" overlay={tooltip}>
                    <StyledButton
                        variant="outline-secondary"
                        style={{ height: "58px", minWidth: "40px" }}
                        onClick={() => document.getElementById(id + "File").click()}
                        disabled={isDisabled || !isEditable}
                    >
                        ...
                    </StyledButton>
                </OverlayTrigger>

                <Form.Control
                    type="file"
                    id={id + "File"}
                    name={id + "File"}
                    className="d-none"
                    accept={accept}
                    onChange={handleFileChange}
                    disabled={isDisabled || !isEditable}
                    autoComplete="off"
                />
            </InputGroup>
        );
    };

    // -------------------------
    // Render Form
    // -------------------------
    return (
        <Container>
            <Card className="shadow-sm" style={{
                maxWidth: "1200px",
                margin: "0 auto",
                background: "#fff",
                borderRadius: "1rem",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                overflow: "hidden",
            }}>
                <Card.Body>
                    <WorkspaceSelector handleChange={handleChange} setShowModal={setShowModal} />
                    <Form noValidate onSubmit={handleSubmit}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                textAlign: "center",
                                margin: "0.2rem 0",
                                color: "#555",
                                fontWeight: 500,
                            }}
                        >
                            <div style={{ flex: 1, borderBottom: "1px solid #ccc" }} />
                            <span style={{ padding: "0 0.75em" }}>Preferences</span>
                            <div style={{ flex: 1, borderBottom: "1px solid #ccc" }} />
                        </div>

                        <Row className="gx-3 gy-4">
                            <Col xs={12} md={4}>
                                {renderFloatingField("deliveryPoint", "Delivery Point", "text", true, !isEditable)}
                                {renderBooleanDropdown("signDataOnImport", "Sign Data On Import", !isEditable)}
                                {renderFloatingField("city", "City", "text", true, !isEditable)}
                                {renderFloatingFileField("privateKey", "Private Key", ".pri")}
                                {renderFloatingField("dataServerId", "Data Server ID", "text", true, !isEditable)}
                                {renderFloatingField("producerCode", "Producer Code", "text", true, !isEditable)}
                            </Col>

                            <Col xs={12} md={4}>
                                {renderBooleanDropdown("enforceLocking", "Enforce Locking", !isEditable)}
                                {renderFloatingField("email", "Email", "email", true, !isEditable)}
                                {renderFloatingFileField("publicKey", "Public Key", ".pub")}
                                {renderFloatingFileField("certificate", "Certificate", ".crt")}
                                {renderFloatingField("postCode", "Postcode", "text", true, !isEditable)}
                                {renderFloatingField("ssname", "SSNAME", "text", true, !isEditable)}
                            </Col>

                            <Col xs={12} md={4}>
                                {renderFloatingField("administrativeArea", "Administrative Area", "text", true, !isEditable)}
                                {renderBooleanDropdown("encryptDataOnImport", "Encrypt Data On Import", !isEditable)}
                                {renderFloatingFileField("signingKeys", "Signing Keys", ".csv")}
                                {renderFloatingField("organisationName", "Organisation Name", "text", true, !isEditable)}
                                {renderFloatingField("dataServerName", "Data Server Name", "text", true, !isEditable)}
                                {renderFloatingField("lastSaved", "Last Saved", "text", false, true)}
                            </Col>
                        </Row>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: "1rem",
                                flexWrap: "wrap",
                                marginTop: "1rem",
                            }}
                        >
                            <StyledButton
                                variant="warning"
                                onClick={handleEditClick}
                                disabled={isDisabled}
                            >
                                <i className="bi bi-pencil me-1" /> {isEditable ? "Cancel" : "Edit"}
                            </StyledButton>

                            <StyledButton
                                style={{ height: "42px", minWidth: "140px" }}
                                type="submit"
                                disabled={isDisabled || !isEditable}
                            >
                                <i className="bi bi-save me-1" /> Save
                            </StyledButton>

                            <StyledButton
                                variant="secondary"
                                style={{ height: "42px", minWidth: "140px" }}
                                onClick={handleClearPreferences}
                                disabled={isDisabled || !isEditable}
                            >
                                <i className="bi bi-x-circle me-1" /> Clear
                            </StyledButton>
                        </div>
                    </Form>
                    <WorkspaceModal show={showModal} setShow={setShowModal} getPreferences={fetchPreferences} />
                </Card.Body>
            </Card>
        </Container>
    );
};

export default WorkspaceForm;
