import {AsyncPipe} from '@angular/common';
import {Component, EventEmitter, inject, Input, Output} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatIconButton} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {Observable, of} from 'rxjs';
import {CustomerDocumentService} from './customer-document.service';

@Component({
    standalone: true,
    selector: 'app-customer-folder-selector',
    imports: [AsyncPipe, FormsModule, MatAutocompleteModule, MatFormFieldModule, MatInputModule, MatIconButton, MatIcon],
    templateUrl: './customer-folder-selector.component.html'
})
export class CustomerFolderSelectorComponent {
    private readonly documents = inject(CustomerDocumentService);
    @Input() value?: string;
    @Input() required = false;
    @Input() hint = '';
    @Output() valueChange = new EventEmitter<string>();
    folders: Observable<string[]> = of([]);
    disabled = true;
    filter = '';

    @Input() set customerId(id: string | undefined) {
        this.disabled = !id;
        this.filter = '';
        this.folders = id ? this.documents.findFolders(id) : of([]);
    }

    change(value: string): void {
        this.filter = value.trim().toLowerCase();
        this.valueChange.emit(value);
    }
}
