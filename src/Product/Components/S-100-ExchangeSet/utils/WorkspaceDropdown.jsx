import PropTypes from "prop-types";
import React from "react";
import { Form } from "react-bootstrap";

/**
 * Reusable Workspace selection dropdown
 * @param {string} selectedValue - Currently selected workspace
 * @param {Array} data - List of workspace names
 * @param {function} onChange - Change handler
 * @param {boolean} required - Is the field required
 * @param {boolean} isWorkSpace - Whether to use floating style
 */
const WorkspaceDropdown = ({
    selectedValue,
    data = [],
    onChange,
    required = true,
    isWorkSpace = true,
}) => {
    if (isWorkSpace) {
        return (
            <Form.Floating className="mb-1">
                <Form.Select
                    id="workspace"
                    value={selectedValue}
                    onChange={onChange}
                    required={required}
                    aria-label="Workspace"
                >
                    <option value="">Select workspace</option>
                    {data.map((val) => (
                        <option key={val} value={val}>
                            {val}
                        </option>
                    ))}
                </Form.Select>
                <label htmlFor="workspace">
                    Workspace {required && <span className="text-danger">*</span>}
                </label>
                <Form.Control.Feedback type="invalid">
                    Please select a workspace.
                </Form.Control.Feedback>
            </Form.Floating>
        );
    }

    return (
        <Form.Select
            value={selectedValue}
            onChange={onChange}
            required={required}
            style={{ width: "100%", maxWidth: "250px" }}
        >
            {data.map((val) => (
                <option key={val} value={val}>
                    {val}
                </option>
            ))}
        </Form.Select>
    );
};

WorkspaceDropdown.propTypes = {
    selectedValue: PropTypes.string.isRequired,
    data: PropTypes.arrayOf(PropTypes.string).isRequired,
    onChange: PropTypes.func.isRequired,
    required: PropTypes.bool,
    isWorkSpace: PropTypes.bool,
};

export default WorkspaceDropdown;
