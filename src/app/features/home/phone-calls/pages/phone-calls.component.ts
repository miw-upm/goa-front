import {Component} from '@angular/core';
import {formatDate} from '@angular/common';
import {MatDialog} from '@angular/material/dialog';
import {Observable, of} from 'rxjs';
import {FilterDateComponent} from '@shared/ui/inputs/filters/filter-date.component';
import {FilterInputComponent} from '@shared/ui/inputs/filters/filter-input.component';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {TitleComponent} from '@shared/ui/title/title.component';
import {PhoneCallService} from '../phone-call.service';
import {CALL_DIRECTIONS, CALL_REASONS, PhoneCall} from '../phone-call.model';
import {PhoneCallCreationDialogComponent} from '../dialogs/phone-call-creation-dialog.component';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent, FilterInputComponent, FilterDateComponent],
    templateUrl: './phone-calls.component.html'
})
export class PhoneCallsComponent {
    client = '';
    fromDate: Date | string | undefined;
    calls: Observable<PhoneCall[]> = of([]);
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'occurredAt', label: 'Fecha', fields: ['occurredAt'], format: 'date', dateFormat: 'dd/MM/yyyy HH:mm'},
        {key: 'durationMinutes', label: 'Duración (min)'},
        {key: 'contactName', label: 'Contacto'},
        {key: 'phoneNumber', label: 'Móvil'},
        {key: 'summary', label: 'Resumen'}
    ];

    constructor(private readonly service: PhoneCallService, private readonly dialog: MatDialog) {
        const from = new Date();
        from.setDate(from.getDate() - 6);
        this.fromDate = from;
    }

    search(): void {
        this.calls = this.service.search(this.client?.trim(), this.fromDate
            ? formatDate(this.fromDate, 'yyyy-MM-dd', 'en-US') : undefined);
    }

    create(): void {
        PhoneCallCreationDialogComponent.open(this.dialog);
    }

    read(call: PhoneCall): void {
        this.detail = of({
            Contacto: call.contactName,
            Móvil: call.phoneNumber,
            Inicio: formatDate(call.occurredAt, 'dd/MM/yyyy HH:mm', 'en-US'),
            Fin: call.endedAt ? formatDate(call.endedAt, 'dd/MM/yyyy HH:mm', 'en-US') : 'Sin registrar',
            Dirección: CALL_DIRECTIONS[call.direction],
            Motivo: CALL_REASONS[call.reason],
            Resumen: call.summary,
            Resultado: call.outcome,
            ...(call.followUp && {
                Tarea: call.followUp.task,
                'Estado del seguimiento': call.followUp.resolvedAt ? 'Resuelto' : 'Pendiente',
                'Fecha de resolución': call.followUp.resolvedAt && formatDate(call.followUp.resolvedAt, 'dd/MM/yyyy HH:mm', 'en-US'),
                Responsable: [call.followUp.assignee.firstName, call.followUp.assignee.familyName].filter(Boolean).join(' '),
                'Fecha de seguimiento': call.followUp.followUpDate && formatDate(call.followUp.followUpDate, 'dd/MM/yyyy', 'en-US'),
                'Fecha límite': call.followUp.dueDate && formatDate(call.followUp.dueDate, 'dd/MM/yyyy', 'en-US')
            }),
            'Atendida por': [call.handledBy.firstName, call.handledBy.familyName].filter(Boolean).join(' '),
            'Hoja de encargo': call.engagement?.id,
            Procedimientos: call.engagement?.procedureTitles.join(', ')
        });
    }
}
