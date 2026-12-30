import {environment} from "@env";

const USERS_ROOT = `${environment.REST_USER}/users`;
const PHONE_CALL_ROOT = `${environment.REST_CRM}/phone-calls`;
const CUSTOMER_DOCUMENT_ROOT = `${environment.REST_CRM}/customer-documents`;
const ACCESS_LINK_ROOT = `${environment.REST_USER}/access-links`;
const CONSENTS_ROOT = `${environment.REST_USER}/consents`;
const ENGAGEMENT_LETTER_ROOT = `${environment.REST_ENGAGEMENT}/engagement-letters`;
const LEGAL_PROCEDURE_TEMPLATE_ROOT = `${environment.REST_ENGAGEMENT}/legal-procedure-templates`;
const LEGAL_TASK_ROOT = `${environment.REST_ENGAGEMENT}/legal-tasks`;
const AUTHORIZATION_PURPOSE_TEMPLATE_ROOT = `${environment.REST_ENGAGEMENT}/authorization-purpose-templates`;
const EXPENSE_ROOT = `${environment.REST_BILLING}/expenses`;
const INCOME_ROOT = `${environment.REST_BILLING}/incomes`;
const INVOICE_ROOT = `${environment.REST_BILLING}/invoices`;
const NON_INVOICE_ROOT = `${environment.REST_BILLING}/non-invoice-incomes`;
const PAYMENT_ROOT = `${environment.REST_BILLING}/payments`;
const TAX_AGENCY_ROOT = `${environment.REST_BILLING}/tax-agency`;
const ADMINISTRATIVE_AUTHORIZATION_ROOT = `${environment.REST_ENGAGEMENT}/administrative-authorizations`;
const CUSTOMER_FILE_DOWNLOAD_ROOT = `${environment.REST_ENGAGEMENT}/customer-file-downloads`;
const CHATBOT_ROOT = `${environment.REST_CHATBOT}/chatbot`;
const COMPANY_PROFILE_ROOT = `${environment.REST_SUPPORT}/company-profile`;

const enc = encodeURIComponent;

