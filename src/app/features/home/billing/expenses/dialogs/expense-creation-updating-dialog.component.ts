import {Component, Inject, Optional} from '@angular/core';
import {AnalyzedInvoice, ExpenseAnalysis, ExpenseBatch, ExpenseLine} from '../models/expense-analysis.model';
import {acceptedDocuments, documentFormat} from '../../../customer-documents/document-format';
import {MatSnackBar} from '@angular/material/snack-bar';
import {FormsModule} from '@angular/forms';
import {MatButton, MatIconButton} from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialog,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle
} from '@angular/material/dialog';
import {MatIcon} from '@angular/material/icon';
import {BehaviorSubject, catchError, firstValueFrom, of, Subject, switchMap, timer} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';

import {EngagementLetter} from '../../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {ExpenseService} from '../expense.service';
import {Expense} from '../models/expense.model';
import {SupplierInfo} from '../models/supplier-info.model';
import {SearchBySupplierComponent} from '../ui/search-by-supplier.component';
import {EngagementLetterSelectorComponent} from "@features/shared/ui/engagement-letter-selector.component";
import {AppDateFieldComponent} from "@shared/ui/inputs/forms/data.component";
import {FormFieldComponent} from "@shared/ui/inputs/forms/form-field.component";
import {FormSelectComponent} from "@shared/ui/inputs/forms/form-select.component";
import {SupplierCreationDialogComponent} from './supplier-creation-dialog.component';

@Component({
    standalone: true,
    imports: [
        FormsModule,
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatDialogClose,
        MatButton,
        MatIconButton,
        MatIcon,
        EngagementLetterSelectorComponent,
        SearchBySupplierComponent,
        AppDateFieldComponent,
        FormFieldComponent,
        FormSelectComponent,
    ],
    templateUrl: 'expense-creation-updating-dialog.component.html'
})
export class ExpenseCreationUpdatingDialogComponent {
    title: string;
    readonly acceptedDocuments = acceptedDocuments;
    analysis?: ExpenseAnalysis;
    file?: File;
    lines: ExpenseLine[];
    saving = false;
    pendingId?: string;
    private batch?: ExpenseBatch;
    total = '…';
    readonly amountsChanged = new Subject<void>();
    categories = new BehaviorSubject<string[]>([]);
    seriesOptions = of(this.createSeriesOptions());
    expense: Expense;
    selectedEngagementLetter?: EngagementLetter;
    private issueDateValue: Date | null = null;

    constructor(
        private readonly expenseService: ExpenseService,
        private readonly dialog: MatDialog,
        private readonly dialogRef: MatDialogRef<ExpenseCreationUpdatingDialogComponent>,
        private readonly snackBar: MatSnackBar,
        @Optional() @Inject(MAT_DIALOG_DATA) input?: Expense | AnalyzedInvoice
    ) {
        const data = input && 'analysis' in input ? undefined : input as Expense;
        this.title = data?.id ? 'Editar gasto' : 'Crear gasto';
        this.expense = data ? {...data, supplier: {...data.supplier}} : {
            issueDate: undefined,
            baseAmount: undefined,
            vatRate: undefined,
            supplier: undefined,
            taxCategory: undefined,
            depreciationRate: undefined,
            deductibleAmount: undefined,
            series: String(new Date().getFullYear()),
            number: undefined,
            description: '',
            withholdingTax: 0,
        };
        this.selectedEngagementLetter = data?.engagement;
        this.issueDate = data?.issueDate;
        this.lines = [this.expense];
        if (input && 'analysis' in input) {
            const {analysis, file} = input;
            this.title = 'Revisar factura';
            this.analysis = analysis;
            this.file = file;
            this.issueDate = analysis.issueDate;
            this.expense.supplier = {name: analysis.supplier?.name ?? '', identity: analysis.supplier?.identity ?? ''};
            this.expense.invoiceNumber = analysis.invoiceNumber;
            this.expense.description = analysis.description;
            this.expense.withholdingTax = analysis.withholdingTax ?? 0;
            this.lines = analysis.expenses.length
                ? analysis.expenses.map(({baseAmount, vatRate, taxCategory}) => ({baseAmount, vatRate, taxCategory}))
                : [{}];
        }
        if (this.analysis) {
            this.amountsChanged.pipe(
                switchMap(() => {
                    this.total = '…';
                    return timer(200).pipe(
                        switchMap(() => this.expenseService.total(this.lines, Number(this.expense.withholdingTax ?? 0))),
                        catchError(() => of(null))
                    );
                }),
                takeUntilDestroyed()
            ).subscribe(value => {
                this.total = value == null ? '—' : Number(value).toLocaleString('es-ES', {style: 'currency', currency: 'EUR'});
            });
            this.amountsChanged.next();
        }
        this.expenseService.categories().subscribe(({categories, depreciationRate, deductibleAmount}) => {
            this.expense.depreciationRate ??= depreciationRate;
            this.expense.deductibleAmount ??= deductibleAmount;
            if (this.analysis) {
                for (const line of this.lines) {
                    if (!categories.includes(line.taxCategory)) line.taxCategory = undefined;
                }
            }
            this.categories.next(categories);
        });
    }

