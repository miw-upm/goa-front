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
import {FollowUpStatus} from '../../tasks/task.model';
import {DocumentRequest} from '../document-request.model';
import {DocumentRequestService} from '../document-request.service';
import {documentRequestDetail} from '../document-request-detail';
import {DocumentRequestCreationDialogComponent} from '../dialogs/document-request-creation-dialog.component';
import {AuthService} from '@core/auth/auth.service';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent, FilterInputComponent, FormsModule, MatButtonToggleModule],
    templateUrl: './document-requests.component.html'
})
export class DocumentRequestsComponent {
    private readonly service = inject(DocumentRequestService);
    private readonly tasks = inject(TaskService);
    private readonly auth = inject(AuthService);
    private readonly snack = inject(MatSnackBar);
    private readonly dialog = inject(MatDialog);
    status: FollowUpStatus = 'PENDING';
    client = '';
    requests: Observable<DocumentRequest[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'documentName', label: 'Documento'},
        {key: 'customer', label: 'Cliente', fields: ['customer.firstName', 'customer.familyName']},
        {key: 'requestedFrom', label: 'Solicitado a'},
        {key: 'followUpDate', label: 'Fecha de seguimiento', fields: ['followUp.followUpDate'], format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'received', label: 'Estado', booleanConfig: {trueLabel: 'Recibido', falseLabel: 'Pendiente'}}
    ];

    constructor() {
        this.refresh();
    }

    refresh(): void {
        this.requests = this.service.find(this.status, this.client?.trim()).pipe(map(rows => rows.map(row => ({...row, received: !!row.receivedAt}))));
    }

    create(): void {
        this.dialog.open(DocumentRequestCreationDialogComponent, {width: '680px', maxWidth: '96vw', disableClose: true})
            .afterClosed().subscribe(saved => { if (saved) this.refresh(); });
    }

    read(row: DocumentRequest): void {
        this.detail = of(documentRequestDetail(row));
    }

    receive(row: DocumentRequest): void {
        if (row.followUp.assignee.mobile !== this.auth.mobile) {
            this.snack.open('Solo el responsable puede marcar la recepción.', 'Cerrar');
            return;
        }
        this.tasks.resolve({type: 'DOCUMENT_REQUEST', id: row.id}).subscribe(() => this.refresh());
    }
}
