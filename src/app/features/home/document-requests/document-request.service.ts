import {inject, Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {FollowUpStatus} from '../tasks/task.model';
import {DocumentRequest, DocumentRequestCreation} from './document-request.model';

@Injectable({providedIn: 'root'})
export class DocumentRequestService {
    private readonly http = inject(HttpService);

    create(input: DocumentRequestCreation): Observable<DocumentRequest> {
        return this.http.request().success('Solicitud registrada').post(ENDPOINTS.documentRequests.root, input);
    }

    find(status: FollowUpStatus, client?: string): Observable<DocumentRequest[]> {
        return this.http.request().paramsFrom({status, client: client || undefined}).get(ENDPOINTS.documentRequests.root);
    }

    read(id: string): Observable<DocumentRequest> {
        return this.http.request().get(ENDPOINTS.documentRequests.byId(id));
    }
}
