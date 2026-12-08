import {Component, inject} from '@angular/core';
import {AsyncPipe, formatDate} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {SearchByEngagementLetterComponent} from '@features/shared/ui/search-by-engagement-letter.component';
import {MatInputModule} from '@angular/material/input';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {AppDateFieldComponent} from '@shared/ui/inputs/forms/data.component';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {priorities, Priority, priorityLabels} from '../../tasks/task.model';
import {followUpAssignees} from '../../tasks/follow-up-assignees';
import {TaskService} from '../../tasks/task.service';

@Component({
    standalone: true,
    imports: [AsyncPipe, FormsModule, MatButton, MatDialogModule, MatFormFieldModule, MatSelectModule,
        SearchByEngagementLetterComponent, MatInputModule, FormTextareaComponent, AppDateFieldComponent],
    templateUrl: './work-task-creation-dialog.component.html'
})
export class WorkTaskCreationDialogComponent {
    private readonly service = inject(TaskService);
    private readonly dialog = inject(MatDialogRef<WorkTaskCreationDialogComponent>);
    readonly types = this.service.findTypes();
    readonly priorities = priorities;
    readonly priorityLabels = priorityLabels;
    priority: Priority = 'NORMAL';
    readonly assignees = followUpAssignees();
    assigneeMobile = this.assignees.current.mobile;
    letter?: EngagementLetter;
    type = '';
    task = '';
    reviewDate: Date | null = null;
    dueDate: Date | null = null;
    saving = false;

    get valid(): boolean {
        return !this.saving && (!this.letter || (!!this.letter.id && !!this.letter.owner?.id && !this.letter.budgetOnly))
            && !!this.type.trim() && !!this.task.trim()
            && !!this.reviewDate && Number.isFinite(this.reviewDate.getTime())
            && (!this.dueDate || this.dueDate >= this.reviewDate);
    }

    save(): void {
        if (!this.valid) return;
        this.saving = true;
        this.service.create({
            customerId: this.letter?.owner?.id, engagementId: this.letter?.id, type: this.type.trim(),
                        description: this.task.trim(), priority: this.priority, assigneeMobile: this.assigneeMobile,
            reviewDate: formatDate(this.reviewDate, 'yyyy-MM-dd', 'en-US'),
            dueDate: this.dueDate ? formatDate(this.dueDate, 'yyyy-MM-dd', 'en-US') : undefined
        }).subscribe({next: () => this.dialog.close(true), error: () => this.saving = false});
    }
}
