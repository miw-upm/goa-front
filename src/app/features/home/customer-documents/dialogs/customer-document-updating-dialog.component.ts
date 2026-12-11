import {Component, Inject} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {finalize} from 'rxjs';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {CustomerDocument} from '../customer-document.model';
import {CustomerDocumentService} from '../customer-document.service';

@Component({
    standalone: true,
    imports: [MatDialogModule, MatButtonModule, FormFieldComponent, FormTextareaComponent],
    templateUrl: './customer-document-updating-dialog.component.html'
})
export class CustomerDocumentUpdatingDialogComponent {
    title: string;
    summary: string;
    saving = false;

    constructor(@Inject(MAT_DIALOG_DATA) private readonly document: CustomerDocument,
                private readonly service: CustomerDocumentService,
                private readonly dialog: MatDialogRef<CustomerDocumentUpdatingDialogComponent>) {
        this.title = document.title;
        this.summary = document.summary;
    }

    get canSave(): boolean {
        return !this.saving && !!this.title?.trim() && !!this.summary?.trim();
    }

    save(): void {
        if (!this.canSave) return;
        this.saving = true;
        this.service.update(this.document.id, this.title, this.summary)
            .pipe(finalize(() => this.saving = false))
            .subscribe({next: () => this.dialog.close(true), error: () => {}});
    }
}
