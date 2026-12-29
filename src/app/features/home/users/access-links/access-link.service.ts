import {Injectable} from "@angular/core";
import {Observable, Subject, tap} from "rxjs";
import {ENDPOINTS} from "@core/api/endpoints";
import {HttpService} from "@shared/ui/api/http.service";
import {SharedAccessLinkService} from "@features/shared/services/shared-access-link.service";
import {AccessLink} from "@features/shared/models/access-link.model";
import {AccessLinkFindCriteria} from "./access-link-find-criteria.model";


@Injectable({providedIn: 'root'})
export class AccessLinkService {
    private readonly expiredDeleted = new Subject<void>();
    readonly expiredDeleted$ = this.expiredDeleted.asObservable();

    constructor(private readonly httpService: HttpService, private readonly sharedAccessLinkService: SharedAccessLinkService) {
    }

    buildAccessUrl(accessLink: AccessLink) {
        return this.sharedAccessLinkService.buildAccessUrl(accessLink);
    }

    search(criteria: AccessLinkFindCriteria): Observable<AccessLink[]> {
        return this.httpService.request()
            .paramsFrom(criteria)
            .get<AccessLink[]>(ENDPOINTS.accessLink.root);
    }

    deleteExpired(): Observable<number> {
        return this.httpService.request().deleteWithResponse<number>(ENDPOINTS.accessLink.expired)
            .pipe(tap(() => this.expiredDeleted.next()));
    }

    delete(id: string) {
        return this.httpService.request().delete(ENDPOINTS.accessLink.byId(id));
    }

    read(id) {
        return this.httpService.request().get(ENDPOINTS.accessLink.byId(id));
    }

}
