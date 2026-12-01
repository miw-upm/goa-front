import {Injectable} from "@angular/core";
import {environment} from "@env";
import {AccessLink} from "@features/shared/models/access-link.model";

@Injectable({providedIn: 'root'})
export class SharedAccessLinkService {
    buildAccessUrl(accessLink: AccessLink): string {
        return `${environment.FRONT_END}/customer/${accessLink.scope}/${accessLink.urlId}/${accessLink.token}`;
    }

}
