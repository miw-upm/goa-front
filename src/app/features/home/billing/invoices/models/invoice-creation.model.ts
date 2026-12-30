export interface InvoiceCreation {
    userId: string;
    concept: string;
    baseAmount?: number;
    totalAmount?: number;
    withholdingRate?: number;
    baseExpense?: number;
    vatExpense?: number;
    operationDate?: string;
}
