import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonToggleGroup, MatButtonToggle} from '@angular/material/button-toggle';
import {map, Observable} from 'rxjs';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {TitleComponent} from '@shared/ui/title/title.component';
import {TaskService} from '../task.service';
import {FollowUpStatus, TaskOrigin, TaskRow} from '../task.model';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent, FormsModule, MatButtonToggleGroup, MatButtonToggle],
    templateUrl: './my-pending.component.html'
})
export class MyPendingComponent {
    private readonly service = inject(TaskService);
    status: FollowUpStatus = 'PENDING';
    tasks: Observable<TaskRow[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'followUpDate', label: 'Fecha de seguimiento', fields: ['followUp.followUpDate'], format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'contactName', label: 'Contacto', fieldsTitle: ['contactName'], fields: ['phoneNumber']},
        {key: 'origin', label: 'Origen', fields: ['origin.title']},
        {key: 'task', label: 'Tarea', fields: ['followUp.task']},
        {key: 'completed', label: 'Estado', booleanConfig: {trueLabel: 'Completado', falseLabel: 'Pendiente'}},
        {key: 'dueDate', label: 'Fecha límite', fields: ['followUp.dueDate'], format: 'date', dateFormat: 'dd/MM/yyyy'}
    ];

    constructor() {
        this.refresh();
    }

    refresh(): void {
        this.tasks = this.service.followUps(this.status).pipe(map(calls => calls.map(call => ({
            ...call, completed: !!call.followUp.resolvedAt
        }))));
    }

    resolve(origin: TaskOrigin): void {
        this.service.resolve(origin).subscribe(() => this.refresh());
    }

    read(row: TaskRow): void {
        this.detail = this.service.readOrigin(row.origin);
    }
}
