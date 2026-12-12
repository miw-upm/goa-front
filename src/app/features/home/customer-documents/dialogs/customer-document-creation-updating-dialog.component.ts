import {Component, Inject} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {finalize, map} from 'rxjs';
import {User} from '@features/shared/models/user.model';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {EngagementLetterSelectorComponent} from '@features/shared/ui/engagement-letter-selector.component';
import {CustomerSelectorComponent} from '@features/shared/ui/customer-selector.component';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {FormFileComponent} from '@shared/ui/inputs/forms/form-file.component';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {CustomerDocument} from '../customer-document.model';
import {CustomerDocumentService} from '../customer-document.service';

@Component({
    standalone: true,
    imports: [MatDialogModule, MatButtonModule, CustomerSelectorComponent, EngagementLetterSelectorComponent,
        FormFieldComponent, FormTextareaComponent, FormFileComponent],
    templateUrl: './customer-document-creation-updating-dialog.component.html'
})
export class CustomerDocumentCreationUpdatingDialogComponent {
    customer?: User;
    letter?: EngagementLetter;
    title: string;
    summary: string;
    file?: File;
    saving = false;

    constructor(@Inject(MAT_DIALOG_DATA) readonly data: {customer?: User; document?: CustomerDocument},
                private readonly service: CustomerDocumentService,
                private readonly dialog: MatDialogRef<CustomerDocumentCreationUpdatingDialogComponent>) {
        this.customer = data.customer;
        this.title = data.document?.title ?? '';
        this.summary = data.document?.summary ?? '';
        const engagement = data.document?.engagement;
        if (engagement) {
            this.letter = {
                id: engagement.id,
                owner: engagement.owner,
                legalProcedures: engagement.procedureTitles.map(title => ({title}))
            };
        }
    }

    get canSave(): boolean {
        return !this.saving && !!this.title?.trim() && !!this.summary?.trim()
            && !!(this.data.document || (this.customer?.id && this.file?.size));
    }

    save(): void {
        if (!this.canSave) return;
        this.saving = true;
        const document = this.data.document;
        const engagementId = this.letter?.id;
        const request = document
            ? this.service.update(document.id, this.title, this.summary,
                engagementId === document.engagement?.id ? undefined : engagementId ?? null).pipe(map(() => document))
            : this.service.create(this.customer.id, this.title, this.summary, this.file, engagementId);
        request.pipe(finalize(() => this.saving = false))
            .subscribe({next: saved => this.dialog.close(saved), error: () => {}});
    }
}
