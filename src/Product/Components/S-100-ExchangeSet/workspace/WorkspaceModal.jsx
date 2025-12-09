import React, { useState } from 'react';
import { Modal, Row, Col, FloatingLabel, Form } from 'react-bootstrap';
import { StyledButton, CloseButton, StyledLoaderInner, StyledLoaderWraper } from '../../../Reusable/StyledComponent.jsx';
import { toast } from 'react-toastify';
import { addWorkspace } from '../APIServices/WorkspaceService.js';
import { getAuthKey, setAuthKey } from '../APIServices/authCache.js';
import { useColor } from '../../../../Context/ColorContext.jsx';
import { useS100ExchangeSet } from '../Context/S100ExchangeSetContext.jsx';
import PropTypes from 'prop-types';

const MESSAGES = {
    validation: {
        workspaceName: 'Please enter a workspace name.',
        authKey: 'Please enter an authentication key.',
        fillErrors: 'Please fix the errors before submitting.',
        workspaceNameLength: 'Workspace Name limited to 100 characters.',
        authKeyLength: 'Authentication Key limited to 100 characters.'
    },
    apiResponseError: {
        workspaceExists: (name) => `Workspace "${name}" already exists.`,
    }
};

const WorkspaceModal = ({ show, setShow, getPreferences }) => {

    const { workspaceList, updateSelectedWorkspace, getWorkspaces } = useS100ExchangeSet();
    const [authKey, setAuthKeyState] = useState(getAuthKey());
    const [newWorkspaceName, setNewWorkspaceName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({ workspaceName: '', authKey: '' });
    const { backgroundColor, textColor } = useColor();

    const sanitizeInput = (value) => value.replace(/[^a-zA-Z0-9 _-]/g, '');

    const validateForm = () => {
        const newErrors = { workspaceName: '', authKey: '' };
        let valid = true;

        if (!newWorkspaceName.trim()) {
            newErrors.workspaceName = MESSAGES.validation.workspaceName;
            valid = false;
        }

        if (!authKey.trim()) {
            newErrors.authKey = MESSAGES.validation.authKey;
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            toast.error(MESSAGES.validation.fillErrors);
            return;
        }

        setLoading(true);
        const trimmedName = newWorkspaceName.trim();

        try {
            const nameExists = workspaceList.some(
                (ws) => ws.toLowerCase() === trimmedName.toLowerCase()
            );

            if (nameExists) {
                toast.error(MESSAGES.apiResponseError.workspaceExists(trimmedName));
                setLoading(false);
                return;
            }

            const addResponse = await addWorkspace(trimmedName);

            if (addResponse) {
                toast.success(addResponse);
                updateSelectedWorkspace(trimmedName);
                await getWorkspaces(trimmedName);
                if (getPreferences) await getPreferences(trimmedName);

                setNewWorkspaceName('');
                setErrors({ workspaceName: '', authKey: '' });
                setShow(false);
            } else {
                toast.error('Something went wrong while adding workspace.');
            }
        } catch (error) {
            console.error(error);
            toast.error('Error: ' + (error?.message || 'Unable to add workspace.'));
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setNewWorkspaceName('');
        setErrors({ workspaceName: '', authKey: '' });
        setShow(false);
    };

    return (
        <Modal show={show} onHide={handleCancel} centered>
            {loading && (
                <StyledLoaderWraper>
                    <StyledLoaderInner />
                </StyledLoaderWraper>
            )}
            <Modal.Header style={{ backgroundColor, color: textColor }}>
                <Modal.Title>Workspace</Modal.Title>
                <CloseButton onClick={handleCancel} className="ms-auto" aria-label="Close">
                    <i className="bi bi-x" />
                </CloseButton>
            </Modal.Header>

            <Modal.Body>
                <Row className="mt-1">
                    <Col>
                        <FloatingLabel label="Workspace Name *" controlId="workspaceName">
                            <Form.Control
                                type="text"
                                value={newWorkspaceName}
                                onChange={(e) => {
                                    let value = sanitizeInput(e.target.value);
                                    if (value.length > 100) value = value.slice(0, 100);
                                    setNewWorkspaceName(value);
                                }}
                                placeholder="Enter new workspace name"
                                isInvalid={!!errors.workspaceName}
                                style={{ height: '42px' }}
                                autoComplete="off"
                                name="newWorkspaceName"
                                maxLength={30}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.workspaceName}
                            </Form.Control.Feedback>
                        </FloatingLabel>
                        {newWorkspaceName.length >= 100 && (
                            <Form.Text className="text-muted">
                                {MESSAGES.validation.workspaceNameLength}
                            </Form.Text>
                        )}
                    </Col>
                </Row>

                <Row className="mt-3 position-relative">
                    <Col>
                        <FloatingLabel label="Authentication Key *" controlId="authKeyInput">
                            <Form.Control
                                type={showPassword ? 'text' : 'password'}
                                value={authKey}
                                onChange={(e) => {
                                    let value = e.target.value;
                                    if (value.length > 100) value = value.slice(0, 100);
                                    setAuthKeyState(value);
                                    setAuthKey(value);
                                }}
                                placeholder="Enter authentication key"
                                isInvalid={!!errors.authKey}
                                className="form-control pe-5"
                                style={{ height: '42px' }}
                                maxLength={30}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.authKey}
                            </Form.Control.Feedback>
                        </FloatingLabel>
                        {authKey.length >= 100 && (
                            <Form.Text className="text-muted">
                                {MESSAGES.validation.authKeyLength}
                            </Form.Text>
                        )}
                        <i
                            className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute',
                                top: '50%',
                                right: '30px',
                                transform: 'translateY(-50%)',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                color: '#6c757d',
                                zIndex: 10,
                            }}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        />
                    </Col>
                </Row>
            </Modal.Body>

            <Modal.Footer>
                <StyledButton
                    variant="primary"
                    onClick={handleSubmit}
                    disabled={loading}
                    style={{ minWidth: '120px', height: '42px' }}
                >
                    {loading ? 'Submitting...' : 'Submit'}
                </StyledButton>
                <StyledButton
                    variant="secondary"
                    onClick={handleCancel}
                    style={{ minWidth: '120px', height: '42px' }}
                >
                    Cancel
                </StyledButton>
            </Modal.Footer>
        </Modal>
    );
};

WorkspaceModal.propTypes = {
    show: PropTypes.bool.isRequired,
    setShow: PropTypes.bool.isRequired,
    getPreferences:PropTypes.string.isRequired
};

export default WorkspaceModal;
