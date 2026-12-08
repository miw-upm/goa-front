import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {CallEngagement, CallUser, PhoneCall, PhoneCallCreation} from './phone-call.model';

@Injectable({providedIn: 'root'})
export class PhoneCallService {
    constructor(private readonly http: HttpService) {
    }

    employees(): Observable<Pick<CallUser, 'mobile' | 'firstName' | 'familyName'>[]> {
        return this.http.request().get(ENDPOINTS.users.employees);
    }

    customers(mobile: string): Observable<CallUser[]> {
        return this.http.request().param('mobile', mobile).get(ENDPOINTS.phoneCalls.customers);
    }

    engagements(customerId: string): Observable<CallEngagement[]> {
        return this.http.request().get(ENDPOINTS.phoneCalls.engagements(customerId));
    }

    recentCalls(customerId: string): Observable<PhoneCall[]> {
        return this.http.request().get(ENDPOINTS.phoneCalls.recentCalls(customerId));
    }

    create(call: PhoneCallCreation): Observable<PhoneCall> {
        return this.http.request().success('Llamada registrada').post<PhoneCall>(ENDPOINTS.phoneCalls.root, call);
    }

    search(client?: string, fromDate?: string, taskId?: string): Observable<PhoneCall[]> {
        return this.http.request().paramsFrom({
            client: client || undefined,
            fromDate,
            taskId
        }).get(ENDPOINTS.phoneCalls.root);
    }

    read(id: string): Observable<PhoneCall> {
        return this.http.request().get(ENDPOINTS.phoneCalls.byId(id));
    }
}
