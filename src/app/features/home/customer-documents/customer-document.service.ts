import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {documentFormat} from './document-format';
import {CustomerDocument, DocumentAnalysis} from './customer-document.model';

@Injectable({providedIn: 'root'})
export class CustomerDocumentService {
    constructor(private readonly http: HttpService) {}

    analyze(file: File): Observable<DocumentAnalysis> {
        const form = new FormData();
        form.set('file', file);
        return this.http.request().post<DocumentAnalysis>(ENDPOINTS.customerDocuments.analyze, form);
    }

    findFolders(customerId: string): Observable<string[]> {
        return this.http.request().param('customerId', customerId).get(ENDPOINTS.customerDocuments.folders);
    }

    find(customerId?: string, title?: string, summary?: string, engagementId?: string, folder?: string,
         exactFolder?: boolean): Observable<CustomerDocument[]> {
        return this.http.request().paramsFrom({
            customerId, engagementId, title: title?.trim() || undefined,
            summary: summary?.trim() || undefined, folder: folder?.trim() || undefined, exactFolder
        }).get(ENDPOINTS.customerDocuments.root);
    }

    create(customerId: string, title: string, summary: string, file: File, engagementId?: string,
           folder?: string): Observable<CustomerDocument> {
        const form = new FormData();
        if (engagementId) form.set('engagementId', engagementId);
        if (folder?.trim()) form.set('folder', folder.trim());
        form.set('customerId', customerId);
        form.set('title', title.trim());
        form.set('summary', summary.trim());
        form.set('file', file);
        return this.http.request().success('Documento guardado').post(ENDPOINTS.customerDocuments.root, form);
    }

    openContent(document: CustomerDocument): Observable<void> {
        const filename = document.fileReference.split('/').pop();
        return this.http.request().openFile(ENDPOINTS.customerDocuments.content(document.id), filename, documentFormat(filename)?.previewType);
    }

    update(id: string, title: string, summary: string, engagementId?: string | null): Observable<void> {
        return this.http.request().success('Documento actualizado').patch(ENDPOINTS.customerDocuments.byId(id), {title, summary, engagementId});
    }

    delete(id: string): Observable<void> {
        return this.http.request().success('Documento eliminado').delete(ENDPOINTS.customerDocuments.byId(id));
    }
}
