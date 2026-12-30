import {Component} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatButtonToggle, MatButtonToggleGroup} from '@angular/material/button-toggle';
import {Observable, of} from 'rxjs';

import {InvoiceCreationDialogComponent} from '../dialogs/invoice-creation-dialog.component';
import {InvoiceFromEngagementDialogComponent} from '../dialogs/invoice-from-engagement-dialog.component';
import {InvoiceManualRectificationDialogComponent} from '../dialogs/invoice-manual-rectification-dialog.component';
import {InvoiceRectificationDialogComponent} from '../dialogs/invoice-rectification-dialog.component';
import {InvoiceUpdatingDialogComponent} from '../dialogs/invoice-updating-dialog.component';
import {
    InvoiceCreationSource,
    SelectInvoiceCreationSourceDialogComponent
} from '../dialogs/select-invoice-creation-source-dialog.component';
import {InvoiceService} from '../invoice.service';
import {InvoiceFindCriteria} from '../models/invoice-find-criteria.model';
import {Invoice} from '../models/invoice.model';
import {INVOICES_COLUMNS} from './invoices-columns.config';
import {filter, finalize, map, switchMap} from "rxjs/operators";
import {AuthService} from "@core/auth/auth.service";
import {CancelYesDialogComponent} from "@shared/ui/dialogs/cancel-yes-dialog.component";
import {documentFormat} from '../../../customer-documents/document-format';
import {FilterDateComponent} from "@shared/ui/inputs/filters/filter-date.component";
import {FilterInputComponent} from "@shared/ui/inputs/filters/filter-input.component";
import {TitleComponent} from "@shared/ui/title/title.component";
import {CrudComponent} from "@shared/ui/crud/crud.component";
import {WaitingDialogComponent} from "@shared/ui/dialogs/waiting-dialog.component";
import {WarningDialogComponent} from "@shared/ui/dialogs/warning-dialog.component";
import {BillingPeriodService} from "../../shared/billing-period.service";

@Component({
    standalone: true,
    imports: [
        FormsModule,
        FilterDateComponent,
        FilterInputComponent,
        TitleComponent,
        CrudComponent,
        MatButtonToggle,
        MatButtonToggleGroup
    ],
    templateUrl: 'invoices.component.html'
})
export class InvoicesComponent {
    invoices = of([] as Invoice[]);
    invoice: Observable<Invoice>;
    criteria: InvoiceFindCriteria;
    columns = INVOICES_COLUMNS;
    private selectedInvoice?: Invoice;
    private uploading = false;

    constructor(
        private readonly dialog: MatDialog,
        private readonly invoiceService: InvoiceService,
        readonly auth: AuthService,
        private readonly snackBar: MatSnackBar,
        private readonly billingPeriodService: BillingPeriodService
    ) {
        this.criteria = {
            issued: null,
            fromDate: this.billingPeriodService.currentQuarterStartDate()
        };
    }

    search(): void {
        this.invoices = this.invoiceService.search({
            ...this.criteria,
            fromDate: this.billingPeriodService.formatDateValue(this.criteria.fromDate)
        }).pipe(
            map(invoices => invoices.map(invoice => ({
                ...invoice,
                issued: invoice.emissionDate != null
            })))
        );
    }

    create(): void {
        this.dialog.open(SelectInvoiceCreationSourceDialogComponent, {width: '460px'})
            .afterClosed()
            .subscribe((source?: InvoiceCreationSource) => this.openCreationDialog(source));
    }

    read(invoice: Invoice): void {
        if (invoice.id) {
            this.invoice = this.invoiceService.read(invoice.id);
        }
    }

    update(invoice: Invoice): void {
        this.invoiceService.read(invoice.id).subscribe(fullInvoice => {
            if (fullInvoice.engagement) {
                this.warnEngagementInvoiceUpdate();
            } else {
                this.dialog.open(InvoiceUpdatingDialogComponent, {width: '720px', data: fullInvoice})
                    .afterClosed()
                    .subscribe((reference?: string) => this.setEngagementReferenceAndSearch(reference));
            }
        });
    }

    delete(invoice: Invoice): void {
        this.invoiceService.delete(invoice.id).subscribe(() => this.search());
    }

