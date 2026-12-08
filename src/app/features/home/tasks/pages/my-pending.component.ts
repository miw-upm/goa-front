import {Component, inject} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {WorkTaskCreationDialogComponent} from '../../work-tasks/dialogs/work-task-creation-dialog.component';
import {AuthService} from '@core/auth/auth.service';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {FormsModule} from '@angular/forms';
import {MatButtonToggleGroup, MatButtonToggle} from '@angular/material/button-toggle';
import {map, Observable, tap} from 'rxjs';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {TitleComponent} from '@shared/ui/title/title.component';
import {TaskService} from '../task.service';
import {TaskStatus, priorityLabels, TaskOrigin, TaskRow} from '../task.model';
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
    readonly canEdit = inject(AuthService).untilManager();
    readonly title = this.team ? 'Pendientes' : 'Mis pendientes';
    employees: CallUser[] = [];
    employeeId = '';
    status: TaskStatus = 'PENDING';
    tasks: Observable<TaskRow[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'priorityLabel', label: 'Prioridad'},
        {key: 'daysUntilReview', label: 'Días para revisión', fields: ['task.daysUntilReview']},
        {key: 'reviewDate', label: 'Fecha de revisión', fields: ['task.reviewDate'], format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'contactName', label: 'Contacto', fieldsTitle: ['contactName'], fields: ['phoneNumber']},
        {key: 'origin', label: 'Origen', fields: ['origin.title']},
        {key: 'task', label: 'Tarea', fields: ['task.description']},
        {key: 'completed', label: 'Estado', booleanConfig: {trueLabel: 'Completado', falseLabel: 'Pendiente'}},
        {key: 'dueDate', label: 'Fecha límite', fields: ['task.dueDate'], format: 'date', dateFormat: 'dd/MM/yyyy'}
    ];

    constructor() {
        if (this.team) {
            this.columns.unshift({key: 'assignee', label: 'Empleado', fields: ['task.assignee.firstName', 'task.assignee.familyName']});
        }
        this.refresh();
    }

    refresh(): void {
        const rows = this.team ? this.teamTasks() : this.service.myTasks(this.status);
        this.tasks = rows.pipe(map(calls => calls.map(call => ({
            ...call, priorityLabel: priorityLabels[call.task.priority], completed: !!call.task.resolvedAt
        }))));
    }

    private teamTasks(): Observable<TaskRow[]> {
        return this.service.team(this.status, this.employeeId || undefined).pipe(tap(rows => {
            if (!this.employeeId) {
                const assignees = rows.map(row => row.task.assignee);
                this.employees = [...new Map(assignees.map(employee => [employee.id, employee])).values()]
                    .sort((a, b) => a.firstName.localeCompare(b.firstName, 'es'));
            }
        }));
    }

    resolve(origin: TaskOrigin): void {
        this.service.resolve(origin).subscribe(() => this.refresh());
    }

    edit(row: TaskRow): void {
        this.dialog.open(WorkTaskCreationDialogComponent, {data: row, width: '680px', maxWidth: '96vw', disableClose: true})
            .afterClosed().subscribe(saved => { if (saved) this.refresh(); });
    }

    read(row: TaskRow): void {
        this.detail = this.service.readOrigin(row.origin);
    }
}
