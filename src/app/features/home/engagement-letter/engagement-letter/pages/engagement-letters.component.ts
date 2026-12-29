import {Component, OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {filter, finalize, Observable, of, switchMap} from 'rxjs';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute, Router} from '@angular/router';
import {MatButtonToggle, MatButtonToggleGroup} from '@angular/material/button-toggle';
import {ChatbotComponent} from '../../../chatbot/pages/chatbot.component';
import {documentFormat} from '../../../customer-documents/document-format';

import {SharedEngagementLetterService} from '@features/shared/services/shared-engagement-letter.service';
import {EngagementLetterService} from '../engagement-letter.service';
import {EngagementLetterFindCriteria} from '../models/engagement-letter-find-criteria.model';
import {EngagementLetter} from '../models/engagement-letter.model';
import {ENGAGEMENT_LETTERS_COLUMNS} from './engagement-letters-columns.config';
import {CrudComponent} from "@shared/ui/crud/crud.component";
import {FilterInputComponent} from "@shared/ui/inputs/filters/filter-input.component";
import {TitleComponent} from "@shared/ui/title/title.component";
import {AuthService} from "@core/auth/auth.service";
import {CancelYesDialogComponent} from "@shared/ui/dialogs/cancel-yes-dialog.component";
import {ClipboardToastDialogComponent} from "@shared/ui/dialogs/clipboard-toast-dialog.component";

@Component({
    standalone: true,
    providers: [EngagementLetterService],
    imports: [FormsModule, CrudComponent, FilterInputComponent, TitleComponent, MatButtonToggleGroup, MatButtonToggle],
    templateUrl: 'engagement-letters.component.html'
})
export class EngagementLettersComponent implements OnInit {
    title = 'Hojas de Encargo';
    engagementLetters: Observable<EngagementLetter[]> = of([]);
    engagementLetter: Observable<EngagementLetter>;
    columns = ENGAGEMENT_LETTERS_COLUMNS;
    printVisibility = false;
    createVisibility = false;
    updateVisibility = false;
    deleteVisibility = false;
    private selectedLetter?: EngagementLetter;
    private uploading = false;
    criteria: EngagementLetterFindCriteria = {opened: true};

    constructor(private readonly dialog: MatDialog, private readonly engagementLettersService: EngagementLetterService,
                private readonly sharedEngagementLetterService: SharedEngagementLetterService,
                private readonly router: Router, private readonly route: ActivatedRoute, auth: AuthService,
                private readonly snackBar: MatSnackBar) {
        this.printVisibility = auth.untilOperator();
        this.createVisibility = auth.untilManager();
        this.updateVisibility = auth.untilManager();
        this.deleteVisibility = auth.isAdmin();
    }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            const hasParams = Object.keys(params).length > 0;
            this.criteria = {
                opened: this.parseBoolean(params['opened'], hasParams ? null : true),
                budgetOnly: this.parseBoolean(params['budgetOnly'], null),
                id: params['id'] ?? params['reference'] ?? undefined,
                client: params['client'] ?? undefined,
                legalProcedureTitle: params['legalProcedureTitle'] ?? undefined
            };
            if (hasParams) {
                this.search();
            }
        });
    }

    search(): void {
        this.engagementLetters = this.engagementLettersService.search(this.criteria);
    }

    create(): void {
        this.router.navigate(['/home/engagement-letters/new'], {
            queryParams: this.buildQueryParams()
        });
    }

    update(engagement: EngagementLetter): void {
        this.router.navigate(['/home/engagement-letters', engagement.id, 'edit'], {
            queryParams: this.buildQueryParams()
        });
    }

    delete(engagement: EngagementLetter): void {
        this.dialog.open(CancelYesDialogComponent, {
            data: {
                title: 'Opción peligrosa!!!',
                message: '¿Estás seguro de eliminar esta Hoja de Encargo?\n\nSi es una Hoja antigua, podrían quedar conexiones rotas!!!'
            }
        }).afterClosed().subscribe(result => {
            if (result) {
                this.engagementLettersService.delete(engagement.id).subscribe(() => this.search());
            }
        });
    }

    read(engagement: EngagementLetter): void {
        this.engagementLetter = this.sharedEngagementLetterService.read(engagement.id);
    }

    readonly fileAction = (letter: EngagementLetter) => {
        if (letter.budgetOnly || !this.printVisibility) return undefined;
        if (letter.fileReference) {
            const format = documentFormat(letter.fileReference);
            const filename = letter.fileReference.split('/').pop();
            return {icon: format?.icon ?? 'attach_file', label: (format?.previewType ? 'Ver ' : 'Descargar ') + filename};
        }
        if (letter.signed && !this.uploading) {
            return {icon: 'upload_file', label: 'Subir documento original'};
        }
        return undefined;
    };

    openFile(letter: EngagementLetter, input: HTMLInputElement): void {
        if (!this.fileAction(letter)) return;
        if (letter.fileReference) {
            this.engagementLettersService.openContent(letter).subscribe();
            return;
        }
        this.selectedLetter = letter;
        input.value = '';
        input.click();
    }

    uploadOriginal(input: HTMLInputElement): void {
        const file = input.files?.[0];
        const letter = this.selectedLetter;
        this.selectedLetter = undefined;
        if (!file || !letter || letter.fileReference || !this.fileAction(letter)) return;
        if (!/\.pdf$/i.test(file.name) || !file.size || file.size > 25 * 1024 * 1024) {
            this.snackBar.open('Selecciona un PDF de hasta 25 MB.', 'Cerrar');
            return;
        }
        this.uploading = true;
        const customer = [letter.owner?.firstName, letter.owner?.familyName].filter(Boolean).join(' ');
        this.dialog.open(CancelYesDialogComponent, {
            data: {
                title: 'Subir documento original',
                message: `¿Archivar «${file.name}» en la hoja de ${customer} (${letter.legalProcedures[0].title})? ` +
                    'Una vez archivado, no se podrá sustituir.'
            }
        }).afterClosed().pipe(
            filter(confirmed => confirmed === true),
            switchMap(() => this.engagementLettersService.uploadOriginal(letter.id, file)),
            finalize(() => this.uploading = false)
        ).subscribe(() => this.search());
    }

    print(engagement: EngagementLetter): void {
        this.engagementLettersService.print(engagement.id).subscribe();
    }

    link(engagement: EngagementLetter): void {
        this.engagementLettersService.createAccessLink(engagement)
            .subscribe(link => this.copyAndNotify(link));
    }

    openAssistant(engagement: EngagementLetter): void {
        if (!engagement.id) {
            return;
        }

        this.dialog.open(ChatbotComponent, {
            data: {engagementLetterId: engagement.id},
            width: '960px',
            maxWidth: '96vw',
            height: '80vh',
            disableClose: true
        });
    }

    private copyAndNotify(link: string): void {
        navigator.clipboard.writeText(link);
        this.dialog.open(ClipboardToastDialogComponent, {
            data: 'Enlace copiado al portapapeles'
        });
    }

    private parseBoolean(value: string | undefined, defaultValue: boolean | null): boolean | null {
        if (value === 'true') return true;
        if (value === 'false') return false;
        if (value === 'null') return null;
        return defaultValue;
    }

    private buildQueryParams(): object {
        return {
            opened: this.criteria.opened,
            budgetOnly: this.criteria.budgetOnly,
            id: this.criteria.id ?? null,
            client: this.criteria.client ?? null,
            legalProcedureTitle: this.criteria.legalProcedureTitle ?? null
        };
    }
}
