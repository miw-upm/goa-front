import {Component} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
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
import {CustomerDocument} from '../customer-document.model';
import {CustomerDocumentService} from '../customer-document.service';
import {CustomerDocumentCreationUpdatingDialogComponent} from '../dialogs/customer-document-creation-updating-dialog.component';

@Component({
    standalone: true,
    imports: [TitleComponent, CustomerSelectorComponent, EngagementLetterSelectorComponent, FilterInputComponent, CrudComponent],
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
    customer?: User;
    letter?: EngagementLetter;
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
        {key: 'title', label: 'Título'},
        {key: 'displaySummary', label: 'Resumen'}
    ];

    constructor(private readonly service: CustomerDocumentService, readonly auth: AuthService,
                private readonly dialog: MatDialog) {}

    select(customer?: User): void {
        this.customer = customer;
        this.documents = of([]);
    }

    get canSearch(): boolean {
        return !!(this.customer?.id || this.letter?.id || this.title?.trim() || this.summary?.trim());
    }

    search(): void {
        if (!this.canSearch) {
            this.documents = of([]);
            return;
        }
        this.documents = this.service.find(this.customer?.id, this.title, this.summary, this.letter?.id).pipe(
            map(documents => documents.map(document => ({
                ...document,
                displayProcedures: document.engagement?.procedureTitles?.join(' · '),
                displaySummary: document.summary.replace(/\*\*(.+?)\*\*/gs, '$1')
            })))
        );
    }

    openForm(document?: CustomerDocument): void {
        this.dialog.open(CustomerDocumentCreationUpdatingDialogComponent, {
            data: {customer: this.customer, document}, disableClose: true, width: '650px'
        }).afterClosed().subscribe((saved?: CustomerDocument) => {
            if (!saved) return;
            if (!document) {
                if (this.letter?.id !== saved.engagement?.id) this.letter = undefined;
                this.select(saved.customer);
            }
            this.search();
        });
    }

    read({displaySummary, displayProcedures, ...document}: CustomerDocument & {displaySummary: string; displayProcedures?: string}): void {
        this.detail = of({...document, summary: displaySummary});
    }

    print(document: CustomerDocument): void {
        this.service.print(document.id).subscribe();
    }

    delete(document: CustomerDocument): void {
        if (this.auth.isAdmin()) {
            this.service.delete(document.id).subscribe({next: () => this.search(), error: () => {}});
        }
    }
}
