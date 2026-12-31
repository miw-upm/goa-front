import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';

import {InvoiceCreation} from './models/invoice-creation.model';
import {InvoiceBillingPercentage, InvoiceCreationFromEngagement} from './models/invoice-creation-from-engagement.model';
import {InvoiceCreationFromPayments} from './models/invoice-creation-from-payments.model';
import {InvoiceCreationManualRectification} from './models/invoice-creation-manual-rectification.model';
import {InvoiceCreationRectification} from './models/invoice-creation-rectification.model';
import {InvoiceFindCriteria} from './models/invoice-find-criteria.model';
import {Invoice} from './models/invoice.model';
import {documentFormat} from '../../customer-documents/document-format';
import {HttpService} from "@shared/ui/api/http.service";
import {ENDPOINTS} from "@core/api/endpoints";

@Injectable({providedIn: 'root'})
export class InvoiceService {
    constructor(private readonly httpService: HttpService) {
    }

    create(creation: InvoiceCreation): Observable<void> {
        return this.httpService.request()
            .success()
            .post<void>(ENDPOINTS.invoices.root, creation);
    }

    createFromPayments(creation: InvoiceCreationFromPayments): Observable<void> {
        return this.httpService.request()
            .success()
            .post<void>(ENDPOINTS.invoices.fromPayments(), creation);
    }

    distribution(id: string): Observable<InvoiceBillingPercentage[]> {
        return this.httpService.request().get(ENDPOINTS.invoices.distribution(id));
    }

    createFromEngagement(creation: InvoiceCreationFromEngagement): Observable<void> {
        return this.httpService.request()
            .success()
            .post<void>(ENDPOINTS.invoices.fromEngagement(), creation);
    }

    createRectification(creation: InvoiceCreationRectification): Observable<Invoice> {
        return this.httpService.request()
            .success()
            .post<Invoice>(ENDPOINTS.invoices.rectification(), creation);
    }

    createManualRectification(creation: InvoiceCreationManualRectification): Observable<Invoice> {
        return this.httpService.request()
            .success()
            .post<Invoice>(ENDPOINTS.invoices.manualRectification(), creation);
    }

    read(id: string): Observable<Invoice> {
        return this.httpService.request()
            .get(ENDPOINTS.invoices.byId(id));
    }

    update(id: string, invoice: Invoice): Observable<Invoice> {
        return this.httpService.request()
            .success()
            .put(ENDPOINTS.invoices.byId(id), invoice);
    }

    delete(id: string): Observable<void> {
        return this.httpService.request()
            .success()
            .delete(ENDPOINTS.invoices.byId(id));
    }

    emission(id: string): Observable<void> {
        return this.httpService.request()
            .success()
            .post<void>(ENDPOINTS.invoices.emission(id));
    }

    openContent(invoice: Invoice): Observable<void> {
        const filename = invoice.fileReference.split('/').pop();
        return this.httpService.request().openFile(ENDPOINTS.invoices.content(invoice.id), filename,
            documentFormat(filename)?.previewType);
    }

    uploadOriginal(id: string, file: File): Observable<void> {
        const form = new FormData();
        form.set('file', file);
        return this.httpService.request().success('Documento original archivado')
            .post<void>(ENDPOINTS.invoices.content(id), form);
    }

    print(id: string): Observable<void> {
        return this.httpService.request()
            .openPdf(ENDPOINTS.invoices.view(id));
    }

    search(criteria: InvoiceFindCriteria): Observable<Invoice[]> {
        return this.httpService.request()
            .paramsFrom(criteria)
            .get(ENDPOINTS.invoices.root);
    }
}
