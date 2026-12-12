import {Component, Inject} from '@angular/core';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle
} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

import {UppercaseWordsPipe} from '@shared/pipes/uppercase-words.pipe';
import {DataCellComponent} from './data-cell.component';

@Component({
    standalone: true,
    templateUrl: 'read-detail-dialog.component.html',
    styles: [`app-data-cell2 { white-space: pre-line; }`],
    imports: [
        MatDialogContent, MatDialogActions, MatDialogTitle, MatDialogClose, MatButtonModule,
        UppercaseWordsPipe, DataCellComponent
    ]
})
export class ReadDetailDialogComponent {
    readonly keys: string[];

    constructor(@Inject(MAT_DIALOG_DATA) readonly data: {title: string; object: Record<string, unknown>}) {
        this.keys = Object.keys(data.object ?? {});
    }
}
