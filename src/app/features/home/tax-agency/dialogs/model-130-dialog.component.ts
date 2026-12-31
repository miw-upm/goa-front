import {CurrencyPipe} from '@angular/common';
import {Component, Inject} from '@angular/core';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle
} from '@angular/material/dialog';
import {MatButton} from '@angular/material/button';

import {Model100, Model130} from '../models/model-130.model';

@Component({
    standalone: true,
    imports: [
        CurrencyPipe,
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatDialogClose,
        MatButton
    ],
    templateUrl: 'model-130-dialog.component.html'
})
export class Model130DialogComponent {
    readonly quarter: string;

    constructor(@Inject(MAT_DIALOG_DATA) public summary: Model100 | Model130) {
        this.quarter = 'quarter' in summary ? summary.quarter : '';
    }

    amount(value: number | string | undefined): number {
        return Number(value ?? 0);
    }
}

