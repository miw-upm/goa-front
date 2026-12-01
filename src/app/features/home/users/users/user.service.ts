import {Injectable} from '@angular/core';
import {map, Observable} from 'rxjs';

import {ENDPOINTS} from "@core/api/endpoints";
import {HttpService} from "@shared/ui/api/http.service";
import {SharedAccessLinkService} from "@features/shared/services/shared-access-link.service";
import {AccessLink} from "@features/shared/models/access-link.model";
import {User} from "@features/shared/models/user.model";

import {UserFindCriteria} from './user-find-criteria.model';

@Injectable({providedIn: 'root'})
export class UserService {
    constructor(private readonly httpService: HttpService,
                private readonly sharedAccessLinkService: SharedAccessLinkService) {
    }

    create(user: User): Observable<User> {
        return this.httpService.request()
            .post(ENDPOINTS.users.root, user);
    }

    read(id: string): Observable<User> {
        return this.httpService.request()
            .get(ENDPOINTS.users.byId(id));
    }

    readByMobile(mobile: string): Observable<User> {
        return this.httpService.request()
            .get(ENDPOINTS.users.byMobile(mobile));
    }

    update(id: string, user: User): Observable<User> {
        return this.httpService.request()
            .success()
            .put(ENDPOINTS.users.byId(id), user);
    }

    search(criteria: UserFindCriteria): Observable<User[]> {
        return this.httpService.request()
            .paramsFrom(criteria)
            .get(ENDPOINTS.users.root);
    }

    createAccessLink(user: User): Observable<string> {
        return this.httpService.request()
            .post<AccessLink>(ENDPOINTS.users.editProfileLink(user.id))
            .pipe(map(link => this.sharedAccessLinkService.buildAccessUrl(link)));
    }

    searchAllJson() {
        return this.httpService.request().openJson(ENDPOINTS.users.findAllJson());
    }
}
