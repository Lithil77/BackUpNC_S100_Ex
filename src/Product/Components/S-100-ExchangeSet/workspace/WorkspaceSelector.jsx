import React from "react";
import { Row, Col } from "react-bootstrap";
import { StyledButton } from "../../../Reusable/StyledComponent";
import WorkspaceDropdown from "../utils/WorkspaceDropdown";
import { useS100ExchangeSet } from "../Context/S100ExchangeSetContext";
import PropTypes from "prop-types";


const WorkspaceSelector = ({
    handleChange,
    setShowModal,
}) => {

    const { workspaceList, selectedWorkspace } = useS100ExchangeSet();

    return (
        <Row className="mb-1 d-flex justify-content-between align-items-center">
            <Col xs={12} md={6}>
                <WorkspaceDropdown
                    selectedValue={selectedWorkspace}
                    data={workspaceList}
                    onChange={handleChange}
                    isWorkSpace={true}
                    required={true}
                />
            </Col>

            <Col xs={12} md={6} className="d-flex justify-content-end gap-2">
                <StyledButton
                    style={{ height: "42px", minWidth: "140px" }}
                    onClick={() => setShowModal(true)}
                >
                    + Workspace
                </StyledButton>
            </Col>
        </Row>
    );
};

WorkspaceSelector.propTypes = {
    handleChange: PropTypes.func.isRequired,
    setShowModal: PropTypes.bool.isRequired,
};

export default WorkspaceSelector;
