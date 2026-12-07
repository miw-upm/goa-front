import {registerLocaleData} from '@angular/common';
import localeEs from '@angular/common/locales/es';
import {OverlayContainer} from '@angular/cdk/overlay';
import {fakeAsync, TestBed, tick} from '@angular/core/testing';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {of} from 'rxjs';
import {PhoneCallService} from '../phone-call.service';
import {MyPendingComponent} from './my-pending.component';

describe('Mis pendientes', () => {
    it('muestra la tarea asignada y la retira al resolverla desde el menú', fakeAsync(() => {
        registerLocaleData(localeEs);
        const call = {id: 'llamada', contactName: 'Ana', phoneNumber: '612345678',
            followUp: {task: 'Confirmar cita', followUpDate: '2027-01-15'}};
        const completed = {...call, followUp: {...call.followUp, resolvedAt: '2027-01-15T12:00:00Z'}};
        const followUps = jasmine.createSpy('followUps').and.returnValues(of([call]), of([]), of([completed]), of([completed]));
        const resolve = jasmine.createSpy('resolve').and.returnValue(of(undefined));
        TestBed.configureTestingModule({
            imports: [MyPendingComponent, NoopAnimationsModule],
            providers: [{provide: PhoneCallService, useValue: {followUps, resolve}}]
        });
        const fixture = TestBed.createComponent(MyPendingComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Confirmar cita');
        expect(fixture.nativeElement.textContent).toContain('15/01/2027');
        fixture.nativeElement.querySelector('button[aria-label="Acciones"]').click();
        fixture.detectChanges();
        tick();
        const menu = TestBed.inject(OverlayContainer).getContainerElement();
        const actions = menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
        expect(actions[0].textContent).toContain('Ver');
        const action = actions[1];
        expect(action.textContent).toContain('Completar');
        expect(action.querySelector('mat-icon')?.textContent).toBe('settings');
        action.click();
        fixture.detectChanges();
        tick();
        expect(resolve).toHaveBeenCalledOnceWith(call.id);
        expect(fixture.nativeElement.querySelector('mat-row')).toBeNull();
        const filters = fixture.nativeElement.querySelectorAll('mat-button-toggle button');
        for (const [index, status] of [[2, 'COMPLETED'], [0, 'ALL']] as const) {
            filters[index].click();
            fixture.detectChanges();
            tick();
            expect(followUps.calls.mostRecent().args).toEqual([status]);
            expect(fixture.nativeElement.querySelector('mat-row').textContent).toContain('Completado');
        }
    }));
});
