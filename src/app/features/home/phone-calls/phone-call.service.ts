import {Injectable} from '@angular/core';
import {Observable, Subject, tap} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {CallEngagement, CallUser, PhoneCall, PhoneCallCreation} from './phone-call.model';

@Injectable({providedIn: 'root'})
export class PhoneCallService {
    private readonly callRegistered = new Subject<void>();
    readonly callRegistered$ = this.callRegistered.asObservable();

    constructor(private readonly http: HttpService) {}

    customers(mobile: string): Observable<CallUser[]> {
        return this.http.request().param('mobile', mobile).get(ENDPOINTS.phoneCalls.customers);
    }

    engagements(customerId: string): Observable<CallEngagement[]> {
        return this.http.request().get(ENDPOINTS.phoneCalls.engagements(customerId));
    }

    create(call: PhoneCallCreation): Observable<PhoneCall> {
        return this.http.request().success('Llamada registrada').post<PhoneCall>(ENDPOINTS.phoneCalls.root, call)
            .pipe(tap(() => this.callRegistered.next()));
    }

    recent(): Observable<PhoneCall[]> {
        return this.http.request().get(ENDPOINTS.phoneCalls.root);
    }
}
