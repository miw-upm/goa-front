import {Component, inject} from '@angular/core';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {TitleComponent} from '@shared/ui/title/title.component';
import {PhoneCallService} from '../phone-call.service';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent],
    templateUrl: './my-pending.component.html'
})
export class MyPendingComponent {
    private readonly service = inject(PhoneCallService);
    calls = this.service.pending();
    readonly columns: CrudColumnConfig[] = [
        {key: 'followUpDate', label: 'Fecha de seguimiento', fields: ['followUp.followUpDate'], format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'contactName', label: 'Contacto', fieldsTitle: ['contactName'], fields: ['phoneNumber']},
        {key: 'task', label: 'Tarea', fields: ['followUp.task']},
        {key: 'dueDate', label: 'Fecha límite', fields: ['followUp.dueDate'], format: 'date', dateFormat: 'dd/MM/yyyy'}
    ];

    refresh(): void {
        this.calls = this.service.pending();
    }

    resolve(id: string): void {
        this.service.resolve(id).subscribe(() => this.refresh());
    }
}