    readonly fileAction = (invoice: Invoice) => {
        if (!invoice.emissionDate || !this.auth.untilOperator()) return undefined;
        if (invoice.fileReference) {
            const format = documentFormat(invoice.fileReference);
            const filename = invoice.fileReference.split('/').pop();
            return {icon: format?.icon ?? 'attach_file', label: (format?.previewType ? 'Ver ' : 'Descargar ') + filename};
        }
        if (!this.uploading) {
            return {icon: 'upload_file', label: 'Subir documento original'};
        }
        return undefined;
    };

    openFile(invoice: Invoice, input: HTMLInputElement): void {
        if (!this.fileAction(invoice)) return;
        if (invoice.fileReference) {
            this.invoiceService.openContent(invoice).subscribe();
            return;
        }
        this.selectedInvoice = invoice;
        input.value = '';
        input.click();
    }

    uploadOriginal(input: HTMLInputElement): void {
        const file = input.files?.[0];
        const invoice = this.selectedInvoice;
        this.selectedInvoice = undefined;
        if (!file || !invoice || invoice.fileReference || !this.fileAction(invoice)) return;
        if (!/\.pdf$/i.test(file.name) || !file.size || file.size > 25 * 1024 * 1024) {
            this.snackBar.open('Selecciona un PDF de hasta 25 MB.', 'Cerrar');
            return;
        }
        this.uploading = true;
        this.dialog.open(CancelYesDialogComponent, {
            data: {
                title: 'Subir documento original',
                message: `¿Archivar «${file.name}» como original de la factura ${invoice.series}-${invoice.number}? ` +
                    'Una vez archivado, no se podrá sustituir.'
            }
        }).afterClosed().pipe(
            filter(confirmed => confirmed === true),
            switchMap(() => this.invoiceService.uploadOriginal(invoice.id, file)),
            finalize(() => this.uploading = false)
        ).subscribe(() => this.search());
    }

    print(invoice: Invoice): void {
        this.invoiceService.print(invoice.id).subscribe();
    }

    run(invoice: Invoice): void {
        const waitingDialogRef = this.dialog.open(WaitingDialogComponent, {
            disableClose: true,
            width: '360px',
            data: {
                title: 'Emitiendo factura',
                message: 'Procesando...'
            }
        });
        this.invoiceService.emission(invoice.id)
            .pipe(finalize(() => waitingDialogRef.close()))
            .subscribe(() => {
                this.setEngagementReferenceAndSearch(invoice.engagement?.id?.substring(0, 4));
            });
    }

    private warnEngagementInvoiceUpdate(): void {
        this.dialog.open(WarningDialogComponent, {
            data: {
                title: 'Factura con hoja de encargo',
                message: 'Modificar una factura suelta asociada a una Hoja de Encargo puede crear inconsistencias.' +
                    ' Es mejor eliminar todas las facturas proformas y volver a crearlas desde la hoja de encargo.'
            }
        });
    }

    private openCreationDialog(source?: InvoiceCreationSource): void {
        if (source === 'manual') {
            this.dialog.open(InvoiceCreationDialogComponent, {width: '720px'})
                .afterClosed()
                .subscribe((reference?: string) => this.setEngagementReferenceAndSearch(reference));
        }
        if (source === 'engagement') {
            this.dialog.open(InvoiceFromEngagementDialogComponent, {width: '720px'})
                .afterClosed()
                .subscribe((reference?: string) => this.setEngagementReferenceAndSearch(reference));
        }
        if (source === 'rectification') {
            this.dialog.open(InvoiceRectificationDialogComponent, {width: '720px'})
                .afterClosed()
                .subscribe(result => {
                    if (result) {
                        this.search();
                    }
                });
        }
        if (source === 'manualRectification') {
            this.dialog.open(InvoiceManualRectificationDialogComponent, {width: '720px'})
                .afterClosed()
                .subscribe(result => {
                    if (result) {
                        this.search();
                    }
                });
        }
    }

    private setEngagementReferenceAndSearch(reference: string | undefined): void {
        this.criteria.client = undefined;
        this.criteria.engagementId = reference;
        this.search();
    }
}
