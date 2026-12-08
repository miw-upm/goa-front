import {formatDate} from '@angular/common';
import {TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatNativeDateModule} from '@angular/material/core';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {of} from 'rxjs';
import {AuthService} from '@core/auth/auth.service';
import {SearchByEngagementLetterComponent} from '@features/shared/ui/search-by-engagement-letter.component';
import {SharedEngagementLetterService} from '@features/shared/services/shared-engagement-letter.service';
import {PhoneCallService} from '../../phone-calls/phone-call.service';
import {TaskService} from '../../tasks/task.service';
import {WorkTaskCreationDialogComponent} from './work-task-creation-dialog.component';

describe('Creación de tareas', () => {
    it('precarga una tarea cerrada y permite reabrirla conservando la creación', () => {
        const update = jasmine.createSpy().and.returnValue(of(undefined));
        const row = {origin: {id: 'origen', type: 'PHONE_CALL'}, task: {
            type: 'Llamada telefónica', description: 'Revisar', priority: 'HIGH',
            assignee: {mobile: '7', firstName: 'Ana'}, createdAt: '2026-03-20T09:30:00Z',
            resolvedAt: '2026-03-21T11:15:42.123Z', reviewDate: '2026-03-21', dueDate: '2026-03-25'
        }};
        TestBed.configureTestingModule({
            imports: [WorkTaskCreationDialogComponent, MatNativeDateModule, NoopAnimationsModule],
            providers: [
                {provide: MAT_DIALOG_DATA, useValue: row},
                {provide: TaskService, useValue: {update, findTypes: () => of([])}},
                {provide: MatDialogRef, useValue: {close: () => {}}},
                {provide: AuthService, useValue: {mobile: '6', name: 'Admin'}},
                {provide: PhoneCallService, useValue: {employees: () => of([])}},
                {provide: SharedEngagementLetterService, useValue: {}}
            ]
        });
        const fixture = TestBed.createComponent(WorkTaskCreationDialogComponent);
        fixture.detectChanges();
        const form = fixture.componentInstance;
        expect(fixture.nativeElement.textContent).toContain('Fecha de creación');
        expect(form.resolvedAt).toBe(formatDate(row.task.resolvedAt, 'dd/MM/yyyy HH:mm', 'en-US'));
        form.save();
        expect(update.calls.mostRecent().args[2]).toBe(row.task.resolvedAt);
        form.saving = false;
        form.resolvedAt = '31/04/2026 16:30';
        expect(form.valid).toBeFalse();
        form.resolvedAt = '22/03/2026 16:30';
        form.save();
        expect(update.calls.mostRecent().args[2]).toBe(new Date(2026, 2, 22, 16, 30).toISOString());
        form.saving = false;
        update.calls.reset();
        form.resolvedAt = '';
        form.type = 'Recurso';
        form.save();
        expect(update).toHaveBeenCalledOnceWith(row.origin, {
            customerId: undefined, engagementId: undefined, type: 'Recurso', description: 'Revisar',
            priority: 'HIGH', assigneeMobile: '7', reviewDate: '2026-03-21', dueDate: '2026-03-25'
        }, undefined);
    });

    it('asocia la tarea al cliente de la hoja y al responsable conectado', () => {
        const create = jasmine.createSpy().and.returnValue(of({}));
        const close = jasmine.createSpy();
        TestBed.configureTestingModule({
            imports: [WorkTaskCreationDialogComponent, MatNativeDateModule, NoopAnimationsModule],
            providers: [
                {provide: TaskService, useValue: {create, findTypes: () => of(['Recurso'])}},
                {provide: MatDialogRef, useValue: {close}},
                {provide: AuthService, useValue: {mobile: '7', name: 'Ana'}},
                {provide: PhoneCallService, useValue: {employees: () => of([])}},
                {provide: SharedEngagementLetterService, useValue: {}}
            ]
        });
        const fixture = TestBed.createComponent(WorkTaskCreationDialogComponent);
        fixture.detectChanges();
        const options = fixture.nativeElement.querySelectorAll('datalist option');
        expect(Array.from(options, (option: HTMLOptionElement) => option.value)).toEqual(['Recurso']);
        const form = fixture.componentInstance;
        expect(form.valid).toBeFalse();
        const lookup = fixture.debugElement.query(By.directive(SearchByEngagementLetterComponent)).componentInstance;
        expect(lookup.budgetOnly).toBeFalse();
        lookup.engagementLetterChange.emit({id: 'hoja', owner: {id: 'cliente', firstName: 'Carmen', mobile: '666123456'}, legalProcedures: [{title: 'Herencia'}]});
        form.type = 'Documento';
        form.task = 'Reclamar nota';
        form.reviewDate = new Date(2027, 0, 15);
        fixture.detectChanges();
        const card = fixture.nativeElement.querySelector('.item-card');
        expect(card.textContent).toContain('Carmen');
        expect(card.textContent).toContain('666123456');
        expect(card.textContent).toContain('Herencia');
        expect(form.valid).toBeTrue();
        card.querySelector('button[aria-label="Quitar hoja de encargo"]').click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.item-card')).toBeNull();
        expect(form.valid).toBeTrue();
        form.type = ' ';
        expect(form.valid).toBeFalse();
        form.type = 'Documento';
        lookup.engagementLetterChange.emit({id: 'hoja', owner: {id: 'cliente'}});
        form.save();
        expect(create).toHaveBeenCalledOnceWith({
            customerId: 'cliente', engagementId: 'hoja', type: 'Documento',
            description: 'Reclamar nota', priority: 'NORMAL', assigneeMobile: '7', reviewDate: '2027-01-15', dueDate: undefined
        });
        expect(close).toHaveBeenCalledOnceWith(true);
    });
});
