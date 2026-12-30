import {EngagementLetter} from '../../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {SupplierInfo} from './supplier-info.model';

export interface Expense {
    id?: string;
    series?: string;
    number?: number | string;
    invoiceNumber?: string | null;
    recordedAt?: string;
    engagement?: EngagementLetter;
    issueDate: string;
    baseAmount: number;
    vatRate: number;
    supplier: SupplierInfo;
    taxCategory: string;
    capital?: boolean;
    depreciationRate: number | string;
    deductibleAmount: number | string;
    description?: string;
    withholdingTax?: number;
    fileReference?: string | null;
}
