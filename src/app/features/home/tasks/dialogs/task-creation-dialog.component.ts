import {Component, inject} from '@angular/core';
import {AsyncPipe, formatDate} from '@angular/common';
import {Observable, of} from 'rxjs';
import {CustomerDocumentService} from '../../customer-documents/customer-document.service';
import {FormsModule} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {EngagementLetterSelectorComponent} from '@features/shared/ui/engagement-letter-selector.component';
import {MatInputModule} from '@angular/material/input';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {AppDateFieldComponent} from '@shared/ui/inputs/forms/data.component';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {priorities, Priority, priorityLabels, Task} from '../task.model';
import {followUpAssignees} from '../follow-up-assignees';
import {TaskService} from '../task.service';

@Component({
    standalone: true,
    imports: [AsyncPipe, FormsModule, MatButton, MatDialogModule, MatFormFieldModule, MatSelectModule,
        EngagementLetterSelectorComponent, MatInputModule, FormTextareaComponent, AppDateFieldComponent],
    templateUrl: './task-creation-dialog.component.html'
})
export class TaskCreationDialogComponent {
    readonly original = inject<Task>(MAT_DIALOG_DATA, {optional: true});
    readonly priorities = priorities;
    readonly priorityLabels = priorityLabels;
    priority: Priority = this.original?.priority ?? 'NORMAL';
    readonly assignees = followUpAssignees();
    assigneeMobile = this.original?.assignee.mobile ?? this.assignees.current.mobile;
    retainedCustomer = this.original?.engagement ? undefined : this.original?.customer;
    letter?: EngagementLetter = this.original?.engagement
        ? {
            id: this.original.engagement.id, owner: this.original.customer,
            legalProcedures: this.original.engagement.procedureTitles?.map(title => ({title}))
        } : undefined;
    type = this.original?.type ?? '';
    private readonly documents = inject(CustomerDocumentService);
    folder = this.original ? this.original.folder ?? '' : undefined;
    folders = this.customerId ? this.documents.findFolders(this.customerId) : of([]);
    task = this.original?.description ?? '';
    reviewDate = this.original?.reviewDate ? new Date(this.original.reviewDate + 'T00:00:00') : null;
    dueDate = this.original?.dueDate ? new Date(this.original.dueDate + 'T00:00:00') : null;
    saving = false;
    private readonly service = inject(TaskService);
    readonly types = this.service.findTypes();
    private readonly dialog = inject(MatDialogRef<TaskCreationDialogComponent>);
    private readonly dateTimeFormat = 'dd/MM/yyyy HH:mm';
    readonly originalClosure = this.original?.resolvedAt
        ? formatDate(this.original.resolvedAt, this.dateTimeFormat, 'en-US') : '';
    resolvedAt = this.originalClosure;
    readonly creationDate = this.original && formatDate(this.original.createdAt, this.dateTimeFormat, 'en-US');

    get valid(): boolean {
        return !this.saving && (!this.letter || (!!this.letter.id && !!this.letter.owner?.id && !this.letter.budgetOnly))
            && (!this.resolvedAt || Date.parse(this.closureInstant) >= Date.parse(this.original.createdAt))
            && !!this.type.trim() && !!this.task.trim()
            && !!this.reviewDate && Number.isFinite(this.reviewDate.getTime())
            && (!this.dueDate || this.dueDate >= this.reviewDate);
    }

    private get closureInstant(): string | undefined {
        if (!this.resolvedAt) return undefined;
        if (this.resolvedAt === this.originalClosure) return this.original.resolvedAt;
        const parts = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(this.resolvedAt);
        if (!parts) return undefined;
        const [, day, month, year, hour, minute] = parts;
        const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
        if (formatDate(date, this.dateTimeFormat, 'en-US') !== this.resolvedAt) return undefined;
        return this.resolvedAt === this.creationDate ? this.original.createdAt : date.toISOString();
    }

    hasOriginalAssignee(employees: { mobile: string }[] | null): boolean {
        return !!employees?.some(employee => employee.mobile === this.original?.assignee.mobile);
    }

    get customerId(): string | undefined {
        return this.letter?.owner?.id ?? this.retainedCustomer?.id;
    }

    get suggestedFolder(): string {
        const name = this.type.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
        return name === 'engagement-letters' ? '' : name;
    }

    selectLetter(letter?: EngagementLetter): void {
        const previous = this.customerId;
        this.letter = letter;
        this.retainedCustomer = undefined;
        if (previous !== this.customerId) {
            this.folder = undefined;
            this.folders = this.customerId ? this.documents.findFolders(this.customerId) : of([]);
        }
    }

    save(): void {
        if (!this.valid) return;
        this.saving = true;
        const fields = {
            customerId: this.customerId,
            folder: this.customerId ? (this.folder ?? this.suggestedFolder).trim() || null : null,
            engagementId: this.letter?.id,
            type: this.type.trim(),
            description: this.task.trim(),
            priority: this.priority,
            assigneeMobile: this.assigneeMobile,
            reviewDate: formatDate(this.reviewDate, 'yyyy-MM-dd', 'en-US'),
            dueDate: this.dueDate ? formatDate(this.dueDate, 'yyyy-MM-dd', 'en-US') : undefined
        };
        const request: Observable<unknown> = this.original
            ? this.service.update(this.original.id, fields, this.closureInstant)
            : this.service.create(fields);
        request.subscribe({next: () => this.dialog.close(true), error: () => this.saving = false});
    }
}
