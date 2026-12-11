import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';

@Component({
    standalone: true,
    selector: 'app-form-file',
    imports: [MatButton, MatIconButton, MatIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './form-file.component.html'
})
export class FormFileComponent {
    @Input() label!: string;
    @Input() value?: File;
    @Input() accept = '';
    @Input() required = false;
    @Output() valueChange = new EventEmitter<File | undefined>();
}
