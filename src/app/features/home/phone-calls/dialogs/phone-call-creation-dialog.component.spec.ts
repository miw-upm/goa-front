import {ComponentFixture, fakeAsync, TestBed, tick} from '@angular/core/testing';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {MatDialogRef} from '@angular/material/dialog';
import {MatNativeDateModule} from '@angular/material/core';
import {of, Subject} from 'rxjs';
import {PhoneCallService} from '../phone-call.service';
import {CallUser} from '../phone-call.model';
import {AuthService} from '@core/auth/auth.service';
import {PhoneCallCreationDialogComponent} from './phone-call-creation-dialog.component';

describe('Registro de llamadas', () => {
    let fixture: ComponentFixture<PhoneCallCreationDialogComponent>;
    let service: jasmine.SpyObj<PhoneCallService>;
    const customer: CallUser = {id: 'cliente', firstName: 'Ana', familyName: 'López', mobile: '666123666', city: 'Alcalá de Henares'};

    beforeEach(async () => {
        service = jasmine.createSpyObj('PhoneCallService', ['customers', 'engagements', 'recentCalls', 'employees', 'create']);
        service.recentCalls.and.returnValue(of([]));
        service.employees.and.returnValue(of([{firstName: 'Ana', familyName: 'López', mobile: '6'}, {firstName: 'Luis', mobile: '7'}]));
        service.create.and.returnValue(of(null));
        await TestBed.configureTestingModule({
            imports: [PhoneCallCreationDialogComponent, NoopAnimationsModule, MatNativeDateModule],
            providers: [
                {provide: PhoneCallService, useValue: service},
                {provide: AuthService, useValue: {mobile: '6', name: 'Ana'}},
                {provide: MatDialogRef, useValue: {close: jasmine.createSpy('close')}}
            ]
        }).compileComponents();
        fixture = TestBed.createComponent(PhoneCallCreationDialogComponent);
        fixture.detectChanges();
    });

    function typeMobile(value: string): void {
        const input = fixture.nativeElement.querySelector('input[type=tel]') as HTMLInputElement;
        input.value = value;
        input.dispatchEvent(new Event('input'));
        tick(251);
        fixture.detectChanges();
    }

    function pressEnter(): void {
        fixture.nativeElement.querySelector('input[type=tel]')
            .dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
        fixture.detectChanges();
    }

    it('envía la fecha y hora corregidas desde los campos del formulario', fakeAsync(() => {
        service.customers.and.returnValue(of([]));
        typeMobile('612345678');
        pressEnter();
        const form = fixture.componentInstance;
        form.name = 'Ana';
        form.reason = 'OTHER';
        form.summary = 'Consulta';
        const edit = (selector: string, value: string) => {
            const input: HTMLInputElement = fixture.nativeElement.querySelector(selector);
            input.value = value;
            input.dispatchEvent(new Event('input'));
            tick();
            fixture.detectChanges();
        };
        edit('app-form-date input', '2026-03-05');
        edit('app-form-field[label="Hora (HH:mm)"] input', '25:30');
        expect(form.valid).toBeFalse();
        edit('app-form-field[label="Hora (HH:mm)"] input', '09:15');
        edit('app-form-textarea[label="Resultado (opcional)"] textarea', ' Cita acordada ');
        form.save();
        expect(service.create).toHaveBeenCalledOnceWith(jasmine.objectContaining({
            occurredAt: new Date(2026, 2, 5, 9, 15).toISOString(), outcome: 'Cita acordada'
        }));
    }));

    it('prerrellena la tarea y su revisión y envía el responsable elegido', fakeAsync(() => {
        service.customers.and.returnValue(of([]));
        typeMobile('612345678');
        pressEnter();
        const form = fixture.componentInstance;
        form.name = 'Ana';
        form.reason = 'OTHER';
        form.summary = 'Consulta';
        fixture.nativeElement.querySelector('mat-checkbox input').click();
        fixture.detectChanges();
        expect(form.task).toBe('Consulta');
        expect(form.followUpDate).toEqual(jasmine.any(Date));
        expect(form.valid).toBeTrue();
        form.task = 'Confirmar cita';
        tick();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('mat-select[aria-label="Responsable"]').textContent).toContain('Ana López');
        form.followUpDate = new Date(2027, 0, 15);
        form.assigneeMobile = '7';
        form.save();
        expect(service.create).toHaveBeenCalledOnceWith(jasmine.objectContaining({
            followUp: {task: 'Confirmar cita', priority: 'NORMAL', followUpDate: '2027-01-15', dueDate: undefined, assigneeMobile: '7'}
        }));
        tick();
    }));

    it('conserva el nombre y exige el teléfono completo para el contacto nuevo', fakeAsync(() => {
        service.customers.and.returnValue(of([]));
        typeMobile('23');
        expect(service.customers).not.toHaveBeenCalled();
        pressEnter();
        const form = fixture.componentInstance;
        form.name = 'Nuevo contacto';
        form.reason = 'PAID_CONSULTATION';
        form.summary = 'Solicita cita';
        expect(form.valid).toBeFalse();
        typeMobile('230123456');
        expect(service.customers).toHaveBeenCalledOnceWith('23');
        expect(form.valid).toBeTrue();
        form.save();
        expect(service.create).toHaveBeenCalledOnceWith(jasmine.objectContaining({
            phoneNumber: '230123456', contactName: 'Nuevo contacto', engagementId: undefined,
            outcome: undefined
        }));
    }));

    it('muestra los procedimientos y guarda la única hoja del cliente seleccionado', fakeAsync(() => {
        service.customers.and.returnValue(of([customer]));
        service.engagements.and.returnValue(of([{id: 'hoja', procedureTitles: ['Herencia']}]));
        typeMobile('23');
        pressEnter();
        const form = fixture.componentInstance;
        expect(form.matches).toEqual([customer]);
        form.selectCustomer(customer);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Herencia');
        expect(service.recentCalls).toHaveBeenCalledOnceWith(customer.id);
        expect(fixture.nativeElement.textContent).toContain('Sin llamadas anteriores.');
        expect(fixture.nativeElement.querySelector('.dialog-context').textContent).toContain('Ciudad: Alcalá de Henares');
        form.summary = 'Pide cita para su asunto';
        expect(form.reason).toBe('EXISTING_ENGAGEMENT');
        form.save();
        expect(service.create).toHaveBeenCalledOnceWith(jasmine.objectContaining({
            phoneNumber: customer.mobile, engagementId: 'hoja'
        }));
    }));

    it('descarta consultas anteriores cuando cambia el móvil', fakeAsync(() => {
        const first = new Subject<CallUser[]>();
        service.customers.and.returnValues(first, of([]));
        typeMobile('23');
        pressEnter();
        typeMobile('611000001');
        first.next([customer]);
        expect(fixture.componentInstance.lookup).toBe('idle');
        expect(service.customers).toHaveBeenCalledOnceWith('23');
        pressEnter();
        expect(fixture.componentInstance.lookup).toBe('new');
        expect(fixture.componentInstance.matches).toEqual([]);
    }));
});