export const ENDPOINTS = {
    customerDocuments: {
        root: CUSTOMER_DOCUMENT_ROOT,
        analyze: `${environment.REST_SUPPORT}/document-analyses`,
        folders: `${CUSTOMER_DOCUMENT_ROOT}/folders`,
        byId: (id: string) => `${CUSTOMER_DOCUMENT_ROOT}/${enc(id)}`,
        content: (id: string) => `${CUSTOMER_DOCUMENT_ROOT}/${enc(id)}/content`,
    },
    tasks: {
        root: `${environment.REST_CRM}/tasks`,
        team: `${environment.REST_CRM}/tasks/team`,
        update: (id: string) => `${environment.REST_CRM}/tasks/${enc(id)}`,
        updateTeam: (id: string) => `${environment.REST_CRM}/tasks/team/${enc(id)}`,
        assignee: (id: string) => `${environment.REST_CRM}/tasks/team/${enc(id)}/assignee`,
        complete: (id: string) => `${environment.REST_CRM}/tasks/${enc(id)}/complete`,
        types: `${environment.REST_CRM}/work-tasks/types`,
        create: `${environment.REST_CRM}/work-tasks`,
        byId: (id: string) => `${environment.REST_CRM}/work-tasks/${enc(id)}`,
    },
    phoneCalls: {
        root: PHONE_CALL_ROOT,
        byId: (id: string) => `${PHONE_CALL_ROOT}/${enc(id)}`,
        customers: `${PHONE_CALL_ROOT}/customers`,
        engagements: (id: string) => `${PHONE_CALL_ROOT}/customers/${enc(id)}/engagements`,
        recentCalls: (id: string) => `${PHONE_CALL_ROOT}/customers/${enc(id)}/recent-calls`,
    },
    companyProfile: {
        root: COMPANY_PROFILE_ROOT,
        logo: `${COMPANY_PROFILE_ROOT}/logo`,
    },
    users: {
        root: USERS_ROOT,
        employees: `${USERS_ROOT}/employees`,
        byIdOrMobile: (idOrMobile: string) => `${USERS_ROOT}/${enc(idOrMobile)}`,
        editProfileLink: (id: string) => `${USERS_ROOT}/${enc(id)}/edit-profile-link`,
        byToken: (scope: string, urlId: string, token: string) => `${USERS_ROOT}/${enc(scope)}/${enc(urlId)}/${enc(token)}`,
        provinces: () => `${USERS_ROOT}/provinces`,
        findAllJson: () => `${USERS_ROOT}/full`,
    },
    consents: {
        root: CONSENTS_ROOT,
        policy: `${CONSENTS_ROOT}/policy`,
        byId: (id: string) => `${CONSENTS_ROOT}/${enc(id)}`,
    },

    accessLink: {
        root: ACCESS_LINK_ROOT,
        expired: `${ACCESS_LINK_ROOT}/expired`,
        byId: (id: string) => `${ACCESS_LINK_ROOT}/${enc(id)}`,
    },

    engagementLetters: {
        root: ENGAGEMENT_LETTER_ROOT,
        byId: (id: string) => `${ENGAGEMENT_LETTER_ROOT}/${enc(id)}`,
        pendingSigners: (id: string) => `${ENGAGEMENT_LETTER_ROOT}/${enc(id)}/pending-signers`,
        accessLinks: (id: string) => `${ENGAGEMENT_LETTER_ROOT}/${enc(id)}/access-links`,
        view: (id: string) => `${ENGAGEMENT_LETTER_ROOT}/${enc(id)}/view`,
        content: (id: string) => `${ENGAGEMENT_LETTER_ROOT}/${enc(id)}/content`,
        readDocument: (scope: string, urlId: string, token: string) => `${ENGAGEMENT_LETTER_ROOT}/${enc(scope)}/${enc(urlId)}/${enc(token)}`,
        readStatus: (scope: string, urlId: string, token: string) => `${ENGAGEMENT_LETTER_ROOT}/${enc(scope)}/${enc(urlId)}/${enc(token)}/read-status`,
        signerDocument: (scope: string, urlId: string, token: string) => `${ENGAGEMENT_LETTER_ROOT}/${enc(scope)}/${enc(urlId)}/${enc(token)}`,
    },

    legalProcedureTemplates: {
        root: LEGAL_PROCEDURE_TEMPLATE_ROOT,
        byId: (id: string) => `${LEGAL_PROCEDURE_TEMPLATE_ROOT}/${enc(id)}`,
    },

    legalTasks: {
        root: LEGAL_TASK_ROOT,
        byId: (id: string) => `${LEGAL_TASK_ROOT}/${enc(id)}`,
    },

    authorizationPurposeTemplates: {
        root: AUTHORIZATION_PURPOSE_TEMPLATE_ROOT,
        byId: (id: string) => `${AUTHORIZATION_PURPOSE_TEMPLATE_ROOT}/${enc(id)}`,
    },

    expenses: {
        analyze: `${environment.REST_SUPPORT}/expense-analyses`,
        content: (id: string) => `${EXPENSE_ROOT}/${enc(id)}/content`,
        root: EXPENSE_ROOT,
        batch: `${EXPENSE_ROOT}/batch`,
        total: `${EXPENSE_ROOT}/batch/total`,
        byId: (id: string) => `${EXPENSE_ROOT}/${enc(id)}`,
        categories: () => `${EXPENSE_ROOT}/categories`,
        suppliers: () => `${EXPENSE_ROOT}/suppliers`,
    },

    incomes: {
        root: INCOME_ROOT,
        byId: (id: string) => `${INCOME_ROOT}/${enc(id)}`,
    },

    invoices: {
        root: INVOICE_ROOT,
        byId: (id: string) => `${INVOICE_ROOT}/${enc(id)}`,
        content: (id: string) => `${INVOICE_ROOT}/${enc(id)}/content`,
        breakdown: (id: string) => `${INVOICE_ROOT}/${enc(id)}/breakdown`,
        emission: (id: string) => `${INVOICE_ROOT}/${enc(id)}/emission`,
        view: (id: string) => `${INVOICE_ROOT}/${enc(id)}/view`,
        fromPayments: () => `${INVOICE_ROOT}/from-payments`,
        distribution: (id: string) => `${INVOICE_ROOT}/from-engagement/${enc(id)}/distribution`,
        fromEngagement: () => `${INVOICE_ROOT}/from-engagement`,
        rectification: () => `${INVOICE_ROOT}/rectification`,
        manualRectification: () => `${INVOICE_ROOT}/rectification/manual`,
    },

    nonInvoiceIncomes: {
        root: NON_INVOICE_ROOT,
        netAmount: `${NON_INVOICE_ROOT}/net-amount`,
        byId: (id: string) => `${NON_INVOICE_ROOT}/${enc(id)}`,
        content: (id: string) => `${NON_INVOICE_ROOT}/${enc(id)}/content`,
        payers: `${NON_INVOICE_ROOT}/payers`,
    },

    payments: {
        root: PAYMENT_ROOT,
        byId: (id: string) => `${PAYMENT_ROOT}/${enc(id)}`,
    },

    taxAgency: {
        invoiceIssuedBook: () => `${TAX_AGENCY_ROOT}/invoice-issued-book`,
        receivedBook: () => `${TAX_AGENCY_ROOT}/received-book`,
        receivedBookZeroVat: () => `${TAX_AGENCY_ROOT}/received-book-zero-vat`,
        model303: () => `${TAX_AGENCY_ROOT}/models/303`,
        model100: () => `${TAX_AGENCY_ROOT}/models/100`,
        model130: () => `${TAX_AGENCY_ROOT}/models/130`,
    },

    administrativeAuthorizations: {
        root: ADMINISTRATIVE_AUTHORIZATION_ROOT,
        byId: (id: string) => `${ADMINISTRATIVE_AUTHORIZATION_ROOT}/${enc(id)}`,
        pendingSigners: (id: string) => `${ADMINISTRATIVE_AUTHORIZATION_ROOT}/${enc(id)}/pending-signers`,
        accessLinks: (id: string) => `${ADMINISTRATIVE_AUTHORIZATION_ROOT}/${enc(id)}/access-links`,
        view: (id: string) => `${ADMINISTRATIVE_AUTHORIZATION_ROOT}/${enc(id)}/view`,
        signerDocument: (scope: string, urlId: string, token: string) => `${ADMINISTRATIVE_AUTHORIZATION_ROOT}/${enc(scope)}/${enc(urlId)}/${enc(token)}`,
    },

    customerFileDownload: {
        root: CUSTOMER_FILE_DOWNLOAD_ROOT,
        byId: (id: string) => `${CUSTOMER_FILE_DOWNLOAD_ROOT}/${enc(id)}`,
    },

    chatbot: {
        root: CHATBOT_ROOT,
        conversations: () => `${CHATBOT_ROOT}/conversations`,
        deleteConversation: (conversationId: string) => `${CHATBOT_ROOT}/conversations/${enc(conversationId)}`,
        generalConversation: () => `${CHATBOT_ROOT}/conversations/general`,
        contextualConversation: () => `${CHATBOT_ROOT}/conversations/contextual`,
        closeConversation: (conversationId: string) => `${CHATBOT_ROOT}/conversations/${enc(conversationId)}/close`,
        escalateConversation: (conversationId: string) => `${CHATBOT_ROOT}/conversations/${enc(conversationId)}/escalate`,
        history: (conversationId: string) => `${CHATBOT_ROOT}/conversations/${enc(conversationId)}/messages`,
        reopenConversation: (conversationId: string) => `${CHATBOT_ROOT}/conversations/${enc(conversationId)}/reopen`,
        configurationStatus: () => `${CHATBOT_ROOT}/configuration/status`,
        messages: () => `${CHATBOT_ROOT}/messages`,
    },

} as const;
