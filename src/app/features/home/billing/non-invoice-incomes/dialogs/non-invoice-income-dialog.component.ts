import {Component, inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {SupplierCreationDialogComponent} from '../../expenses/dialogs/supplier-creation-dialog.component';
import {CurrencyPipe} from '@angular/common';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {catchError, firstValueFrom, Observable, of, Subject, switchMap, timer} from 'rxjs';
import {SearchComponent} from '@shared/ui/inputs/filters/search.component';
import {AppDateFieldComponent} from '@shared/ui/inputs/forms/data.component';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {FormFileComponent} from '@shared/ui/inputs/forms/form-file.component';
import {BillingPeriodService} from '../../shared/billing-period.service';
import {acceptedDocuments} from '../../../customer-documents/document-format';
import {NonInvoiceIncome, Payer} from '../models/non-invoice-income.model';
import {NonInvoiceIncomeService} from '../non-invoice-income.service';

@Component({
    standalone: true,
    imports: [CurrencyPipe, MatDialogModule, MatButton, MatIconButton, MatIcon, SearchComponent, AppDateFieldComponent, FormFieldComponent, FormFileComponent],
    templateUrl: './non-invoice-income-dialog.component.html'
})
export class NonInvoiceIncomeDialogComponent {
    private readonly dialog = inject(MatDialog);
    private readonly ref = inject(MatDialogRef<NonInvoiceIncomeDialogComponent>);
    private readonly period = inject(BillingPeriodService);
    readonly service = inject(NonInvoiceIncomeService);
    readonly original: NonInvoiceIncome | null = inject(MAT_DIALOG_DATA);
    readonly accepted = acceptedDocuments;
    payers: Observable<Payer[]> = of([]);
    payer?: Payer = this.original?.payer;
    date = this.original ? new Date(this.original.date + 'T00:00:00') : new Date();
    description = this.original?.description ?? '';
    gross: number | string = this.original?.grossAmount;
    withholding: number | string = this.original?.withholdingTax ?? 0;
    file?: File;
    saved?: NonInvoiceIncome;
    saving = false;

    netAmount = this.original?.netAmount;
    readonly amountChanges = new Subject<void>();

    constructor() {
        this.amountChanges.pipe(
            switchMap(() => {
                this.netAmount = undefined;
                if (!this.gross || this.withholding == null || this.withholding === '') return of(null);
                return timer(250).pipe(
                    switchMap(() => this.service.preview(Number(this.gross), Number(this.withholding))),
                    catchError(() => of(null))
                );
            }),
            takeUntilDestroyed()
        ).subscribe(value => this.netAmount = value);
    }

    createPayer(): void {
        this.dialog.open(SupplierCreationDialogComponent, {
            width: '420px',
            data: {title: 'Crear pagador', name: 'Nombre o razón social', identity: 'NIF'}
        }).afterClosed().subscribe((payer?: Payer) => {
            if (payer) this.select(payer);
        });
    }

    select(payer: Payer): void {
        this.payer = {...payer};
    }

    get valid(): boolean {
        return !!this.date && !!this.payer?.name.trim() && !!this.payer.identity.trim()
            && !!this.description.trim() && Number(this.gross) > 0
            && this.withholding != null && this.withholding !== '' && Number(this.withholding) >= 0;
    }

    async save(): Promise<void> {
        if (this.saving || (!this.saved && !this.valid)) return;
        this.saving = this.ref.disableClose = true;
        try {
            this.saved ??= await firstValueFrom(this.service.save({
                id: this.original?.id, payer: this.payer, date: this.period.formatDateValue(this.date),
                description: this.description.trim(), grossAmount: Number(this.gross),
                withholdingTax: Number(this.withholding)
            }));
            if (this.file) await firstValueFrom(this.service.attach(this.saved.id, this.file));
            this.ref.close();
        } catch {
            // HttpViewBuilder muestra el error. Si ya hay alta, solo se reintenta el adjunto.
        } finally {
            this.saving = this.ref.disableClose = false;
        }
    }
}
