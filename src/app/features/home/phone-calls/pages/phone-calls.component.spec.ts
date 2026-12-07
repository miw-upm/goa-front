import {fakeAsync, TestBed, tick} from '@angular/core/testing';
import {OverlayContainer} from '@angular/cdk/overlay';
import {MatNativeDateModule} from '@angular/material/core';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {of} from 'rxjs';
import {PhoneCallService} from '../phone-call.service';
import {PhoneCallsComponent} from './phone-calls.component';

describe('Cierre del registro de llamadas', () => {
    it('conserva el resumen al pulsar fuera y permite cancelar explícitamente', fakeAsync(() => {
        TestBed.configureTestingModule({
            imports: [MatDialogModule, MatNativeDateModule, NoopAnimationsModule],
            providers: [{provide: PhoneCallService, useValue: {recent: () => of([])}}]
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
