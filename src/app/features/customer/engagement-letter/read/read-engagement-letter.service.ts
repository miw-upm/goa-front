import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {map, Observable} from 'rxjs';

import {ENDPOINTS} from '@core/api/endpoints';
import {HttpRequestBuilder} from '@core/http/http-request-builder';
import {EngagementBudgetView} from './engagement-budget-view.model';

@Injectable({providedIn: 'root'})
export class ReadEngagementLetterService {
    private static readonly SCOPE = 'read-engagement-letter';

    constructor(private readonly http: HttpClient) {
    }

    readBudget(urlId: string, token: string): Observable<EngagementBudgetView> {
        return new HttpRequestBuilder(this.http).get<EngagementBudgetView>(
            ENDPOINTS.engagementLetters.readDocument(ReadEngagementLetterService.SCOPE, urlId, token)
        );
    }

    downloadDocument(urlId: string, token: string): Observable<void> {
        const endpoint = ENDPOINTS.engagementLetters.readDocument(ReadEngagementLetterService.SCOPE, urlId, token);
        return new HttpRequestBuilder(this.http).getBlob(endpoint, 'application/pdf').pipe(
            map(pdf => {
                if (!pdf.size || pdf.type !== 'application/pdf') {
                    throw new Error('La respuesta no contiene un PDF.');
                }
                const url = URL.createObjectURL(pdf);
                const link = document.createElement('a');
                link.href = url;
                link.download = 'presupuesto.pdf';
                link.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            })
        );
    }
}
