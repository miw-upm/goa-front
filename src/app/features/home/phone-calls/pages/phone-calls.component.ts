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
import {phoneCallDetail} from '../phone-call-detail';
import {PhoneCall} from '../phone-call.model';
import {PhoneCallCreationDialogComponent} from '../dialogs/phone-call-creation-dialog.component';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent, FilterInputComponent, FilterDateComponent],
    templateUrl: './phone-calls.component.html'
})
export class PhoneCallsComponent {
    client = '';
    taskId = '';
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
            ? formatDate(this.fromDate, 'yyyy-MM-dd', 'en-US') : undefined, this.taskId.trim() || undefined);
    }

    create(): void {
        PhoneCallCreationDialogComponent.open(this.dialog, 'past');
    }

    read(call: PhoneCall): void {
        this.detail = of(phoneCallDetail(call));
    }
}
