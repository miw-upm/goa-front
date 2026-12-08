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
import {DocumentRequestService} from '../document-request.service';
import {DocumentRequestCreationDialogComponent} from './document-request-creation-dialog.component';

describe('Solicitud de documento oficial', () => {
    it('asocia la solicitud al cliente de la hoja y al responsable conectado', () => {
        const create = jasmine.createSpy().and.returnValue(of({}));
        const close = jasmine.createSpy();
        TestBed.configureTestingModule({
            imports: [DocumentRequestCreationDialogComponent, MatNativeDateModule, NoopAnimationsModule],
            providers: [
                {provide: DocumentRequestService, useValue: {create}},
                {provide: MatDialogRef, useValue: {close}},
                {provide: AuthService, useValue: {mobile: '7', name: 'Ana'}},
                {provide: PhoneCallService, useValue: {employees: () => of([])}},
                {provide: SharedEngagementLetterService, useValue: {}}
            ]
        });
        const fixture = TestBed.createComponent(DocumentRequestCreationDialogComponent);
        fixture.detectChanges();
        const form = fixture.componentInstance;
        expect(form.valid).toBeFalse();
        const lookup = fixture.debugElement.query(By.directive(SearchByEngagementLetterComponent)).componentInstance;
        expect(lookup.budgetOnly).toBeFalse();
        lookup.engagementLetterChange.emit({id: 'hoja', owner: {id: 'cliente', firstName: 'Carmen'}});
        form.documentName = 'Nota simple';
        form.requestedFrom = 'Registro de la Propiedad';
        form.task = 'Reclamar nota';
        form.followUpDate = new Date(2027, 0, 15);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Carmen');
        expect(form.valid).toBeTrue();
        form.save();
        expect(create).toHaveBeenCalledOnceWith({
            customerId: 'cliente', engagementId: 'hoja', documentName: 'Nota simple',
            requestedFrom: 'Registro de la Propiedad', followUp: {
                task: 'Reclamar nota', assigneeMobile: '7', followUpDate: '2027-01-15', dueDate: undefined
            }
        });
        expect(close).toHaveBeenCalledOnceWith(true);
    });
});
