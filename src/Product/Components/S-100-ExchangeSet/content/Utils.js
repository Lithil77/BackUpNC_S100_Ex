export const MESSAGES = {
    apiResponseSuccess: {
        addContent: 'Content added successfully!',
        deleteContent: 'Content deleted successfully!',
        saveContent: 'All content saved successfully!',
    },
    apiResponseError: {
        fetchContents: 'Failed to load content. Please try again.',
        addContent: 'Failed to add content.',
        deleteContent: 'Failed to delete content.',
        saveContent: 'Failed to save content.',
        invalidFileType: 'Invalid file type.',
        duplicateFile: 'File already exists in the list.',
        missingExchangeSetID: 'Please select an exchange set.',
        missingWorkspaceID: 'Please select a workspace.'
    },
    validation: {
        noFilesSelected: 'No files selected.',
        unsupportedProductType: 'Unsupported product type.',
    },
    info: {
        fileAdded: (count, type) => `${count} ${type} file(s) added.`,
    },
};

export const FILE_TYPE_RULES = {
    Dataset: ['.000', '.001', '.002', '.003', '.004', '.005', '.006', '.007', '.008', '.009', '.h5', '.hdf5', '.gml'],
    SupportFile: ['.txt', '.tif'],
    Catalogue: ['.xml'],
};

export const prettyType = (typeKey) =>
    typeKey === 'SupportFile' ? 'Support File' : typeKey;

export const getFileTypeInfo = (fileName) => {
    if (!fileName) return { productType: 'Unknown', contentType: 'Unknown' };

    const lower = fileName.toLowerCase();
    const lastDot = lower.lastIndexOf('.');
    if (lastDot === -1) return { productType: 'Unknown', contentType: 'Unknown' };

    const ext = lower.slice(lastDot);

    if (/^\.00\d+$/.test(ext)) return { productType: 'Dataset', contentType: ext };

    for (const [type, exts] of Object.entries(FILE_TYPE_RULES)) {
        if (exts.includes(ext)) return { productType: type, contentType: ext };
    }

    return { productType: 'Unknown', contentType: 'Unknown' };
};

export const uid = () =>
    typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
