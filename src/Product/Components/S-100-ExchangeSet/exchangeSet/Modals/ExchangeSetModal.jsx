import React, { useState, useCallback } from 'react';
import { Modal, Form, Row, Col, FloatingLabel } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { useColor } from '../../../../../Context/ColorContext';
import { CloseButton, StyledButton, StyledLoaderInner, StyledLoaderWraper } from '../../../../Reusable/StyledComponent';
import { addExchangeSet } from '../../APIServices/ExchangeSetService';
import PropTypes from 'prop-types'; 

const sanitizeInput = (value) => value.replace(/[^a-zA-Z0-9 _-]/g, '');

const MESSAGES = {
    validation: {
        workspaceMissing: 'Workspace ID is missing. Please select a workspace.',
        nameRequired: 'Exchange Set Name is required.',
        nameTooLong: 'Exchange Set Name limited to 100 characters.'
    },
    apiResponseSuccess: {
        addExchangeSet: 'Exchange set created successfully!'
    },
    apiResponseError: {
        addExchangeSet: 'Failed to create exchange set.'
    }
};

const controlHeight = { height: '50px', minWidth: '120px' };

const ExchangeSetModal = ({ show, onHide, workspaceID, onSave }) => {

    const { backgroundColor, textColor } = useColor();

    const [exchangeSetName, setExchangeSetName] = useState('');
    const [loading, setLoading] = useState(false);

    const handleClose = useCallback(() => {
        setExchangeSetName('');
        setLoading(false);
        onHide?.();
    }, [onHide]);

    const validateForm = () => {
        if (!workspaceID) {
            toast.error(MESSAGES.validation.workspaceMissing);
            return false;
        }
        if (!exchangeSetName.trim()) {
            toast.error(MESSAGES.validation.nameRequired);
            return false;
        }
        return true;
    };

    const handleAdd = async () => {
        if (!validateForm()) return;

        const trimmedName = exchangeSetName.trim();
        setLoading(true);

        try {
            const response = await addExchangeSet(workspaceID, trimmedName, trimmedName);
            if (response) {
                toast.success(response || MESSAGES.apiResponseSuccess.addExchangeSet);
                setExchangeSetName('');
                onSave?.();
                onHide?.();
            }
        } catch (error) {
            toast.error(error.message || MESSAGES.apiResponseError.addExchangeSet);
            console.error('Error adding exchange set:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={handleClose} centered>
            {loading && (
                <StyledLoaderWraper>
                    <StyledLoaderInner />
                </StyledLoaderWraper>
            )}
            <Modal.Header style={{ backgroundColor, color: textColor }}>
                <Modal.Title>Exchange Set</Modal.Title>
                <CloseButton
                    onClick={handleClose}
                    className="ms-auto"
                    style={{ cursor: 'pointer' }}
                    aria-label="Close"
                >
                    <i className="bi bi-x" />
                </CloseButton>
            </Modal.Header>
            <Modal.Body>
                <Row className="mt-2">
                    <Col>
                        <FloatingLabel
                            controlId="exchangeSetNameInput"
                            label={<span>Exchange Set Name <span className="text-danger">*</span></span>}
                            className="mb-2"
                        >
                            <Form.Control
                                type="text"
                                value={exchangeSetName}
                                onChange={(e) => {
                                    let value = sanitizeInput(e.target.value);
                                    if (value.length > 100) value = value.slice(0, 100);
                                    setExchangeSetName(value);
                                }}
                                placeholder="Enter Exchange Set Name"
                                disabled={loading}
                                required
                                autoFocus
                                style={controlHeight}
                                autoComplete="off"
                                name="exchangeSetName"
                                maxLength={50}
                            />
                        </FloatingLabel>
                        {exchangeSetName.length >= 100 && (
                            <Form.Text className="text-muted">
                                {MESSAGES.validation.nameTooLong}
                            </Form.Text>
                        )}
                    </Col>
                </Row>
            </Modal.Body>

            <Modal.Footer>
                <StyledButton
                    variant="primary"
                    onClick={handleAdd}
                    disabled={loading}
                    style={controlHeight}
                >
                    {loading ? 'Creating...' : 'Add'}
                </StyledButton>

                <StyledButton
                    variant="secondary"
                    onClick={handleClose}
                    disabled={loading}
                    style={controlHeight}
                >
                    Cancel
                </StyledButton>
            </Modal.Footer>
        </Modal>
    );
};

ExchangeSetModal.propTypes = {
    show: PropTypes.bool.isRequired,
    onHide: PropTypes.func.isRequired,
    workspaceID: PropTypes.string.isRequired,
    onSave: PropTypes.func,
};

export default ExchangeSetModal;
