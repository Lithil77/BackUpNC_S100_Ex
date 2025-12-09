// -------------------------------------------
// Initial form values generator
// -------------------------------------------

/**
 * Returns the initial values for the workspace preference form.
 * If a workspace is selected, it sets it in the form state.
 *
 * @param {string} selectedWorkspace - The currently selected workspace (optional).
 * @returns {Object} The default form data state.
 */
export const setInitialValues = (selectedWorkspace) => {

    const initialValues = {
        workspace: selectedWorkspace || "",
        deliveryPoint: "",
        administrativeArea: "",
        email: "",
        city: "",
        publicKey: null,
        privateKey: null,
        certificate: null,
        postCode: "",
        producerCode: "",
        ssname: "",
        enforceLocking: "",
        signDataOnImport: "",
        encryptDataOnImport: "",
        language: "eng",
        signingKeys: null,
        organisationName: "",
        dataServerId: "",
        dataServerName: "",
        lastSaved: "",
    };

    return initialValues;
};



// -------------------------------------------
// Date formatting utility
// -------------------------------------------

/**
 * Converts a date to MM/DD/YY HH:MM format.
 * If date is invalid or missing, today's date and current time are used.
 *
 * @param {Date | string} date - A date object or string.
 * @returns {string} Formatted date in MM/DD/YY HH:MM.
 */
export const formatDateTime = (date) => {
    const d = date ? new Date(date) : new Date();

    if (isNaN(d.getTime())) {
        // Use today's date and current time if invalid input
        const now = new Date();
        const yy = String(now.getFullYear()).slice(-2);
        const mm = String(now.getMonth() + 1).padStart(2, "0");
        const dd = String(now.getDate()).padStart(2, "0");
        const hh = String(now.getHours()).padStart(2, "0");
        const min = String(now.getMinutes()).padStart(2, "0");
        return `${mm}/${dd}/${yy} ${hh}:${min}`;
    }

    const yy = String(d.getFullYear()).slice(-2);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");

    return `${mm}/${dd}/${yy} ${hh}:${min}`;
};


// -------------------------------------------
// File extension validator
// -------------------------------------------

/**
 * Validates that a given file has one of the allowed extensions.
 *
 * @param {File} file - The file to validate.
 * @param {string[]} allowedExtensions - Array of allowed extensions (e.g., [".pub", ".crt"]).
 * @returns {boolean} True if the file is valid, false otherwise.
 */
export const validateFileExtension = (file, allowedExtensions) => {
    if (!file) return false;
    const fileName = file.name.toLowerCase();
    return allowedExtensions.some((ext) => fileName.endsWith(ext));
};



// -------------------------------------------
// Required fields for validation
// -------------------------------------------

/**
 * List of required text and dropdown fields for form validation.
 * These are checked when the form is submitted.
 */
export const requiredTextFields = [
    "deliveryPoint",
    "administrativeArea",
    "email",
    "city",
    "postCode",
    "producerCode",
    "ssname",
    "organisationName",
    "dataServerId",
    "dataServerName",
    "enforceLocking",
    "signDataOnImport",
    "encryptDataOnImport",
];
