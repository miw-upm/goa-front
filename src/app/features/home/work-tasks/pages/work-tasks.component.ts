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
import {FollowUpStatus, priorityLabels} from '../../tasks/task.model';
import {WorkTaskEntry} from '../work-task.model';
import {WorkTaskService} from '../work-task.service';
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
    private readonly service = inject(WorkTaskService);
    private readonly tasks = inject(TaskService);
    private readonly auth = inject(AuthService);
    private readonly snack = inject(MatSnackBar);
    private readonly dialog = inject(MatDialog);
    status: FollowUpStatus = 'PENDING';
    client = '';
    requests: Observable<WorkTaskEntry[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'type', label: 'Tipo'},
        {key: 'priorityLabel', label: 'Prioridad'},
        {key: 'daysUntilReview', label: 'Días para revisión', fields: ['followUp.daysUntilReview']},
        {key: 'customer', label: 'Cliente', fields: ['customer.firstName', 'customer.familyName']},
        {key: 'task', label: 'Tarea pendiente', fields: ['followUp.task']},
        {key: 'followUpDate', label: 'Fecha de revisión', fields: ['followUp.followUpDate'], format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'completed', label: 'Estado', booleanConfig: {trueLabel: 'Completada', falseLabel: 'Pendiente'}}
    ];

    constructor() {
        this.refresh();
    }

    refresh(): void {
        this.requests = this.service.find(this.status, this.client?.trim()).pipe(map(rows => rows.map(row => ({...row, completed: !!row.followUp.resolvedAt, priorityLabel: priorityLabels[row.followUp.priority]}))));
    }

    create(): void {
        this.dialog.open(WorkTaskCreationDialogComponent, {width: '680px', maxWidth: '96vw', disableClose: true})
            .afterClosed().subscribe(saved => { if (saved) this.refresh(); });
    }

    read(row: WorkTaskEntry): void {
        this.detail = of(workTaskDetail(row));
    }

    complete(row: WorkTaskEntry): void {
        if (row.followUp.assignee.mobile !== this.auth.mobile) {
            this.snack.open('Solo el responsable puede completar la tarea.', 'Cerrar');
            return;
        }
        this.tasks.resolve({type: row.originType, id: row.id}).subscribe(() => this.refresh());
    }
}
