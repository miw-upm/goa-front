import {AsyncPipe} from '@angular/common';
import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {finalize} from 'rxjs';
import {followUpAssignees} from '../follow-up-assignees';
import {Task} from '../task.model';
import {TaskService} from '../task.service';

@Component({
    standalone: true,
    imports: [AsyncPipe, FormsModule, MatButton, MatDialogModule, MatFormFieldModule, MatSelectModule],
    templateUrl: './task-assignee-dialog.component.html'
})
export class TaskAssigneeDialogComponent {
    readonly row = inject<Task>(MAT_DIALOG_DATA);
    readonly assignees = followUpAssignees();
    mobile = '';
    saving = false;
    private readonly service = inject(TaskService);
    private readonly dialog = inject(MatDialogRef<TaskAssigneeDialogComponent>);

    save(): void {
        if (this.saving || !this.mobile || this.mobile === this.row.assignee.mobile) return;
        this.saving = true;
        this.service.reassign(this.row.id, this.mobile).pipe(finalize(() => this.saving = false))
            .subscribe({
                next: () => this.dialog.close(true), error: () => {
                }
            });
    }
}
