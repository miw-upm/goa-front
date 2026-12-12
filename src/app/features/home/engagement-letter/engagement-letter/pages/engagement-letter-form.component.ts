import {Component, OnInit, ViewEncapsulation} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {DatePipe} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';

import {MatFormField, MatLabel, MatSuffix} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatDialog} from '@angular/material/dialog';
import {MatCard, MatCardContent} from '@angular/material/card';
import {MatSlideToggle} from '@angular/material/slide-toggle';

import {CustomerSelectorComponent} from '@features/shared/ui/customer-selector.component';
import {SearchByCustomerComponent} from '@features/shared/ui/search-by-customer.component';


import {LegalProcedureTemplate} from '../../legal-procedure-templates/models/legal-procedure-template.model';

import {SharedEngagementLetterService} from '@features/shared/services/shared-engagement-letter.service';
import {EngagementLetterService} from '../engagement-letter.service';
import {EngagementLetter} from '../models/engagement-letter.model';
import {LegalProcedure} from '../models/legal-procedure.model';
import {LegalProcedureEditDialogComponent} from '../dialogs/legal-procedure-edit-dialog.component';
import {TitleComponent} from "@shared/ui/title/title.component";
import {
    SearchByLegalProcedureTemplateComponent
} from "@features/shared/ui/search-by-legal-procedure-template.component";
import {AppDateFieldComponent} from "@shared/ui/inputs/forms/data.component";
import {FormListComponent} from "@shared/ui/inputs/forms/form-list.component";
import {FormCustomerComponent} from "@shared/ui/inputs/forms/form-customer.component";
import {User} from "@features/shared/models/user.model";
import {WarningDialogComponent} from "@shared/ui/dialogs/warning-dialog.component";
import {CancelYesDialogComponent} from "@shared/ui/dialogs/cancel-yes-dialog.component";


