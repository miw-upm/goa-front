import {Component, inject} from '@angular/core';
import {AsyncPipe, formatDate} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {SearchByEngagementLetterComponent} from '@features/shared/ui/search-by-engagement-letter.component';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {AppDateFieldComponent} from '@shared/ui/inputs/forms/data.component';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {followUpAssignees} from '../../tasks/follow-up-assignees';
import {DocumentRequestService} from '../document-request.service';

@Component({
    standalone: true,
    imports: [AsyncPipe, FormsModule, MatButton, MatDialogModule, MatFormFieldModule, MatSelectModule,
        SearchByEngagementLetterComponent, FormFieldComponent, FormTextareaComponent, AppDateFieldComponent],
    templateUrl: './document-request-creation-dialog.component.html'
})
export class DocumentRequestCreationDialogComponent {
    private readonly service = inject(DocumentRequestService);
    private readonly dialog = inject(MatDialogRef<DocumentRequestCreationDialogComponent>);
    readonly assignees = followUpAssignees();
    assigneeMobile = this.assignees.current.mobile;
    letter?: EngagementLetter;
    documentName = '';
    requestedFrom = '';
    task = '';
    followUpDate: Date | null = null;
    dueDate: Date | null = null;
    saving = false;

    get valid(): boolean {
        return !this.saving && !!this.letter?.id && !!this.letter.owner?.id && !this.letter.budgetOnly
            && !!this.documentName.trim() && !!this.requestedFrom.trim() && !!this.task.trim()
            && !!this.followUpDate && Number.isFinite(this.followUpDate.getTime())
            && (!this.dueDate || this.dueDate >= this.followUpDate);
    }

    save(): void {
        if (!this.valid) return;
        this.saving = true;
        this.service.create({
            customerId: this.letter.owner.id, engagementId: this.letter.id, documentName: this.documentName.trim(),
            requestedFrom: this.requestedFrom.trim(), followUp: {
                task: this.task.trim(), assigneeMobile: this.assigneeMobile,
                followUpDate: formatDate(this.followUpDate, 'yyyy-MM-dd', 'en-US'),
                dueDate: this.dueDate ? formatDate(this.dueDate, 'yyyy-MM-dd', 'en-US') : undefined
            }
        }).subscribe({next: () => this.dialog.close(true), error: () => this.saving = false});
    }
}
