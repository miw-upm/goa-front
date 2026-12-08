import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {map, Observable, of} from 'rxjs';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {TitleComponent} from '@shared/ui/title/title.component';
import {FilterInputComponent} from '@shared/ui/inputs/filters/filter-input.component';
import {TaskService} from '../../tasks/task.service';
import {TaskStatus, priorityLabels, TaskRow} from '../../tasks/task.model';
import {workTaskDetail} from '../work-task-detail';
import {WorkTaskCreationDialogComponent} from '../dialogs/work-task-creation-dialog.component';
import {AuthService} from '@core/auth/auth.service';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent, FilterInputComponent, FormsModule, MatButtonToggleModule],
    templateUrl: './work-tasks.component.html'
})
export class WorkTasksComponent {
    private readonly tasks = inject(TaskService);
    private readonly auth = inject(AuthService);
    private readonly snack = inject(MatSnackBar);
    private readonly dialog = inject(MatDialog);
    readonly canEdit = this.auth.untilManager();
    status: TaskStatus = 'PENDING';
    client = '';
    requests: Observable<TaskRow[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'type', label: 'Tipo', fields: ['task.type']},
        {key: 'priorityLabel', label: 'Prioridad'},
        {key: 'daysUntilReview', label: 'Días para revisión', fields: ['task.daysUntilReview']},
        {key: 'customer', label: 'Cliente', fields: ['contactName']},
        {key: 'task', label: 'Tarea pendiente', fields: ['task.description']},
        {key: 'reviewDate', label: 'Fecha de revisión', fields: ['task.reviewDate'], format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'completed', label: 'Estado', booleanConfig: {trueLabel: 'Completada', falseLabel: 'Pendiente'}}
    ];

    constructor() {
        this.refresh();
    }

    refresh(): void {
        this.requests = this.tasks.find(this.status, this.client?.trim()).pipe(map(rows => rows.map(row => ({...row, completed: !!row.task.resolvedAt, priorityLabel: priorityLabels[row.task.priority]}))));
    }

    openForm(row?: TaskRow): void {
        this.dialog.open(WorkTaskCreationDialogComponent, {data: row, width: '680px', maxWidth: '96vw', disableClose: true})
            .afterClosed().subscribe(saved => { if (saved) this.refresh(); });
    }

    read(row: TaskRow): void {
        this.detail = of(workTaskDetail(row.task));
    }

    complete(row: TaskRow): void {
        if (row.task.assignee.mobile !== this.auth.mobile) {
            this.snack.open('Solo el responsable puede completar la tarea.', 'Cerrar');
            return;
        }
        this.tasks.resolve(row.origin).subscribe(() => this.refresh());
    }
}
