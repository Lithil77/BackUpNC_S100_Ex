import React from "react";
import { Modal, Button } from "react-bootstrap";
import { CloseButton } from "./StyledComponent";
import { useColor } from "../../Context/ColorContext";
import PropTypes from "prop-types";

const CustomModal = ({
  show,
  onHide,
  onSubmit,
  title,
  children,
  className = "",
  size,
  buttonValue = "Submit"
}) => {
  const { backgroundColor, textColor } = useColor();

  const isGeoServerModal = title === "Add GeoServer" || title === "Edit GeoServer";
  const isAppModal = title === "New App" || title === "Edit App";
  const isLayerConfigModal = title === "Layer Configuration";

  return (
    <Modal show={show} onHide={onHide} size={size} centered backdrop="static">
      <Modal.Header
        className={`d-flex justify-content-between align-items-center py-2 pe-2 ${className}`}
        style={{ backgroundColor, color: textColor }}
      >
        <Modal.Title>{title}</Modal.Title>
        <CloseButton onClick={onHide} className="ms-auto" style={{ cursor: "pointer" }}>
          <i className="bi bi-x"></i>
        </CloseButton>
      </Modal.Header>
      <Modal.Body style={{ maxHeight: '70vh', overflow: 'hidden' }}>{children}</Modal.Body>
      <Modal.Footer>
        {!isLayerConfigModal && (
          <Button
            variant="primary"
            onClick={buttonValue === "Close" ? onHide : onSubmit}
            style={{ backgroundColor, color: textColor }}
          >
            {buttonValue}
          </Button>
        )}

        {(isAppModal || isGeoServerModal || isLayerConfigModal) && (
          <Button
            variant="primary"
            onClick={onHide}
            style={{ backgroundColor, color: textColor }}
          >
            {isGeoServerModal ? "Cancel" : "Close"}
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
};

CustomModal.propTypes = {
  show: PropTypes.bool.isRequired,
  onHide: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'lg', 'xl']),
  buttonValue: PropTypes.string,
};

CustomModal.defaultProps = {
  className: "",
  size: undefined,
  buttonValue: "Submit",
};

export default CustomModal;
