import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';

export class HttpRequestBuilder {
    private params: HttpParams = new HttpParams();

    constructor(private readonly http: HttpClient) {
    }

    param(key: string, value: string): this {
        if (value != null) {
            this.params = this.params.append(key, value);
        }
        return this;
    }

    paramsFrom(dto: object): this {
        Object.entries(dto).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
                this.param(key, String(value));
            }
        });
        return this;
    }

    post<T>(endpoint: string, body?: object): Observable<T> {
        return this.http.post<T>(endpoint, body, this.jsonOptions());
    }

    get<T>(endpoint: string): Observable<T> {
        return this.http.get<T>(endpoint, this.jsonOptions());
    }

    put<T>(endpoint: string, body?: object): Observable<T> {
        return this.http.put<T>(endpoint, body, this.jsonOptions());
    }

    patch<T>(endpoint: string, body?: object): Observable<T> {
        return this.http.patch<T>(endpoint, body, this.jsonOptions());
    }

    delete(endpoint: string): Observable<void> {
        return this.deleteWithResponse<void>(endpoint)
            .pipe(map(() => void 0));
    }

    deleteWithResponse<T>(endpoint: string): Observable<T> {
        return this.http.delete<T>(endpoint, this.jsonOptions());
    }

    getBlob(endpoint: string, accept = 'application/pdf, application/json'): Observable<Blob> {
        return this.http.get(endpoint, this.blobOptions(accept));
    }

    private jsonOptions() {
        const headers = new HttpHeaders().set('Accept', 'application/json');
        const options = {
            headers,
            params: this.params,
            responseType: 'json' as const,
        };
        this.params = new HttpParams();
        return options;
    }

    private blobOptions(accept: string) {
        const headers = new HttpHeaders().set('Accept', accept);
        const options = {
            headers,
            params: this.params,
            responseType: 'blob' as const,
        };
        this.params = new HttpParams();
        return options;
    }
}
