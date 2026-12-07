import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {CallEngagement, CallUser, FollowUpStatus, PhoneCall, PhoneCallCreation} from './phone-call.model';

@Injectable({providedIn: 'root'})
export class PhoneCallService {
    constructor(private readonly http: HttpService) {}

    employees(): Observable<Pick<CallUser, 'mobile' | 'firstName' | 'familyName'>[]> {
        return this.http.request().get(ENDPOINTS.users.employees);
    }

    customers(mobile: string): Observable<CallUser[]> {
        return this.http.request().param('mobile', mobile).get(ENDPOINTS.phoneCalls.customers);
    }

    engagements(customerId: string): Observable<CallEngagement[]> {
        return this.http.request().get(ENDPOINTS.phoneCalls.engagements(customerId));
    }

    create(call: PhoneCallCreation): Observable<PhoneCall> {
        return this.http.request().success('Llamada registrada').post<PhoneCall>(ENDPOINTS.phoneCalls.root, call);
    }

    search(client?: string, fromDate?: string): Observable<PhoneCall[]> {
        return this.http.request().paramsFrom({client: client || undefined, fromDate}).get(ENDPOINTS.phoneCalls.root);
    }

    followUps(status: FollowUpStatus): Observable<PhoneCall[]> {
        return this.http.request().param('status', status).get(ENDPOINTS.phoneCalls.pending);
    }

    resolve(id: string): Observable<void> {
        return this.http.request().success('Seguimiento resuelto').put(ENDPOINTS.phoneCalls.resolveFollowUp(id));
    }
}