    get issueDate(): Date | null {
        return this.issueDateValue;
    }

    set issueDate(value: Date | string | null | undefined) {
        const parsed = value instanceof Date ? value : this.parseDate(value);
        this.issueDateValue = parsed;
        this.expense.issueDate = parsed ? this.formatDate(parsed) : undefined;
    }

    isCreate(): boolean {
        return !this.expense.id;
    }

    setSupplier(supplier: SupplierInfo): void {
        this.expense.supplier = supplier;
    }

    createSupplier(): void {
        this.dialog.open(SupplierCreationDialogComponent, {width: '420px'})
            .afterClosed()
            .subscribe((supplier?: SupplierInfo) => {
                if (supplier) {
                    this.setSupplier(supplier);
                }
            });
    }

    removeSupplier(): void {
        this.expense.supplier = undefined;
    }

    selectFile(input: HTMLInputElement): void {
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        if (!documentFormat(file.name) || !file.size || file.size > 25 * 1024 * 1024) {
            this.snackBar.open('Selecciona un documento válido de hasta 25 MB.', 'Cerrar');
            return;
        }
        this.file = file;
    }

    preview(): void {
        if (!this.file) {
            this.expenseService.openDocument(this.expense).subscribe({error: () => {}});
            return;
        }
        const type = documentFormat(this.file.name)?.previewType;
        const url = URL.createObjectURL(new Blob([this.file], {type: type ?? 'application/octet-stream'}));
        const link = document.createElement('a');
        link.href = url;
        link.rel = 'noopener';
        if (type) link.target = '_blank';
        else link.download = this.file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
    }

    get partial(): boolean {
        return !!this.pendingId || !!this.batch;
    }

    async save(onlyDocument = false): Promise<void> {
        if (this.saving || (!this.partial && !onlyDocument && !this.canSubmit())) return;
        this.saving = this.dialogRef.disableClose = true;
        try {
            if (this.analysis) {
                this.batch ??= {
                    requestId: crypto.randomUUID(),
                    issueDate: this.expense.issueDate,
                    supplier: this.expense.supplier,
                    invoiceNumber: this.expense.invoiceNumber?.trim() || undefined,
                    description: this.expense.description,
                    engagementId: this.selectedEngagementLetter?.id,
                    deductibleAmount: Number(this.expense.deductibleAmount),
                    withholdingTax: Number(this.expense.withholdingTax ?? 0),
                    lines: this.lines
                };
                await firstValueFrom(this.expenseService.createBatch(this.batch, this.file));
            } else {
                if (onlyDocument) this.pendingId = this.expense.id;
                if (!this.pendingId) {
                    const current = this.buildExpense(this.lines[0]);
                    if (current.id) {
                        await firstValueFrom(this.expenseService.update(current.id, current));
                        this.pendingId = current.id;
                    } else {
                        this.pendingId = await firstValueFrom(this.expenseService.create(current));
                    }
                }
                if (this.file) await firstValueFrom(this.expenseService.attach(this.pendingId, this.file));
            }
            this.snackBar.open(onlyDocument ? 'Documento adjuntado' : 'Datos guardados', 'Cerrar', {duration: 3000});
            this.dialogRef.close(this.selectedEngagementLetter?.id);
        } catch (error) {
            // Los errores de validación HTTP son anteriores a cualquier escritura.
            if (error?.error === 'MethodArgumentNotValidException') this.batch = undefined;
        } finally {
            this.saving = this.dialogRef.disableClose = false;
        }
    }

