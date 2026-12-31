import {SupplierInfo} from './supplier-info.model';

export interface ExpenseAnalysis {
    documentType: 'INVOICE' | 'TICKET' | 'RECEIPT' | 'OTHER';
    supplier?: Partial<SupplierInfo>;
    invoiceNumber?: string;
    issueDate?: string;
    description?: string;
    expenses: {baseAmount?: number; vatRate?: number; vatAmount?: number; taxCategory?: string | null}[];
    withholdingTax?: number;
    total?: number;
    balanced: boolean;
    warnings: string[];
}

export interface AnalyzedInvoice {
    file: File;
    analysis: ExpenseAnalysis;
}

export interface ExpenseBatch {
    requestId: string;
    issueDate: string;
    supplier: SupplierInfo;
    engagementId?: string;
    invoiceNumber?: string;
    description?: string;
    deductibleAmount: number;
    withholdingTax: number;
    lines: ExpenseLine[];
}

export interface ExpenseLine {
    baseAmount?: number;
    vatRate?: number;
    taxCategory?: string;
}
