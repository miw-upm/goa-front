import {Component, Inject, Optional} from '@angular/core';
import {AsyncPipe} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {Observable, of} from 'rxjs';
import {MatButton} from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle
} from '@angular/material/dialog';
import {MatIcon} from '@angular/material/icon';

import {CustomerSelectorComponent} from '@features/shared/ui/customer-selector.component';
import {User} from '@features/shared/models/user.model';
import {EngagementLetterSelectorComponent} from '@features/shared/ui/engagement-letter-selector.component';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {FormFileComponent} from '@shared/ui/inputs/forms/form-file.component';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {acceptedDocuments, documentFormat} from '../document-format';
import {CustomerDocument} from '../customer-document.model';
import {CustomerDocumentService} from '../customer-document.service';

@Component({
    standalone: true,
    imports: [
        AsyncPipe,
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatDialogClose,
        MatButton,
        MatIcon,
        CustomerSelectorComponent,
        EngagementLetterSelectorComponent,
        FormFieldComponent,
        FormTextareaComponent,
        FormFileComponent
    ],
    templateUrl: 'customer-document-creation-updating-dialog.component.html'
})
export class CustomerDocumentCreationUpdatingDialogComponent {
    title: string;
    readonly fixedFolder: boolean;
    document: Partial<CustomerDocument>;
    selectedEngagementLetter?: EngagementLetter;
    folders: Observable<string[]> = of([]);
    readonly acceptedDocuments = acceptedDocuments;
    file?: File;

    get invalidExtension(): boolean {
        return !!this.file && !documentFormat(this.file.name);
    }

    saving = false;

    constructor(
        private readonly customerDocumentService: CustomerDocumentService,
        private readonly dialogRef: MatDialogRef<CustomerDocumentCreationUpdatingDialogComponent>,
        @Optional() @Inject(MAT_DIALOG_DATA) data?: Partial<CustomerDocument>
    ) {
        this.title = data?.id ? 'Editar documento' : 'Nuevo documento';
        this.document = {title: '', summary: '', ...data};
        this.fixedFolder = this.isCreate() && !!data?.folder;
        if (this.isCreate() && !this.fixedFolder && data?.customer?.id) {
            this.folders = this.customerDocumentService.findFolders(data.customer.id);
        }
        const engagement = data?.engagement;
        if (engagement) {
            this.selectedEngagementLetter = {
                id: engagement.id,
                owner: engagement.owner,
                legalProcedures: engagement.procedureTitles?.map(title => ({title}))
            };
        }
    }

    selectCustomer(customer?: User): void {
        this.document.customer = customer;
        this.document.folder = undefined;
        this.selectedEngagementLetter = undefined;
        this.folders = customer?.id ? this.customerDocumentService.findFolders(customer.id) : of([]);
    }

    selectEngagementLetter(letter?: EngagementLetter): void {
        if (this.isCreate() && !this.document.customer && letter?.owner) {
            this.selectCustomer(letter.owner);
        }
        this.selectedEngagementLetter = letter;
    }

    isCreate(): boolean {
        return !this.document.id;
    }

    canSubmit(): boolean {
        return !this.saving && !!this.document.title?.trim() && !!this.document.summary?.trim()
            && (!this.isCreate() || (!!this.document.customer?.id && !!this.file?.size && !this.invalidExtension));
    }

    create(): void {
        if (!this.isCreate() || !this.canSubmit()) {
            return;
        }
        this.saving = true;
        const {customer, title, summary, folder} = this.document;
        this.customerDocumentService.create(customer.id, title, summary, this.file, this.selectedEngagementLetter?.id, folder)
            .subscribe({
                next: saved => this.dialogRef.close(saved),
                error: () => this.saving = false
            });
    }

    update(): void {
        if (this.isCreate() || !this.canSubmit()) {
            return;
        }
        this.saving = true;
        const {id, title, summary, engagement} = this.document;
        const selectedId = this.selectedEngagementLetter?.id;
        const engagementId = selectedId === engagement?.id ? undefined : selectedId ?? null;
        this.customerDocumentService.update(id, title, summary, engagementId)
            .subscribe({
                next: () => this.dialogRef.close(true),
                error: () => this.saving = false
            });
    }
}
