import {Component, EventEmitter, Input, Output} from '@angular/core';
import {MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {SearchByEngagementLetterComponent} from './search-by-engagement-letter.component';
import {User} from '../models/user.model';
import {EngagementLetter} from '../../home/engagement-letter/engagement-letter/models/engagement-letter.model';

@Component({
    standalone: true,
    selector: 'app-engagement-letter-selector',
    imports: [MatIconButton, MatIcon, SearchByEngagementLetterComponent],
    templateUrl: './engagement-letter-selector.component.html'
})
export class EngagementLetterSelectorComponent {
    @Input() title = 'Hoja de Encargo';
    @Input() filter = false;
    @Input() budgetOnly?: boolean;
    @Input() customer?: User;
    @Input() letter?: EngagementLetter;
    @Output() letterChange = new EventEmitter<EngagementLetter | undefined>();
}
