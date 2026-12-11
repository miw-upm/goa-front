import {Component, Inject} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {finalize} from 'rxjs';
import {User} from '@features/shared/models/user.model';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {EngagementLetterSelectorComponent} from '@features/shared/ui/engagement-letter-selector.component';
import {SearchByCustomerComponent} from '@features/shared/ui/search-by-customer.component';
import {FormCustomerComponent} from '@shared/ui/inputs/forms/form-customer.component';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {FormFileComponent} from '@shared/ui/inputs/forms/form-file.component';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {CustomerDocumentService} from '../customer-document.service';

@Component({
    standalone: true,
    imports: [MatDialogModule, MatButtonModule, SearchByCustomerComponent, EngagementLetterSelectorComponent, FormCustomerComponent,
        FormFieldComponent, FormTextareaComponent, FormFileComponent],
    templateUrl: './customer-document-creation-dialog.component.html'
})
export class CustomerDocumentCreationDialogComponent {
    letter?: EngagementLetter;
    title = '';
    summary = '';
    file?: File;
    saving = false;

    constructor(@Inject(MAT_DIALOG_DATA) public customer: User,
                private readonly service: CustomerDocumentService,
                private readonly dialog: MatDialogRef<CustomerDocumentCreationDialogComponent>) {}

    get canSave(): boolean {
        return !this.saving && !!(this.customer?.id && this.title?.trim() && this.summary?.trim() && this.file?.size);
    }

    save(): void {
        if (!this.canSave) return;
        this.saving = true;
        this.service.create(this.customer.id, this.title, this.summary, this.file, this.letter?.id)
            .pipe(finalize(() => this.saving = false))
            .subscribe({next: saved => this.dialog.close(saved), error: () => {}});
    }
}
