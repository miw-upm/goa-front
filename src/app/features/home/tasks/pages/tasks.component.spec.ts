import {registerLocaleData} from '@angular/common';
import localeEs from '@angular/common/locales/es';
import {OverlayContainer} from '@angular/cdk/overlay';
import {fakeAsync, TestBed, tick} from '@angular/core/testing';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {of} from 'rxjs';
import {AuthService} from '@core/auth/auth.service';
import {TaskService} from '../task.service';
import {TasksComponent} from './tasks.component';

describe('Mis tareas', () => {
    it('muestra la tarea asignada y la retira al resolverla desde el menú', fakeAsync(() => {
        registerLocaleData(localeEs);
        const call = {id: 'tarea', type: 'Llamada telefónica', priority: 'NORMAL',
            description: 'Confirmar cita', reviewDate: '2027-01-15'};
        const completed = {...call, resolvedAt: '2027-01-15T12:00:00Z'};
        const myTasks = jasmine.createSpy('myTasks').and.returnValues(of([call]), of([]), of([completed]), of([completed]));
        const resolve = jasmine.createSpy('resolve').and.returnValue(of(undefined));
        const detail = jasmine.createSpy().and.returnValue(of({'Fecha de cierre': '15/01/2027 13:00'}));
        TestBed.configureTestingModule({
            imports: [TasksComponent, NoopAnimationsModule],
            providers: [{provide: AuthService, useValue: {untilManager: () => false}}, {provide: TaskService, useValue: {myTasks, resolve, detail}}]
        });
        const fixture = TestBed.createComponent(TasksComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Confirmar cita');
        expect(fixture.nativeElement.querySelector('mat-row .bool-chip--primary').textContent).toContain('Pendiente');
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
            expect(myTasks.calls.mostRecent().args).toEqual([status]);
            expect(fixture.nativeElement.querySelector('mat-row .bool-chip--success').textContent).toContain('Completado');
        }
        fixture.nativeElement.querySelector('button[aria-label="Acciones"]').click();
        fixture.detectChanges();
        tick();
        menu.querySelector<HTMLButtonElement>('[role="menuitem"]')!.click();
        fixture.detectChanges();
        tick();
        expect(detail).toHaveBeenCalledOnceWith(jasmine.objectContaining(completed));
        expect(menu.textContent).toMatch(/Fecha de cierre/i);
        expect(menu.textContent).toContain('15/01/2027');
    }));
});