@Component({
    standalone: true,
    selector: 'app-engagement-letter-form',
    providers: [DatePipe, EngagementLetterService],
    templateUrl: 'engagement-letter-form.component.html',
    styleUrls: ['engagement-letter-form.component.scss'],
    encapsulation: ViewEncapsulation.None,
    imports: [
        FormsModule,
        MatFormField,
        MatLabel,
        MatSuffix,
        MatInput,
        MatButton,
        MatIconButton,
        MatIcon,
        MatCard,
        MatCardContent,
        MatSlideToggle,
        TitleComponent,
        CustomerSelectorComponent,
        SearchByCustomerComponent,
        SearchByLegalProcedureTemplateComponent,
        AppDateFieldComponent,
        FormListComponent,
        FormCustomerComponent
    ],
})
export class EngagementLetterFormComponent implements OnInit {
    engagementLetter: EngagementLetter;
    title = 'Crear Hoja de Encargo';
    isEditMode = false;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly datePipe: DatePipe,
        private readonly engagementLetterService: EngagementLetterService,
        private readonly sharedEngagementLetterService: SharedEngagementLetterService,
        private readonly dialog: MatDialog
    ) {
        this.engagementLetter = this.createEmptyEngagementLetter();
    }

    get ownerAsArray(): User[] {
        return this.engagementLetter.owner ? [this.engagementLetter.owner] : [];
    }

    set ownerAsArray(list: User[]) {
        this.engagementLetter.owner = list[0];
    }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.title = 'Actualizar Hoja de Encargo';
            this.sharedEngagementLetterService.read(id).subscribe(data => {
                this.engagementLetter = {
                    ...data,
                    discounts: [...(data.discounts ?? [])],
                    lastUpdatedDate: data.lastUpdatedDate ? new Date(data.lastUpdatedDate) : undefined,
                    closingDate: data.closingDate ? new Date(data.closingDate) : undefined
                };
                if ((this.engagementLetter.acceptanceEngagements != null && this.engagementLetter.acceptanceEngagements.length > 0)) {
                    this.dialog.open(WarningDialogComponent, {
                        data: {title: 'Warning', message: 'Existen firmas en esta Hoja de Encargo'}
                    });
                }
            });
        }

    }

    save(): void {
        this.isEditMode ? this.update() : this.create();
    }

    create(): void {
        this.engagementLetterService.create(this.prepareForSend()).subscribe(engagementLetter => {
            this.navigateBack(this.resolveEngagementId(engagementLetter));
        });
    }

    update(): void {
        this.engagementLetterService.update(this.engagementLetter.id, this.prepareForSend()).subscribe(() => {
            this.navigateBack(this.engagementLetter.id);
        });
    }

    cancel(): void {
        this.router.navigate(['/home/engagement-letters'], {
            queryParamsHandling: 'preserve'
        });
    }

    removeAttachment(index: number): void {
        this.engagementLetter.attachments.splice(index, 1);
    }

    formatLastUpdated(): string {
        const date = this.engagementLetter.lastUpdatedDate;
        if (!date) return '—';
        const d = date instanceof Date ? date : new Date(date);
        return this.datePipe.transform(d, "d 'de' MMMM 'de' yyyy") ?? '—';
    }

    invalid(): boolean {
        return this.checkInvalid(this.engagementLetter.owner?.mobile) ||
            this.checkInvalid(this.engagementLetter.legalProcedures) ||
            !this.validDiscounts() ||
            (this.engagementLetter.acceptanceEngagements != null && this.engagementLetter.acceptanceEngagements.length > 0);
    }

    addAttachment(user: User): void {
        const alreadyInAttachments = this.engagementLetter.attachments.some(t => t.mobile === user.mobile);
        const isOwner = this.engagementLetter.owner?.mobile === user.mobile;
        if (!alreadyInAttachments && !isOwner) {
            this.engagementLetter.attachments.push(user);
        }
    }

    addProcedure(template: LegalProcedureTemplate): void {
        const title = (template?.title || '').trim();
        if (title && !this.engagementLetter.legalProcedures.some(proc => proc.title === title)) {
            this.engagementLetter.legalProcedures.push({
                title: template.title,
                budget: template.budget,
                vatIncluded: false,
                legalTasks: template.legalTasks?.map(task => task.title) ?? []
            });
        }
    }

    addPaymentMethod(): void {
        this.engagementLetter.paymentMethods.push({percentage: '', description: ''});
    }

    addDiscount(): void {
        this.engagementLetter.discounts = [...(this.engagementLetter.discounts ?? []), 0];
    }

    removeDiscount(index: number): void {
        this.engagementLetter.discounts = this.engagementLetter.discounts?.filter((_, position) => position !== index) ?? [];
    }

    removePaymentMethod(index: number): void {
        this.dialog.open(CancelYesDialogComponent, {
            data: {
                title: 'Eliminar método de pago',
                message: '¿Estás seguro de eliminar este método de pago?'
            }
        }).afterClosed().subscribe(result => {
            if (result) {
                this.engagementLetter.paymentMethods.splice(index, 1);
            }
        });
    }

    editLegalProcedureDialog(procedure: LegalProcedure): void {
        const index = this.engagementLetter.legalProcedures.indexOf(procedure);
        this.dialog.open(LegalProcedureEditDialogComponent, {
            data: procedure,
            width: '900px',
        }).afterClosed().subscribe((result: LegalProcedure | undefined) => {
            if (result && index !== -1) {
                this.engagementLetter.legalProcedures[index] = result;
            }
        });
    }

    protected removeAcceptance(i: number) {
        this.engagementLetter.acceptanceEngagements.splice(i, 1);
        this.engagementLetter.acceptanceEngagements = [
            ...this.engagementLetter.acceptanceEngagements
        ];
    }

    private prepareForSend(): EngagementLetter {
        return {
            ...this.engagementLetter,
            discounts: this.engagementLetter.discounts?.map(value => Number(value)) ?? [],
            lastUpdatedDate: this.formatDate(this.engagementLetter.lastUpdatedDate),
            closingDate: this.formatDate(this.engagementLetter.closingDate),
            legalProcedures: this.engagementLetter.legalProcedures.map(proc => ({
                ...proc,
                startDate: this.formatDate(proc.startDate),
                closingDate: this.formatDate(proc.closingDate)
            }))
        } as EngagementLetter;
    }

    private formatDate(date: Date | string | undefined | null): string | null {
        if (!date) return null;
        if (date instanceof Date) {
            return this.datePipe.transform(date, 'yyyy-MM-dd');
        }
        if (typeof date === 'string' && date.includes('T')) {
            return date.split('T')[0];
        }
        return date;
    }

    private checkInvalid(attr: string | number | null | undefined | object): boolean {
        return (
            attr === undefined ||
            attr === null ||
            (typeof attr === 'string' && attr.trim() === '') ||
            (typeof attr === 'number' && isNaN(attr)) ||
            (Array.isArray(attr) && attr.length === 0)
        );
    }

    private createEmptyEngagementLetter(): EngagementLetter {
        return {
            budgetOnly: true,
            discount: 0,
            discounts: [],
            attachments: [],
            legalProcedures: [],
            wetSignature: false,
            paymentMethods: [{description: 'Al finalizar el proceso', percentage: 'Resto'}]
        };
    }

    private navigateBack(id?: string): void {
        this.router.navigate(['/home/engagement-letters'], {
            queryParams: {id: id?.substring(0, 4), opened: true}
        });
    }

    private resolveEngagementId(response: EngagementLetter | string | null | undefined): string | undefined {
        if (typeof response === 'string') {
            return response;
        }
        return response?.id ?? this.engagementLetter.id;
    }

    private validDiscounts(): boolean {
        return (this.engagementLetter.discounts ?? [])
            .every(value => Number.isFinite(Number(value)) && Number(value) >= 0);
    }
}
