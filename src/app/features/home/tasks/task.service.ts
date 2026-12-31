import {inject, Injectable} from '@angular/core';
import {map, Observable, switchMap, throwError} from 'rxjs';
import {ENDPOINTS} from '@core/api/endpoints';
import {AuthService} from '@core/auth/auth.service';
import {HttpService} from '@shared/ui/api/http.service';
import {taskDetail} from './task-detail';
import {PhoneCallService} from '../phone-calls/phone-call.service';
import {phoneCallDetail} from '../phone-calls/phone-call-detail';
import {Task, TaskCreation, TaskStatus} from './task.model';

@Injectable({providedIn: 'root'})
export class TaskService {
    private readonly auth = inject(AuthService);
    private readonly http = inject(HttpService);
    private readonly calls = inject(PhoneCallService);

    findTypes(): Observable<string[]> {
        return this.http.request().get(ENDPOINTS.tasks.types);
    }

    create(input: TaskCreation): Observable<Task> {
        return this.http.request().success('Tarea creada').post(ENDPOINTS.tasks.create, input);
    }

    read(id: string): Observable<Task> {
        return this.http.request().get(ENDPOINTS.tasks.byId(id));
    }

    myTasks(status: TaskStatus): Observable<Task[]> {
        return this.http.request().param('status', status).get(ENDPOINTS.tasks.root);
    }

    team(status: TaskStatus, employeeId?: string, client?: string): Observable<Task[]> {
        return this.http.request().paramsFrom({status, employeeId, client}).get(ENDPOINTS.tasks.team);
    }

    detail(task: Task): Observable<object> {
        return this.calls.search(undefined, undefined, task.id).pipe(
            map(calls => {
                const linkedCall = calls.find(call => call.task?.id === task.id);
                if (linkedCall) return phoneCallDetail(linkedCall);
                const detail = taskDetail(task);
                return task.type === 'Llamada telefónica'
                    ? {...detail, Llamada: 'No hay una llamada vinculada disponible.'}
                    : detail;
            })
        );
    }

    resolve(id: string): Observable<void> {
        return this.http.request().success('Seguimiento completado').put(ENDPOINTS.tasks.complete(id));
    }

    update(id: string, fields: TaskCreation, resolvedAt?: string): Observable<void> {
        const url = this.auth.untilManager() ? ENDPOINTS.tasks.updateTeam(id) : ENDPOINTS.tasks.update(id);
        return this.http.request().success('Tarea actualizada')
            .put(url, {fields, resolvedAt});
    }

    assignFolder(task: Task, folder: string): Observable<void> {
        return this.read(task.id).pipe(switchMap(current => {
            if (current.folder || current.customer?.id !== task.customer?.id || current.engagement?.id !== task.engagement?.id) {
                return throwError(() => new Error('La tarea ha cambiado.'));
            }
            const {type, description, priority, reviewDate, dueDate} = current;
            return this.update(current.id, {
                type, description, priority, reviewDate, dueDate, folder,
                customerId: current.customer.id, engagementId: current.engagement?.id,
                assigneeMobile: current.assignee.mobile
            }, current.resolvedAt);
        }));
    }

    reassign(id: string, mobile: string): Observable<void> {
        return this.http.request().param('assigneeMobile', mobile).success('Responsable actualizado')
            .put(ENDPOINTS.tasks.assignee(id));
    }
}
