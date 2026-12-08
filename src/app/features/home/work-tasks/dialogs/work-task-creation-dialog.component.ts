import {Component, inject} from '@angular/core';
import {AsyncPipe, formatDate} from '@angular/common';
import {Observable} from 'rxjs';
import {FormsModule} from '@angular/forms';
import {MatIcon} from '@angular/material/icon';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {SearchByEngagementLetterComponent} from '@features/shared/ui/search-by-engagement-letter.component';
import {MatInputModule} from '@angular/material/input';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {AppDateFieldComponent} from '@shared/ui/inputs/forms/data.component';
import {EngagementLetter} from '../../engagement-letter/engagement-letter/models/engagement-letter.model';
import {priorities, Priority, priorityLabels, TaskRow} from '../../tasks/task.model';
import {followUpAssignees} from '../../tasks/follow-up-assignees';
import {TaskService} from '../../tasks/task.service';

@Component({
    standalone: true,
    imports: [AsyncPipe, FormsModule, MatButton, MatIconButton, MatIcon, MatDialogModule, MatFormFieldModule, MatSelectModule,
        SearchByEngagementLetterComponent, MatInputModule, FormTextareaComponent, AppDateFieldComponent],
    templateUrl: './work-task-creation-dialog.component.html'
})
export class WorkTaskCreationDialogComponent {
    private readonly service = inject(TaskService);
    private readonly dialog = inject(MatDialogRef<WorkTaskCreationDialogComponent>);
    readonly row = inject<TaskRow>(MAT_DIALOG_DATA, {optional: true});
    readonly original = this.row?.task;
    readonly types = this.service.findTypes();
    readonly priorities = priorities;
    readonly priorityLabels = priorityLabels;
    priority: Priority = this.original?.priority ?? 'NORMAL';
    readonly assignees = followUpAssignees();
    assigneeMobile = this.original?.assignee.mobile ?? this.assignees.current.mobile;
    retainedCustomer = this.original?.engagement ? undefined : this.original?.customer;
    letter?: EngagementLetter = this.original?.engagement
        ? {id: this.original.engagement.id, owner: this.original.customer,
            legalProcedures: this.original.engagement.procedureTitles?.map(title => ({title}))} : undefined;
    type = this.original?.type ?? '';
    task = this.original?.description ?? '';
    reviewDate = this.original?.reviewDate ? new Date(this.original.reviewDate + 'T00:00:00') : null;
    dueDate = this.original?.dueDate ? new Date(this.original.dueDate + 'T00:00:00') : null;
    private readonly dateTimeFormat = 'dd/MM/yyyy HH:mm';
    readonly originalClosure = this.original?.resolvedAt
        ? formatDate(this.original.resolvedAt, this.dateTimeFormat, 'en-US') : '';
    resolvedAt = this.originalClosure;
    readonly creationDate = this.original && formatDate(this.original.createdAt, this.dateTimeFormat, 'en-US');

    hasOriginalAssignee(employees: {mobile: string}[] | null): boolean {
        return !!employees?.some(employee => employee.mobile === this.original?.assignee.mobile);
    }

    clearAssociation(): void {
        this.letter = undefined;
        this.retainedCustomer = undefined;
    }
    saving = false;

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

    get valid(): boolean {
        return !this.saving && (!this.letter || (!!this.letter.id && !!this.letter.owner?.id && !this.letter.budgetOnly))
            && (!this.resolvedAt || Date.parse(this.closureInstant) >= Date.parse(this.original.createdAt))
            && !!this.type.trim() && !!this.task.trim()
            && !!this.reviewDate && Number.isFinite(this.reviewDate.getTime())
            && (!this.dueDate || this.dueDate >= this.reviewDate);
    }

    save(): void {
        if (!this.valid) return;
        this.saving = true;
        const fields = {
            customerId: this.letter?.owner?.id ?? this.retainedCustomer?.id, engagementId: this.letter?.id, type: this.type.trim(),
            description: this.task.trim(), priority: this.priority, assigneeMobile: this.assigneeMobile,
            reviewDate: formatDate(this.reviewDate, 'yyyy-MM-dd', 'en-US'),
            dueDate: this.dueDate ? formatDate(this.dueDate, 'yyyy-MM-dd', 'en-US') : undefined
        };
        const request: Observable<unknown> = this.row
            ? this.service.update(this.row.origin, fields, this.closureInstant)
            : this.service.create(fields);
        request.subscribe({next: () => this.dialog.close(true), error: () => this.saving = false});
    }
}
