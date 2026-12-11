import {Component, Inject} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {EngagementLetterSelectorComponent} from '@features/shared/ui/engagement-letter-selector.component';
import {SharedEngagementLetterService} from '@features/shared/services/shared-engagement-letter.service';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {finalize} from 'rxjs';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {CustomerDocument} from '../customer-document.model';
import {CustomerDocumentService} from '../customer-document.service';

@Component({
    standalone: true,
    imports: [MatDialogModule, MatButtonModule, EngagementLetterSelectorComponent, FormFieldComponent, FormTextareaComponent],
    templateUrl: './customer-document-updating-dialog.component.html'
})
export class CustomerDocumentUpdatingDialogComponent {
    letter?: EngagementLetter;
    title: string;
    summary: string;
    saving = false;

    constructor(@Inject(MAT_DIALOG_DATA) private readonly document: CustomerDocument,
                engagements: SharedEngagementLetterService,
                private readonly service: CustomerDocumentService,
                private readonly dialog: MatDialogRef<CustomerDocumentUpdatingDialogComponent>) {
        this.title = document.title;
        this.summary = document.summary;
        if (document.engagementId) {
            const original = {id: document.engagementId};
            this.letter = original;
            engagements.read(original.id).subscribe({
                next: letter => {
                    if (this.letter === original) this.letter = letter;
                },
                error: () => {}
            });
        }
    }

    get canSave(): boolean {
        return !this.saving && !!this.title?.trim() && !!this.summary?.trim();
    }

    save(): void {
        if (!this.canSave) return;
        this.saving = true;
        const engagementId = this.letter?.id === (this.document.engagementId ?? undefined) ? undefined : this.letter?.id ?? null;
        this.service.update(this.document.id, this.title, this.summary, engagementId)
            .pipe(finalize(() => this.saving = false))
            .subscribe({next: () => this.dialog.close(true), error: () => {}});
    }
}
