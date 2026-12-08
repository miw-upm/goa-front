import {TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {MatDialogRef} from '@angular/material/dialog';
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
        lookup.engagementLetterChange.emit({id: 'hoja', owner: {id: 'cliente', firstName: 'Carmen'}});
        form.type = 'Documento';
        form.task = 'Reclamar nota';
        form.reviewDate = new Date(2027, 0, 15);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Carmen');
        expect(form.valid).toBeTrue();
        form.letter = undefined;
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
