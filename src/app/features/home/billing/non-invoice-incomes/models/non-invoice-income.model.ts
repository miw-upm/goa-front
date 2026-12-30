export interface Payer {
    name: string;
    identity: string;
}

export interface NonInvoiceIncome {
    id?: string;
    series?: string;
    number?: number;
    date: string;
    payer: Payer;
    description: string;
    grossAmount: number;
    withholdingTax: number;
    netAmount?: number;
    fileReference?: string;
}
