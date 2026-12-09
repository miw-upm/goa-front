import {Component, inject, OnDestroy} from '@angular/core';
import {AsyncPipe, DatePipe, formatDate} from '@angular/common';
import {MatIcon} from '@angular/material/icon';
import {FormsModule} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatButton} from '@angular/material/button';
import {MatCheckbox} from '@angular/material/checkbox';
import {MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {catchError, Observable, of, Subscription} from 'rxjs';
import {priorities, Priority, priorityLabels} from '../../tasks/task.model';
import {followUpAssignees} from '../../tasks/follow-up-assignees';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {AppDateFieldComponent} from '@shared/ui/inputs/forms/data.component';
import {FormSelectComponent} from '@shared/ui/inputs/forms/form-select.component';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {CALL_DIRECTIONS, CALL_REASONS, CallEngagement, CallUser, PhoneCall} from '../phone-call.model';
import {PhoneCallService} from '../phone-call.service';

@Component({
    standalone: true,
    imports: [FormsModule, AsyncPipe, MatSelectModule, MatDialogModule, MatButton, MatCheckbox, MatAutocompleteModule, MatFormFieldModule,
        MatInput, MatIcon, DatePipe, AppDateFieldComponent, FormFieldComponent, FormSelectComponent, FormTextareaComponent],
    templateUrl: './phone-call-creation-dialog.component.html'
})
export class PhoneCallCreationDialogComponent implements OnDestroy {
    readonly directions = CALL_DIRECTIONS;
    readonly reasons = CALL_REASONS;
    readonly directionKeys = of(Object.keys(CALL_DIRECTIONS));
    readonly reasonKeys = of(Object.keys(CALL_REASONS));
    mobile = '';
    name = '';
    summary = '';
    outcome = '';
    needsTask = false;
    task = '';
    readonly priorities = priorities;
    readonly priorityLabels = priorityLabels;
    priority: Priority = 'NORMAL';
    readonly assignees = followUpAssignees();
    assigneeMobile = this.assignees.current.mobile;
    reviewDate: Date | null = null;
    dueDate: Date | null = null;
    reason = '';
    direction = 'INCOMING';
    readonly pastCall = inject(MAT_DIALOG_DATA) === 'past';
    readonly openedAt = new Date();
    callDate: Date | null = this.openedAt;
    startTime = formatDate(this.openedAt, 'HH:mm', 'en-US');
    endTime = '';
    readonly timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    customer?: CallUser;
    recentCalls?: Observable<PhoneCall[] | 'error'>;
    matches: CallUser[] = [];
    engagements: CallEngagement[] = [];
    engagementIds = of<string[]>([]);
    engagementLabels: Record<string, string> = {};
    engagementId?: string;
    lookup: 'idle' | 'loading' | 'choose' | 'new' | 'selected' | 'error' = 'idle';
    saving = false;
    private lookupRequest?: Subscription;

    constructor(private readonly service: PhoneCallService,
                private readonly dialog: MatDialogRef<PhoneCallCreationDialogComponent>) {
    }

    get valid(): boolean {
        const identified = this.lookup === 'selected' && (this.engagements.length === 0 || !!this.engagementId);
        const newContact = this.lookup === 'new' && !!this.name.trim();
        return !this.saving && (identified || newContact) && /^(?:\d{9}|\+\d{8,15})$/.test(this.mobile)
            && !!this.reason && !!this.direction && !!this.summary.trim()
            && (!this.needsTask || (!!this.task.trim() && !!this.reviewDate && Number.isFinite(this.reviewDate.getTime())
                && (!this.dueDate || this.dueDate >= this.reviewDate)))
            && (!this.pastCall || this.validCallTimes());
    }

    private localTimestamp(time: string): number {
        const date = this.callDate;
        if (!date || !Number.isFinite(date.getTime()) || !this.timePattern.test(time)) return NaN;
        return Date.parse(formatDate(date, 'yyyy-MM-dd', 'en-US') + 'T' + time);
    }

    private validCallTimes(): boolean {
        const start = this.localTimestamp(this.startTime);
        const end = this.localTimestamp(this.endTime);
        return start <= end && end <= Date.now();
    }

    static open(dialog: MatDialog, mode: 'live' | 'past'): void {
        dialog.open(PhoneCallCreationDialogComponent, {data: mode, width: '940px', maxWidth: '96vw', disableClose: true});
    }

    readonly displayMobile = (user: CallUser): string => user?.mobile ?? '';

    ngOnDestroy(): void {
        this.lookupRequest?.unsubscribe();
    }

    changeMobile(mobile: string): void {
        this.lookupRequest?.unsubscribe();
        const stillNew = this.lookup === 'new' && mobile.includes(this.mobile);
        if (this.customer && this.reason === 'EXISTING_ENGAGEMENT') this.reason = '';
        this.mobile = mobile;
        this.customer = undefined;
        this.recentCalls = undefined;
        this.engagements = [];
        this.engagementId = undefined;
        this.matches = [];
        this.lookup = stillNew ? 'new' : 'idle';
    }

    search(): void {
        if (this.lookup !== 'idle' && this.lookup !== 'error') return;
        const mobile = this.mobile;
        if (!/^\+?\d{2,15}$/.test(mobile)) return;
        this.lookup = 'loading';
        this.lookupRequest = this.service.customers(mobile).subscribe({
            next: matches => {
                this.matches = matches;
                const exact = matches.find(user => user.mobile === mobile);
                if (exact) this.selectCustomer(exact);
                else this.lookup = matches.length ? 'choose' : 'new';
            },
            error: () => this.lookup = 'error'
        });
    }

    selectCustomer(customer: CallUser): void {
        this.lookupRequest?.unsubscribe();
        this.mobile = customer.mobile;
        this.customer = customer;
        this.recentCalls = this.service.recentCalls(customer.id).pipe(catchError(() => of('error' as const)));
        this.reason = 'EXISTING_ENGAGEMENT';
        this.matches = [];
        this.lookup = 'loading';
        this.lookupRequest = this.service.engagements(customer.id).subscribe({
            next: engagements => {
                this.engagements = engagements;
                this.engagementIds = of(engagements.map(letter => letter.id));
                this.engagementLabels = Object.fromEntries(engagements.map(letter =>
                    [letter.id, letter.procedureTitles.join(', ') + ' · ' + letter.id]));
                this.engagementId = engagements.length === 1 ? engagements[0].id : undefined;
                this.lookup = 'selected';
            },
            error: () => this.lookup = 'error'
        });
    }

    associateTask(enabled: boolean): void {
        this.needsTask = enabled;
        if (enabled) {
            if (!this.task.trim()) this.task = this.outcome.trim() || this.summary.trim();
            this.reviewDate ??= new Date();
        }
    }

    save(): void {
        if (!this.valid) return;
        this.saving = true;
        this.service.create({
            phoneNumber: this.mobile, contactName: this.customer ? undefined : this.name.trim(),
            engagementId: this.engagementId,
            occurredAt: (this.pastCall ? new Date(this.localTimestamp(this.startTime)) : this.openedAt).toISOString(),
            endedAt: this.pastCall ? new Date(this.localTimestamp(this.endTime)).toISOString() : undefined,
            direction: this.direction, reason: this.reason, summary: this.summary.trim(),
            outcome: this.outcome.trim() || undefined,
            task: this.needsTask ? {
                description: this.task.trim(),
                priority: this.priority,
                assigneeMobile: this.assigneeMobile || undefined,
                reviewDate: formatDate(this.reviewDate, 'yyyy-MM-dd', 'en-US'),
                dueDate: this.dueDate ? formatDate(this.dueDate, 'yyyy-MM-dd', 'en-US') : undefined
            } : undefined
        }).subscribe({
            next: () => this.dialog.close(true),
            error: () => {
                this.saving = false;
            }
        });
    }
}
