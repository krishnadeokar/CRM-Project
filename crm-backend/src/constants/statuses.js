// Centralized status and enum constants for the CRM application

const userRoles = ['Admin', 'Manager', 'Agent', 'Customer'];

const leadSources = ['Manual', 'Website', 'Facebook', 'Referral'];

const leadStatuses = ['New', 'Contacted', 'Follow Up', 'Converted', 'Rejected'];

const leadProductStatuses = ['New', 'Interested', 'Converted', 'Rejected'];

const applicationStatuses = ['Pending', 'Under Review', 'Approved', 'Rejected'];

const documentTypes = ['ID Proof', 'Address Proof', 'Income Proof', 'Salary Slip', 'Bank Statement', 'Other'];

const documentStatuses = ['Pending', 'Verified', 'Rejected'];

module.exports = {
    userRoles,
    leadSources,
    leadStatuses,
    leadProductStatuses,
    applicationStatuses,
    documentTypes,
    documentStatuses,
};
