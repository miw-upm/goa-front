import {Component, inject} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialog, MatDialogModule} from '@angular/material/dialog';
import {map, Observable, of} from 'rxjs';
import {AuthService} from '@core/auth/auth.service';
import {User} from '@features/shared/models/user.model';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {EngagementLetterSelectorComponent} from '@features/shared/ui/engagement-letter-selector.component';
import {CustomerSelectorComponent} from '@features/shared/ui/customer-selector.component';
import {CrudComponent} from '@shared/ui/crud/crud.component';
import {CrudColumnConfig} from '@shared/ui/crud/crud-column.config';
import {FilterInputComponent} from '@shared/ui/inputs/filters/filter-input.component';
import {TitleComponent} from '@shared/ui/title/title.component';
import {documentFormat} from '../document-format';
import {DocumentAnalysisComponent} from '../document-analysis.component';
import {AnalyzedDocument, CustomerDocument} from '../customer-document.model';
import {CustomerDocumentService} from '../customer-document.service';
import {CustomerDocumentCreationUpdatingDialogComponent} from '../dialogs/customer-document-creation-updating-dialog.component';

@Component({
    standalone: true,
    imports: [TitleComponent, CustomerSelectorComponent, EngagementLetterSelectorComponent, FilterInputComponent,
        CrudComponent, MatDialogModule, MatButton, DocumentAnalysisComponent],
    templateUrl: './customer-documents.component.html',
    styles: [`
        :host ::ng-deep .mat-column-displaySummary {
            flex-grow: 2;
        }

        .customer-filter {
            flex: 1 1 180px;
            min-width: 0;
            min-height: 78px;
        }
    `]
})
export class CustomerDocumentsComponent {
    readonly context = inject<Pick<CustomerDocument, 'customer' | 'engagement' | 'folder'>>(MAT_DIALOG_DATA, {optional: true});
    customer?: User;
    selectedEngagementLetter?: EngagementLetter;
    folder = '';
    title = '';
    summary = '';
    documents: Observable<CustomerDocument[]> = of([]);
    detail: Observable<CustomerDocument>;
    readonly columns: CrudColumnConfig[] = [
        {key: 'customer', label: 'Cliente', fields: ['customer.firstName', 'customer.familyName']},
        {
            key: 'engagement', label: 'Hoja de encargo',
            fieldsRef: ['engagement.id'],
            fieldsTitle: ['engagement.owner.firstName', 'engagement.owner.familyName'],
            fields: ['displayProcedures']
        },
        {key: 'displayFolder', label: 'Carpeta'},
        {key: 'title', label: 'Título'},
        {key: 'displaySummary', label: 'Resumen'}
    ];

    constructor(
        private readonly customerDocumentService: CustomerDocumentService,
        private readonly dialog: MatDialog,
        readonly auth: AuthService
    ) {
        if (this.context) {
            this.columns = this.columns.filter(column => column.key !== 'customer' && column.key !== 'displayFolder');
            this.customer = this.context.customer;
            this.folder = this.context.folder;
            this.search();
        }
    }

    select(customer?: User): void {
        if (this.customer?.id !== customer?.id) {
            this.folder = '';
        }
        this.customer = customer;
        this.documents = of([]);
    }

    get canSearch(): boolean {
        return !!(this.customer?.id || this.selectedEngagementLetter?.id || this.folder?.trim()
            || this.title?.trim() || this.summary?.trim());
    }

    search(): void {
        if (!this.canSearch) {
            this.documents = of([]);
            return;
        }
        this.documents = this.customerDocumentService.find(this.customer?.id, this.title, this.summary,
            this.selectedEngagementLetter?.id, this.folder, this.context ? true : undefined).pipe(
            map(documents => documents.map(document => ({
                ...document,
                displayFolder: document.folder ?? 'Raíz',
                displayProcedures: document.engagement?.procedureTitles?.join(' · '),
                displaySummary: document.summary.replace(/\*\*(.+?)\*\*/gs, '$1')
            })))
        );
    }

    create(preview?: AnalyzedDocument): void {
        const data = this.context ?? (preview ? {
            customer: this.customer ?? this.selectedEngagementLetter?.owner,
            letter: this.selectedEngagementLetter
        } : {customer: this.customer});
        this.dialog.open(CustomerDocumentCreationUpdatingDialogComponent, {
            width: '650px', disableClose: true, data: {...data, preview}
        }).afterClosed().subscribe((saved?: CustomerDocument) => {
            if (!saved) {
                return;
            }
            if (this.context) {
                this.search();
                return;
            }
            if (this.selectedEngagementLetter?.id !== saved.engagement?.id) {
                this.selectedEngagementLetter = undefined;
            }
            this.select(saved.customer);
            if (this.folder?.trim()) {
                this.folder = saved.folder ?? '';
            }
            this.search();
        });
    }

    update(document: CustomerDocument): void {
        this.dialog.open(CustomerDocumentCreationUpdatingDialogComponent, {
            width: '650px', disableClose: true, data: document
        }).afterClosed().subscribe(saved => {
            if (saved) {
                this.search();
            }
        });
    }

    read({displaySummary, displayProcedures, displayFolder, ...document}: CustomerDocument & {
        displaySummary: string; displayProcedures?: string; displayFolder: string
    }): void {
        this.detail = of({...document, summary: displaySummary});
    }

    readonly fileAction = (document: CustomerDocument) => {
        const format = documentFormat(document.fileReference);
        const filename = document.fileReference.split('/').pop();
        return {icon: format?.icon ?? 'attach_file', label: (format?.previewType ? 'Ver ' : 'Descargar ') + filename};
    };

    openContent(document: CustomerDocument): void {
        this.customerDocumentService.openContent(document).subscribe();
    }

    delete(document: CustomerDocument): void {
        if (this.auth.isAdmin()) {
            this.customerDocumentService.delete(document.id).subscribe({next: () => this.search(), error: () => {}});
        }
    }
}
