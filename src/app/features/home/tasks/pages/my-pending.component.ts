import {Component, inject} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {TaskAssigneeDialogComponent} from '../dialogs/task-assignee-dialog.component';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {FormsModule} from '@angular/forms';
import {MatButtonToggleGroup, MatButtonToggle} from '@angular/material/button-toggle';
import {map, Observable, tap} from 'rxjs';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {TitleComponent} from '@shared/ui/title/title.component';
import {TaskService} from '../task.service';
import {FollowUpStatus, priorityLabels, TaskOrigin, TaskRow} from '../task.model';
import {CallUser} from '../../phone-calls/phone-call.model';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent, FormsModule, MatButtonToggleGroup, MatButtonToggle, MatFormFieldModule, MatSelectModule],
    templateUrl: './my-pending.component.html'
})
export class MyPendingComponent {
    private readonly service = inject(TaskService);
    private readonly dialog = inject(MatDialog);
    readonly team = inject(ActivatedRoute, {optional: true})?.snapshot.data['team'] === true;
    readonly title = this.team ? 'Pendientes' : 'Mis pendientes';
    employees: CallUser[] = [];
    employeeId = '';
    status: FollowUpStatus = 'PENDING';
    tasks: Observable<TaskRow[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'priorityLabel', label: 'Prioridad'},
        {key: 'daysUntilReview', label: 'Días para revisión', fields: ['followUp.daysUntilReview']},
        {key: 'followUpDate', label: 'Fecha de revisión', fields: ['followUp.followUpDate'], format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'contactName', label: 'Contacto', fieldsTitle: ['contactName'], fields: ['phoneNumber']},
        {key: 'origin', label: 'Origen', fields: ['origin.title']},
        {key: 'task', label: 'Tarea', fields: ['followUp.task']},
        {key: 'completed', label: 'Estado', booleanConfig: {trueLabel: 'Completado', falseLabel: 'Pendiente'}},
        {key: 'dueDate', label: 'Fecha límite', fields: ['followUp.dueDate'], format: 'date', dateFormat: 'dd/MM/yyyy'}
    ];

    constructor() {
        if (this.team) {
            this.columns.unshift({key: 'assignee', label: 'Empleado', fields: ['followUp.assignee.firstName', 'followUp.assignee.familyName']});
        }
        this.refresh();
    }

    refresh(): void {
        const rows = this.team ? this.teamTasks() : this.service.followUps(this.status);
        this.tasks = rows.pipe(map(calls => calls.map(call => ({
            ...call, priorityLabel: priorityLabels[call.followUp.priority], completed: !!call.followUp.resolvedAt
        }))));
    }

    private teamTasks(): Observable<TaskRow[]> {
        return this.service.team(this.status, this.employeeId || undefined).pipe(tap(rows => {
            if (!this.employeeId) {
                const assignees = rows.map(row => row.followUp.assignee);
                this.employees = [...new Map(assignees.map(employee => [employee.id, employee])).values()]
                    .sort((a, b) => a.firstName.localeCompare(b.firstName, 'es'));
            }
        }));
    }

    resolve(origin: TaskOrigin): void {
        this.service.resolve(origin).subscribe(() => this.refresh());
    }

    reassign(row: TaskRow): void {
        this.dialog.open(TaskAssigneeDialogComponent, {data: row, disableClose: true})
            .afterClosed().subscribe(saved => { if (saved) this.refresh(); });
    }

    read(row: TaskRow): void {
        this.detail = this.service.readOrigin(row.origin);
    }
}
