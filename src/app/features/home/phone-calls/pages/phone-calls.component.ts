import {Component, OnDestroy, OnInit} from '@angular/core';
import {formatDate} from '@angular/common';
import {MatDialog} from '@angular/material/dialog';
import {Observable, of, Subscription} from 'rxjs';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {TitleComponent} from '@shared/ui/title/title.component';
import {PhoneCallService} from '../phone-call.service';
import {CALL_DIRECTIONS, CALL_REASONS, PhoneCall} from '../phone-call.model';
import {PhoneCallCreationDialogComponent} from '../dialogs/phone-call-creation-dialog.component';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent],
    templateUrl: './phone-calls.component.html'
})
export class PhoneCallsComponent implements OnInit, OnDestroy {
    private registration?: Subscription;
    calls: Observable<PhoneCall[]>;
    detail: Observable<object>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'occurredAt', label: 'Fecha', fields: ['occurredAt'], format: 'date', dateFormat: 'dd/MM/yyyy HH:mm'},
        {key: 'contactName', label: 'Contacto'},
        {key: 'phoneNumber', label: 'Móvil'},
        {key: 'summary', label: 'Resumen'}
    ];

    constructor(private readonly service: PhoneCallService, private readonly dialog: MatDialog) {
        this.refresh();
    }

    refresh(): void {
        this.calls = this.service.recent();
    }

    ngOnInit(): void {
        this.registration = this.service.callRegistered$.subscribe(() => this.refresh());
    }

    ngOnDestroy(): void {
        this.registration?.unsubscribe();
    }

    create(): void {
        PhoneCallCreationDialogComponent.open(this.dialog);
    }

    read(call: PhoneCall): void {
        this.detail = of({
            Contacto: call.contactName,
            Móvil: call.phoneNumber,
            Fecha: formatDate(call.occurredAt, 'dd/MM/yyyy HH:mm', 'en-US'),
            Dirección: CALL_DIRECTIONS[call.direction],
            Motivo: CALL_REASONS[call.reason],
            Resumen: call.summary,
            Resultado: call.outcome,
            'Atendida por': [call.handledBy.firstName, call.handledBy.familyName].filter(Boolean).join(' '),
            'Hoja de encargo': call.engagement?.id,
            Procedimientos: call.engagement?.procedureTitles.join(', ')
        });
    }
}
