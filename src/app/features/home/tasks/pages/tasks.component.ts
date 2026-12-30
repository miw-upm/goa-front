import {Component, inject} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {CustomerDocument} from '../../customer-documents/customer-document.model';
import {CustomerDocumentCreationUpdatingDialogComponent} from '../../customer-documents/dialogs/customer-document-creation-updating-dialog.component';
import {TaskCreationDialogComponent} from '../dialogs/task-creation-dialog.component';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {FormsModule} from '@angular/forms';
import {MatButtonToggle, MatButtonToggleGroup} from '@angular/material/button-toggle';
import {map, Observable, tap} from 'rxjs';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {FilterInputComponent} from '@shared/ui/inputs/filters/filter-input.component';
import {TitleComponent} from '@shared/ui/title/title.component';
import {TaskService} from '../task.service';
import {priorityLabels, suggestedFolder, Task, TaskStatus} from '../task.model';
import {CustomerDocumentsComponent} from '../../customer-documents/pages/customer-documents.component';
import {CallUser} from '../../phone-calls/phone-call.model';

@Component({
    standalone: true,
    imports: [FilterInputComponent, TitleComponent, CrudComponent, FormsModule, MatButtonToggleGroup, MatButtonToggle, MatFormFieldModule, MatSelectModule],
    templateUrl: './tasks.component.html'
})
export class TasksComponent {
    readonly team = inject(ActivatedRoute, {optional: true})?.snapshot.data['team'] === true;
    readonly title = this.team ? 'Tareas' : 'Mis tareas';
    employees: CallUser[] = [];
    employeeId = '';
    client = '';
    status: TaskStatus = 'PENDING';
    tasks: Observable<Task[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'priorityLabel', label: 'Prioridad'},
        {key: 'daysUntilReview', label: 'Días para revisión', fields: ['daysUntilReview']},
        {
            key: 'reviewDate',
            label: 'Fecha de revisión',
            fields: ['reviewDate'],
            format: 'date',
            dateFormat: 'dd/MM/yyyy'
        },
        {
            key: 'contactName',
            label: 'Contacto',
            fieldsTitle: ['customer.firstName', 'customer.familyName'],
            fields: ['customer.mobile']
        },
        {key: 'type', label: 'Tipo'},
        {key: 'task', label: 'Tarea', fields: ['description']},
        {key: 'completed', label: 'Estado', booleanConfig: {trueLabel: 'Completado', falseLabel: 'Pendiente'}},
        {key: 'dueDate', label: 'Fecha límite', fields: ['dueDate'], format: 'date', dateFormat: 'dd/MM/yyyy'}
    ];
    private readonly service = inject(TaskService);
    private readonly dialog = inject(MatDialog);
    private readonly snackBar = inject(MatSnackBar);

    constructor() {
        if (this.team) {
            this.columns.unshift({
                key: 'assignee',
                label: 'Empleado',
                fields: ['assignee.firstName', 'assignee.familyName']
            });
        }
        this.refresh();
    }

    refresh(): void {
        const rows = this.team ? this.teamTasks() : this.service.myTasks(this.status);
        this.tasks = rows.pipe(map(calls => calls.map(call => ({
            ...call, priorityLabel: priorityLabels[call.priority], completed: !!call.resolvedAt
        }))));
    }

    resolve(id: string): void {
        this.service.resolve(id).subscribe(() => this.refresh());
    }

    openForm(row?: Task): void {
        this.dialog.open(TaskCreationDialogComponent, {data: row, width: '680px', maxWidth: '96vw', disableClose: true})
            .afterClosed().subscribe(saved => {
            if (saved) this.refresh();
        });
    }

    readonly fileAction = (task: Task) => {
        if (!task.customer?.id) return undefined;
        return task.folder
            ? {icon: 'folder', label: 'Ver documentos de ' + task.folder}
            : {icon: 'upload_file', label: 'Subir primer documento'};
    };

    openDocuments(task: Task): void {
        const {customer, engagement, folder} = task;
        if (!customer?.id) return;
        if (folder) {
            this.dialog.open(CustomerDocumentsComponent, {
                data: {customer, engagement, folder}, width: '1000px', maxWidth: '96vw'
            });
            return;
        }
        this.dialog.open(CustomerDocumentCreationUpdatingDialogComponent, {
            data: {customer, engagement, folder: suggestedFolder(task.type), requireFolder: true},
            width: '650px', disableClose: true
        }).afterClosed().subscribe((saved?: CustomerDocument) => {
            if (!saved?.folder) return;
            this.service.assignFolder(task, saved.folder).subscribe({
                next: () => this.refresh(),
                error: () => {
                    this.refresh();
                    this.snackBar.open('Documento guardado. Revisa la carpeta de la tarea en Editar: ' + saved.folder, 'Cerrar');
                }
            });
        });
    }

    read(row: Task): void {
        this.detail = this.service.detail(row);
    }

    private teamTasks(): Observable<Task[]> {
        return this.service.team(this.status, this.employeeId || undefined, this.client?.trim() || undefined).pipe(tap(rows => {
            if (!this.employeeId) {
                const assignees = rows.map(row => row.assignee);
                this.employees = [...new Map(assignees.map(employee => [employee.id, employee])).values()]
                    .sort((a, b) => a.firstName.localeCompare(b.firstName, 'es'));
            }
        }));
    }
}
