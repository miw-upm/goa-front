import {Quarter} from './quarter.model';

export interface Model100 {
    year: number;
    netIncomeBreakdown: NetIncomeBreakdown;
}

export interface Model130 extends Model100 {
    quarter: Quarter;
}

export interface NetIncomeBreakdown {
    income: number;
    currentExpenses: number;
    investmentAmortization: number;
    withholdings: number;
    nonInvoiceIncome: number;
    expenseWithholdings: number;
    netIncome: number;
}

