export const DOCUMENT_CONFIG = [
    {
        type: 'ID Proof',
        label: 'Identity Proof',
        description: 'Passport, driving licence, or national ID card',
        formats: 'PDF, JPG, PNG',
        maxSize: '5 MB',
        multiFile: false
    },
    {
        type: 'Address Proof',
        label: 'Address Proof',
        description: 'Utility bill or bank statement (last 3 months)',
        formats: 'PDF, JPG, PNG',
        maxSize: '5 MB',
        multiFile: false
    },
    {
        type: 'Income Proof',
        label: 'Income Proof',
        description: 'Salary slip — Month 1',
        formats: 'PDF only',
        maxSize: '5 MB',
        multiFile: true,
        requiredCount: 1
    },
    {
        type: 'Income Proof',
        label: 'Income Proof',
        description: 'Salary slip — Month 2',
        formats: 'PDF only',
        maxSize: '5 MB',
        multiFile: true,
        requiredCount: 1
    },
    {
        type: 'Income Proof',
        label: 'Income Proof',
        description: 'Salary slip — Month 3',
        formats: 'PDF only',
        maxSize: '5 MB',
        multiFile: true,
        requiredCount: 1
    },
    {
        type: 'Bank Statement',
        label: 'Bank Statement',
        description: 'Official bank statement for the latest 3 months',
        formats: 'PDF only',
        maxSize: '10 MB',
        multiFile: true,
        requiredCount: 1
    }
];
