import {inject, Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {FollowUpStatus} from '../tasks/task.model';
import {WorkTask, WorkTaskCreation, WorkTaskEntry} from './work-task.model';

@Injectable({providedIn: 'root'})
export class WorkTaskService {
    private readonly http = inject(HttpService);

    create(input: WorkTaskCreation): Observable<WorkTask> {
        return this.http.request().success('Tarea creada').post(ENDPOINTS.workTasks.root, input);
    }

    find(status: FollowUpStatus, client?: string): Observable<WorkTaskEntry[]> {
        return this.http.request().paramsFrom({status, client: client || undefined}).get(ENDPOINTS.workTasks.root);
    }

    read(id: string): Observable<WorkTask> {
        return this.http.request().get(ENDPOINTS.workTasks.byId(id));
    }
}
