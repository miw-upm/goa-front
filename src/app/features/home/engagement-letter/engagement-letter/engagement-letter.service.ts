import {Injectable} from '@angular/core';
import {filter, map, Observable, switchMap} from 'rxjs';


import {EngagementLetter} from './models/engagement-letter.model';
import {documentFormat} from '../../customer-documents/document-format';
import {EngagementLetterFindCriteria} from './models/engagement-letter-find-criteria.model';

import {SelectLetterLinkDialogComponent} from "./dialogs/select-letter-link-dialog.component";
import {MatDialog} from "@angular/material/dialog";
import {HttpService} from "@shared/ui/api/http.service";
import {SharedAccessLinkService} from "@features/shared/services/shared-access-link.service";
import {ENDPOINTS} from "@core/api/endpoints";
import {User} from "@features/shared/models/user.model";
import {AccessLink} from "@features/shared/models/access-link.model";

@Injectable()
export class EngagementLetterService {
    constructor(private readonly httpService: HttpService,
                private readonly sharedAccessLinkService: SharedAccessLinkService,
                private readonly dialog: MatDialog) {
    }

    create(engagement: EngagementLetter): Observable<EngagementLetter | string | null> {
        return this.httpService.request()
            .post(ENDPOINTS.engagementLetters.root, engagement);
    }

    update(id: string, engagement: EngagementLetter): Observable<void> {
        return this.httpService.request()
            .success()
            .put(ENDPOINTS.engagementLetters.byId(id), engagement);
    }

    delete(id: string): Observable<void> {
        return this.httpService.request()
            .success()
            .delete(ENDPOINTS.engagementLetters.byId(id));
    }

    search(criteria: EngagementLetterFindCriteria): Observable<EngagementLetter[]> {
        return this.httpService.request()
            .paramsFrom(criteria)
            .get(ENDPOINTS.engagementLetters.root);
    }

    openContent(letter: EngagementLetter): Observable<void> {
        const filename = letter.fileReference.split('/').pop();
        return this.httpService.request().openFile(ENDPOINTS.engagementLetters.content(letter.id), filename,
            documentFormat(filename)?.previewType);
    }

    uploadOriginal(id: string, file: File): Observable<void> {
        const form = new FormData();
        form.set('file', file);
        return this.httpService.request().success('Documento original archivado')
            .post<void>(ENDPOINTS.engagementLetters.content(id), form);
    }

    print(id: string): Observable<void> {
        return this.httpService
            .request()
            .openPdf(ENDPOINTS.engagementLetters.view(id));
    }

    createAccessLink(engagement: EngagementLetter): Observable<string> {
        if (engagement.budgetOnly) {
            return this.requestAccessLink(engagement.id);
        }
        return this.pendingSigners(engagement).pipe(
            switchMap(users => this.askSignerSelection(users)),
            filter((user): user is User => !!user),
            switchMap(user => this.requestAccessLink(engagement.id, user.id))
        );
    }

    pendingSigners(engagement: EngagementLetter): Observable<User[]> {
        return this.httpService.request()
            .warning()
            .get<User[]>(ENDPOINTS.engagementLetters.pendingSigners(engagement.id));
    }

    private requestAccessLink(id: string, signerId?: string): Observable<string> {
        return this.httpService.request()
            .warning()
            .post<AccessLink>(ENDPOINTS.engagementLetters.accessLinks(id), {signerId})
            .pipe(map(link => this.sharedAccessLinkService.buildAccessUrl(link)));
    }

    private askSignerSelection(users: User[]): Observable<User | undefined> {
        return this.dialog.open(SelectLetterLinkDialogComponent, {
            data: {users}
        }).afterClosed();
    }
}
