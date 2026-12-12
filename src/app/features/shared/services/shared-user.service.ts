import {Injectable} from '@angular/core';
import {Observable} from "rxjs";
import {map} from "rxjs/operators";

import {HttpService} from '@shared/ui/api/http.service';
import {ENDPOINTS} from "@core/api/endpoints";
import {Role} from '@core/auth/models/role.model';
import {User} from "../models/user.model";

@Injectable({providedIn: 'root'})
export class SharedUserService {
    constructor(private readonly httpService: HttpService) {
    }

    read(idOrMobile: string): Observable<User> {
        return this.httpService.request()
            .get(ENDPOINTS.users.byIdOrMobile(idOrMobile));
    }

    searchCustomers(customer: string): Observable<User[]> {
        return this.httpService.request()
            .param('customer', customer ?? '')
            .param('role', Role.CUSTOMER)
            .param('active', 'true')
            .get(ENDPOINTS.users.root);
    }

    findEmployees(): Observable<User[]> {
        return this.httpService.request()
            .get(ENDPOINTS.users.employees);
    }

    findProvinces(): Observable<string[]> {
        return this.httpService.request()
            .get(ENDPOINTS.users.provinces())
            .pipe(
                map((response: { provinces: string[] }) => response.provinces)
            );
    }
}
