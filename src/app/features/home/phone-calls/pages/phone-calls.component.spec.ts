import {fakeAsync, TestBed, tick} from '@angular/core/testing';
import {OverlayContainer} from '@angular/cdk/overlay';
import {MatNativeDateModule} from '@angular/material/core';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {of} from 'rxjs';
import {PhoneCallService} from '../phone-call.service';
import {AuthService} from '@core/auth/auth.service';
import {PhoneCallsComponent} from './phone-calls.component';

describe('Gestión de llamadas', () => {
    it('solo busca al pulsar la lupa', fakeAsync(() => {
        const search = jasmine.createSpy('search').and.returnValue(of([]));
        TestBed.configureTestingModule({
            imports: [PhoneCallsComponent, NoopAnimationsModule],
            providers: [{provide: PhoneCallService, useValue: {search}}]
        });
        const fixture = TestBed.createComponent(PhoneCallsComponent);
        fixture.detectChanges();
        tick();
        const client = fixture.nativeElement.querySelector('app-filter-input input');
        client.value = 'Ana';
        client.dispatchEvent(new Event('input'));
        tick();
        expect(search).not.toHaveBeenCalled();
        fixture.nativeElement.querySelector('button[aria-label="Buscar"]').click();
        const from = new Date();
        from.setDate(from.getDate() - 6);
        expect(search).toHaveBeenCalledOnceWith('Ana', from.toLocaleDateString('sv-SE'), undefined);
    }));

    it('conserva el resumen al pulsar fuera y permite cancelar explícitamente', fakeAsync(() => {
        TestBed.configureTestingModule({
            imports: [MatDialogModule, MatNativeDateModule, NoopAnimationsModule],
            providers: [{provide: PhoneCallService, useValue: {}}, {provide: AuthService, useValue: {mobile: '6', name: 'Ana'}}]
        });
        const dialog = TestBed.inject(MatDialog);
        const overlay = TestBed.inject(OverlayContainer).getContainerElement();
        new PhoneCallsComponent(TestBed.inject(PhoneCallService), dialog).create();
        tick();

        const summary = overlay.querySelector('textarea')!;
        summary.value = 'Solicita cita para el lunes';
        summary.dispatchEvent(new Event('input'));
        overlay.querySelector<HTMLElement>('.cdk-overlay-backdrop')!.click();
        tick();
        expect(dialog.openDialogs.length).toBe(1);
        expect(dialog.openDialogs[0].componentInstance.summary).toBe(summary.value);

        overlay.querySelector<HTMLButtonElement>('button[mat-dialog-close]')!.click();
        tick();
        expect(dialog.openDialogs.length).toBe(0);
    }));
});
