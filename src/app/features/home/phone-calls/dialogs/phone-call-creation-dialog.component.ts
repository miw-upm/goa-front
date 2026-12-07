import {Component, OnDestroy} from '@angular/core';
import {formatDate} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatButton} from '@angular/material/button';
import {MatDialog, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {of, Subscription} from 'rxjs';
import {FormFieldComponent} from '@shared/ui/inputs/forms/form-field.component';
import {AppDateFieldComponent} from '@shared/ui/inputs/forms/data.component';
import {FormSelectComponent} from '@shared/ui/inputs/forms/form-select.component';
import {FormTextareaComponent} from '@shared/ui/inputs/forms/form-textarea.component';
import {CALL_DIRECTIONS, CALL_REASONS, CallEngagement, CallUser} from '../phone-call.model';
import {PhoneCallService} from '../phone-call.service';

@Component({
    standalone: true,
    imports: [FormsModule, MatDialogModule, MatButton, MatAutocompleteModule, MatFormFieldModule,
        MatInput, AppDateFieldComponent, FormFieldComponent, FormSelectComponent, FormTextareaComponent],
    templateUrl: './phone-call-creation-dialog.component.html'
})
export class PhoneCallCreationDialogComponent implements OnDestroy {
    static open(dialog: MatDialog): void {
        dialog.open(PhoneCallCreationDialogComponent, {width: '940px', maxWidth: '96vw', disableClose: true});
    }

    readonly directions = CALL_DIRECTIONS;
    readonly reasons = CALL_REASONS;
    readonly directionKeys = of(Object.keys(CALL_DIRECTIONS));
    readonly reasonKeys = of(Object.keys(CALL_REASONS));
    readonly displayMobile = (user: CallUser): string => user?.mobile ?? '';
    mobile = '';
    name = '';
    summary = '';
    outcome = '';
    reason = '';
    direction = 'INCOMING';
    callDate: Date | null = new Date();
    callTime = formatDate(this.callDate, 'HH:mm', 'en-US');
    readonly timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    customer?: CallUser;
    matches: CallUser[] = [];
    engagements: CallEngagement[] = [];
    engagementIds = of<string[]>([]);
    engagementLabels: Record<string, string> = {};
    engagementId?: string;
    lookup: 'idle' | 'loading' | 'choose' | 'new' | 'selected' | 'error' = 'idle';
    saving = false;
    private lookupRequest?: Subscription;

    constructor(private readonly service: PhoneCallService,
                private readonly dialog: MatDialogRef<PhoneCallCreationDialogComponent>) {}

    ngOnDestroy(): void {
        this.lookupRequest?.unsubscribe();
    }

    changeMobile(mobile: string): void {
        this.lookupRequest?.unsubscribe();
        const stillNew = this.lookup === 'new' && mobile.includes(this.mobile);
        if (this.customer && this.reason === 'EXISTING_ENGAGEMENT') this.reason = '';
        this.mobile = mobile;
        this.customer = undefined;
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

    get valid(): boolean {
        const identified = this.lookup === 'selected' && (this.engagements.length === 0 || !!this.engagementId);
        const newContact = this.lookup === 'new' && !!this.name.trim();
        return !this.saving && (identified || newContact) && /^(?:\d{9}|\+\d{8,15})$/.test(this.mobile)
            && !!this.reason && !!this.direction && !!this.summary.trim()
            && !!this.callDate && Number.isFinite(this.callDate.getTime()) && this.timePattern.test(this.callTime);
    }

    save(): void {
        if (!this.valid) return;
        this.saving = true;
        this.service.create({
            phoneNumber: this.mobile, contactName: this.customer ? undefined : this.name.trim(),
            customerId: this.customer?.id, engagementId: this.engagementId,
            occurredAt: formatDate(this.callDate, 'yyyy-MM-dd', 'en-US') + 'T' + this.callTime,
            direction: this.direction, reason: this.reason, summary: this.summary.trim(),
            outcome: this.outcome.trim() || undefined
        }).subscribe({
            next: () => this.dialog.close(true),
            error: () => { this.saving = false; }
        });
    }
}
