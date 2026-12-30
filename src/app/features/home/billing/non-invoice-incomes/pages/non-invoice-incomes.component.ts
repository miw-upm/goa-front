import {Component, inject} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {Observable} from 'rxjs';
import {AuthService} from '@core/auth/auth.service';
import {TitleComponent} from '@shared/ui/title/title.component';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {FilterDateComponent} from '@shared/ui/inputs/filters/filter-date.component';
import {FilterInputComponent} from '@shared/ui/inputs/filters/filter-input.component';
import {BillingPeriodService} from '../../shared/billing-period.service';
import {NonInvoiceIncome} from '../models/non-invoice-income.model';
import {NonInvoiceIncomeService} from '../non-invoice-income.service';
import {NonInvoiceIncomeDialogComponent} from '../dialogs/non-invoice-income-dialog.component';

@Component({
    standalone: true,
    imports: [TitleComponent, CrudComponent, FilterDateComponent, FilterInputComponent],
    templateUrl: './non-invoice-incomes.component.html'
})
export class NonInvoiceIncomesComponent {
    private readonly dialog = inject(MatDialog);
    private readonly period = inject(BillingPeriodService);
    readonly service = inject(NonInvoiceIncomeService);
    readonly canDelete = inject(AuthService).isAdmin();
    readonly columns: CrudColumnConfig[] = [
        {key: 'date', label: 'FECHA', format: 'date', dateFormat: 'dd/MM/yyyy'},
        {key: 'number', label: 'NÚMERO / SERIE', fieldsTitle: ['number'], fields: ['series']},
        {key: 'payer', label: 'PAGADOR', fieldsTitle: ['payer.name'], fields: ['payer.identity']},
        {key: 'description', label: 'CONCEPTO'},
        {key: 'grossAmount', label: 'ÍNTEGRO', format: 'currency'},
        {key: 'withholdingTax', label: 'RETENCIÓN', format: 'currency'},
        {key: 'netAmount', label: 'NETO', format: 'currency'}
    ];
    readonly fileAction = (income: NonInvoiceIncome) => income.fileReference
        ? {icon: 'attach_file', label: 'Ver justificante'} : undefined;
    fromDate: Date | string = this.period.currentYearStartDate();
    payer?: string;
    incomes: Observable<NonInvoiceIncome[]>;
    item?: Observable<NonInvoiceIncome>;

    constructor() {
        this.search();
    }

    search(): void {
        this.incomes = this.service.search({
            payer: this.payer,
            fromDate: this.period.formatDateValue(this.fromDate)
        });
    }

    edit(income?: NonInvoiceIncome): void {
        this.dialog.open(NonInvoiceIncomeDialogComponent, {width: '640px', data: income})
            .afterClosed().subscribe(() => this.search());
    }

    delete(income: NonInvoiceIncome): void {
        this.service.delete(income.id).subscribe(() => this.search());
    }
}
