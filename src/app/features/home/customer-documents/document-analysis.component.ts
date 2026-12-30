import {Component, ElementRef, EventEmitter, inject, Input, Output, ViewChild} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatProgressBar} from '@angular/material/progress-bar';
import {MatSnackBar} from '@angular/material/snack-bar';
import {finalize} from 'rxjs';
import {AnalyzedDocument, DocumentAnalysis} from './customer-document.model';
import {CustomerDocumentService} from './customer-document.service';

@Component({
    standalone: true,
    selector: 'app-document-analysis',
    imports: [MatButton, MatIcon, MatProgressBar],
    templateUrl: './document-analysis.component.html'
})
export class DocumentAnalysisComponent {
    @ViewChild('pdf') private readonly pdf: ElementRef<HTMLInputElement>;
    @Input() showButton = true;
    @Output() analyzed = new EventEmitter<AnalyzedDocument>();
    private readonly service = inject(CustomerDocumentService);
    private readonly snackBar = inject(MatSnackBar);
    private readonly untilDestroyed = takeUntilDestroyed<DocumentAnalysis>();
    analyzing = false;

    select(): void {
        this.pdf.nativeElement.click();
    }

    analyze(input: HTMLInputElement): void {
        const file = input.files?.[0];
        input.value = '';
        if (!file || this.analyzing) return;
        if (!/\.pdf$/i.test(file.name) || !file.size || file.size > 4_500_000) {
            this.snackBar.open('Selecciona un PDF de hasta 4,5 MB.', 'Cerrar');
            return;
        }
        this.analyzing = true;
        this.service.analyze(file).pipe(this.untilDestroyed, finalize(() => this.analyzing = false)).subscribe({
            next: analysis => this.analyzed.emit({analysis, file}),
            error: () => {} // HttpViewBuilder displays the backend error.
        });
    }
}
