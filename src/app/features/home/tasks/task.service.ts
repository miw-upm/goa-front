import {inject, Injectable} from '@angular/core';
import {map, Observable} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {HttpService} from '@shared/ui/api/http.service';
import {WorkTaskService} from '../work-tasks/work-task.service';
import {workTaskDetail} from '../work-tasks/work-task-detail';
import {PhoneCallService} from '../phone-calls/phone-call.service';
import {phoneCallDetail} from '../phone-calls/phone-call-detail';
import {FollowUpStatus, TaskOrigin, TaskRow} from './task.model';

@Injectable({providedIn: 'root'})
export class TaskService {
    private readonly http = inject(HttpService);
    private readonly calls = inject(PhoneCallService);
    private readonly workTasks = inject(WorkTaskService);

    followUps(status: FollowUpStatus): Observable<TaskRow[]> {
        return this.http.request().param('status', status).get(ENDPOINTS.tasks.root);
    }

    team(status: FollowUpStatus, employeeId?: string): Observable<TaskRow[]> {
        return this.http.request().paramsFrom({status, employeeId}).get(ENDPOINTS.tasks.team);
    }

    readOrigin(origin: TaskOrigin): Observable<object> {
        switch (origin.type) {
            case 'PHONE_CALL': return this.calls.read(origin.id).pipe(map(phoneCallDetail));
            case 'WORK_TASK': return this.workTasks.read(origin.id).pipe(map(workTaskDetail));
        }
    }

    resolve(origin: Pick<TaskOrigin, 'type' | 'id'>): Observable<void> {
        return this.http.request().success('Seguimiento completado').put(ENDPOINTS.tasks.complete(origin.type, origin.id));
    }

    reassign(origin: TaskOrigin, mobile: string): Observable<void> {
        return this.http.request().param('assigneeMobile', mobile).success('Responsable actualizado')
            .put(ENDPOINTS.tasks.assignee(origin.type, origin.id));
    }
}
