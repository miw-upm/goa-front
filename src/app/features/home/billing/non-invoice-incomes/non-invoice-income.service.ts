import {inject, Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {documentFormat} from '../../customer-documents/document-format';
import {NonInvoiceIncome, Payer} from './models/non-invoice-income.model';

@Injectable({providedIn: 'root'})
export class NonInvoiceIncomeService {
    private readonly http = inject(HttpService);
    private readonly api = ENDPOINTS.nonInvoiceIncomes;

    search(criteria: {fromDate?: string; payer?: string}): Observable<NonInvoiceIncome[]> {
        return this.http.request().paramsFrom(criteria).get(this.api.root);
    }

    payers(filter: string): Observable<Payer[]> {
        return this.http.request().param('filter', filter).get(this.api.payers);
    }

    preview(grossAmount: number, withholdingTax: number): Observable<number> {
        return this.http.request().silentErrors().post(this.api.netAmount, {grossAmount, withholdingTax});
    }

    read(id: string): Observable<NonInvoiceIncome> {
        return this.http.request().get(this.api.byId(id));
    }

    save(income: NonInvoiceIncome): Observable<NonInvoiceIncome> {
        const {id, payer, date, description, grossAmount, withholdingTax} = income;
        const body = {payer, date, description, grossAmount, withholdingTax};
        return id ? this.http.request().put(this.api.byId(id), body) : this.http.request().post(this.api.root, body);
    }

    delete(id: string): Observable<void> {
        return this.http.request().success().delete(this.api.byId(id));
    }

    attach(id: string, file: File): Observable<void> {
        const form = new FormData();
        form.set('file', file);
        return this.http.request().post(this.api.content(id), form);
    }

    open(income: NonInvoiceIncome): void {
        const name = income.fileReference.split('/').pop();
        this.http.request().openFile(this.api.content(income.id), name, documentFormat(name)?.previewType).subscribe();
    }
}
