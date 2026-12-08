import {inject, Injectable} from '@angular/core';
import {map, Observable} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {DocumentRequestService} from '../document-requests/document-request.service';
import {documentRequestDetail} from '../document-requests/document-request-detail';
import {PhoneCallService} from '../phone-calls/phone-call.service';
import {phoneCallDetail} from '../phone-calls/phone-call-detail';
import {FollowUpStatus, TaskOrigin, TaskRow} from './task.model';

@Injectable({providedIn: 'root'})
export class TaskService {
    private readonly http = inject(HttpService);
    private readonly calls = inject(PhoneCallService);
    private readonly documents = inject(DocumentRequestService);

    followUps(status: FollowUpStatus): Observable<TaskRow[]> {
        return this.http.request().param('status', status).get(ENDPOINTS.tasks.root);
    }

    readOrigin(origin: TaskOrigin): Observable<object> {
        switch (origin.type) {
            case 'PHONE_CALL': return this.calls.read(origin.id).pipe(map(phoneCallDetail));
            case 'DOCUMENT_REQUEST': return this.documents.read(origin.id).pipe(map(documentRequestDetail));
        }
    }

    resolve(origin: Pick<TaskOrigin, 'type' | 'id'>): Observable<void> {
        return this.http.request().success('Seguimiento completado').put(ENDPOINTS.tasks.complete(origin.type, origin.id));
    }
}
