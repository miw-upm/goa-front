import {NgOptimizedImage} from '@angular/common';
import {Component, DestroyRef, OnInit, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatCard, MatCardAvatar, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatProgressSpinner} from '@angular/material/progress-spinner';
import {ActivatedRoute} from '@angular/router';

import {ENDPOINTS} from '@core/api/endpoints';
import {FormSubmitComponent} from '@shared/ui/inputs/forms/form-submit.component';
import {EngagementBudgetView} from '../engagement-budget-view.model';
import {ReadEngagementLetterService} from '../read-engagement-letter.service';

@Component({
    standalone: true,
    selector: 'app-read-engagement-letter',
    templateUrl: './read-engagement-letter.component.html',
    imports: [
        MatCard,
        MatCardAvatar,
        MatCardContent,
        MatCardHeader,
        MatCardTitle,
        MatProgressSpinner,
        NgOptimizedImage,
        FormSubmitComponent
    ]
})
export class ReadEngagementLetterComponent implements OnInit {
    readonly companyLogoUrl = ENDPOINTS.companyProfile.logo;
    readonly budget = signal<EngagementBudgetView | null>(null);
    readonly loadError = signal(false);

    constructor(
        private readonly route: ActivatedRoute,
        private readonly destroyRef: DestroyRef,
        private readonly readEngagementLetterService: ReadEngagementLetterService
    ) {
    }

    ngOnInit(): void {
        const {urlId, token} = this.route.snapshot.params;
        this.readEngagementLetterService.readBudget(urlId, token)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: budget => this.budget.set(budget),
                error: () => this.loadError.set(true)
            });
    }

    onDownload(button: FormSubmitComponent): void {
        const {urlId, token} = this.route.snapshot.params;
        this.readEngagementLetterService
            .downloadDocument(urlId, token)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => button.markSuccess('Descarga del PDF iniciada.'),
                error: () => button.markError('No se pudo descargar el PDF. Inténtelo de nuevo.')
            });
    }
}
