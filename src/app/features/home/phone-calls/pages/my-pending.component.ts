import {Component, inject} from '@angular/core';
import {formatDate} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatButtonToggleGroup, MatButtonToggle} from '@angular/material/button-toggle';
import {map, Observable, of} from 'rxjs';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {TitleComponent} from '@shared/ui/title/title.component';
import {PhoneCallService} from '../phone-call.service';
import {FollowUpStatus, PhoneCall} from '../phone-call.model';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent, FormsModule, MatButtonToggleGroup, MatButtonToggle],
    templateUrl: './my-pending.component.html'
})
export class MyPendingComponent {
    private readonly service = inject(PhoneCallService);
    status: FollowUpStatus = 'PENDING';
    calls: Observable<PhoneCall[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'followUpDate', label: 'Fecha de seguimiento', fields: ['followUp.followUpDate'], format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'contactName', label: 'Contacto', fieldsTitle: ['contactName'], fields: ['phoneNumber']},
        {key: 'task', label: 'Tarea', fields: ['followUp.task']},
        {key: 'statusLabel', label: 'Estado'},
        {key: 'dueDate', label: 'Fecha límite', fields: ['followUp.dueDate'], format: 'date', dateFormat: 'dd/MM/yyyy'}
    ];

    constructor() {
        this.refresh();
    }

    refresh(): void {
        this.calls = this.service.followUps(this.status).pipe(map(calls => calls.map(call => ({
            ...call, statusLabel: call.followUp.resolvedAt ? 'Completado' : 'Pendiente'
        }))));
    }

    resolve(id: string): void {
        this.service.resolve(id).subscribe(() => this.refresh());
    }

    read(call: PhoneCall): void {
        const followUp = call.followUp;
        this.detail = of({
            Contacto: call.contactName,
            Móvil: call.phoneNumber,
            Resumen: call.summary,
            Tarea: followUp.task,
            Estado: followUp.resolvedAt ? 'Completado' : 'Pendiente',
            'Fecha de seguimiento': followUp.followUpDate && formatDate(followUp.followUpDate, 'dd/MM/yyyy', 'en-US'),
            'Fecha límite': followUp.dueDate && formatDate(followUp.dueDate, 'dd/MM/yyyy', 'en-US')
        });
    }
}