    get duplicateVat(): boolean {
        const rates = this.lines.map(line => line.vatRate).filter(rate => rate != null);
        return new Set(rates).size !== rates.length;
    }

    canSubmit(): boolean {
        return !!this.expense.supplier?.name?.trim()
            && !!this.expense.supplier?.identity?.trim()
            && this.validDepreciationRate()
            && this.validDeductibleAmount()
            && !!this.expense.issueDate
            && !this.duplicateVat
            && this.lines.every(line => this.categories.value.includes(line.taxCategory) && this.isPositive(line.baseAmount)
                && String(line.vatRate ?? '').trim() !== ''
                && Number.isInteger(Number(line.vatRate)) && Number(line.vatRate) >= 0)
            && this.isPositiveOrZero(this.expense.withholdingTax)
            && this.validNumber();
    }

    private buildExpense(line: ExpenseLine): Expense {
        const {fileReference, recordedAt, ...fields} = this.expense;
        return {
            ...fields,
            taxCategory: line.taxCategory,
            vatRate: Number(line.vatRate),
            baseAmount: Number(line.baseAmount),
            invoiceNumber: fields.invoiceNumber?.trim() || undefined,
            engagement: this.selectedEngagementLetter?.id
                ? {id: this.selectedEngagementLetter.id} as EngagementLetter
                : undefined,
            supplier: {...this.expense.supplier},
            depreciationRate: Number(this.expense.depreciationRate),
            deductibleAmount: Number(this.expense.deductibleAmount),
            series: this.expense.series || undefined,
            number: this.expense.number ? Number(this.expense.number) : undefined,
            withholdingTax: Number(this.expense.withholdingTax ?? 0)
        };
    }

    private createSeriesOptions(): string[] {
        const currentYear = new Date().getFullYear();
        return Array.from({length: 10}, (_, index) => String(currentYear - index));
    }

    private validNumber(): boolean {
        if (this.expense.number === undefined || this.expense.number === null || this.expense.number === '') {
            return true;
        }
        const value = Number(this.expense.number);
        return Number.isInteger(value) && value >= 1 && value <= 10000;
    }

    private validDepreciationRate(): boolean {
        const value = Number(this.expense.depreciationRate);
        return Number.isInteger(value) && value >= 1 && value <= 100;
    }

    private validDeductibleAmount(): boolean {
        const value = Number(this.expense.deductibleAmount);
        return this.expense.deductibleAmount != null && Number.isFinite(value) && value >= 0 && value <= 100;
    }

    private isPositive(value: number | undefined): boolean {
        return Number.isFinite(Number(value)) && Number(value) > 0;
    }

    private isPositiveOrZero(value: number | undefined): boolean {
        return Number.isFinite(Number(value ?? 0)) && Number(value ?? 0) >= 0;
    }

    private parseDate(value: Date | string | null | undefined): Date | null {
        if (!value) {
            return null;
        }
        const date = new Date(typeof value === 'string' && value.length === 10 ? value + 'T00:00:00' : value);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    private formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}
