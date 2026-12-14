import {Component, EventEmitter, Input, Output} from '@angular/core';
import {Observable, Subscription} from 'rxjs';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';

import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatSortModule} from '@angular/material/sort';
import {MatDialog} from '@angular/material/dialog';
import {MatMenuModule} from '@angular/material/menu';

import {CancelYesDialogComponent} from '@shared/ui/dialogs/cancel-yes-dialog.component';
import {TypeToConfirmDialogComponent} from '@shared/ui/dialogs/type-to-confirm-dialog.component';
import {ReadDetailDialogComponent} from "./read-detail-dialog.component";
import {CrudColumnConfig} from './crud-column.config';
import {DataCellComponent} from './data-cell.component';

@Component({
    standalone: true,
    selector: 'app-crud',
    templateUrl: 'crud.component.html',
    imports: [
        MatTableModule,
        MatSortModule,
        MatIconModule,
        MatButtonModule,
        MatMenuModule,
        DataCellComponent
    ],
})
export class CrudComponent {
    @Input() title = 'Gestión';
    @Input({required: true}) columns: CrudColumnConfig[];
    @Input() secureDelete = false;
    @Input() typeToDelete: string = null;

    @Input() createAction = true;
    @Input() readAction = true;
    @Input() updateAction = true;
    @Input() deleteAction = false;
    @Input() searchAction = true;

    @Input() fileAction?: (item: any) => {icon: string; label: string};
    @Output() openFile = new EventEmitter<any>();
    @Input() printAction = false;
    @Input() linkAction = false;
    @Input() runAction = false;
    @Input() jsonAction = false;

    @Input() cancelAction = false;

    @Output() create = new EventEmitter<any>();
    @Output() read = new EventEmitter<any>();
    @Output() update = new EventEmitter<any>();
    @Output() delete = new EventEmitter<any>();
    @Output() searchAll = new EventEmitter<any>();

    @Output() print = new EventEmitter<any>();
    @Output() link = new EventEmitter<any>();
    @Output() run = new EventEmitter<any>();
    @Output() json = new EventEmitter<any>();

    @Output() cancel = new EventEmitter<any>();

    dataSource = new MatTableDataSource<any>([]);

    private dataSub?: Subscription;
    private itemSub?: Subscription;

    constructor(private readonly dialog: MatDialog) {
    }

    get displayedColumns(): string[] {
        return [...this.columns.map(column => column.key), 'actions'];
    }

    @Input()
    set data(data$: Observable<any[]>) {
        this.dataSub?.unsubscribe();
        this.dataSub = data$.subscribe(data => {
            this.dataSource = new MatTableDataSource<any>(data);
        });
    }

    @Input()
    set item(item$: Observable<any> | undefined) {
        this.itemSub?.unsubscribe();
        if (!item$) return;
        this.itemSub = item$.subscribe(data => {
            this.dialog.open(ReadDetailDialogComponent, {
                data: {
                    title: `Detalles de ${this.title}`,
                    object: data
                }
            });
        });
    }

    onCreate(): void {
        this.create.emit();
    }

    onRead(item: any): void {
        this.read.emit(item);
    }

    onUpdate(item: any): void {
        this.update.emit(item);
    }

    onDelete(item: any): void {
        if (!this.secureDelete) {
            const ref = this.dialog.open(CancelYesDialogComponent, {
                disableClose: true,
                data: {
                    title: `Eliminar ${this.title}`,
                    message: '¿Estás seguro de que deseas eliminar este elemento?'
                }
            });
            ref.afterClosed().subscribe((confirmed: boolean) => {
                if (confirmed === true) {
                    this.delete.emit(item);
                }
            });
        } else {
            const confirmationText: string = this.typeToDelete ? item[this.typeToDelete] : 'ELIMINAR';
            this.dialog.open(TypeToConfirmDialogComponent, {
                disableClose: true,
                data: {
                    title: `Eliminar ${this.title}`,
                    message: 'Escribe el texto de confirmación para continuar.',
                    expectedText: confirmationText
                }
            }).afterClosed().subscribe((ok: boolean) => {
                if (ok === true) this.delete.emit(item);
            });
        }
    }

    onSearch(): void {
        this.searchAll.emit();
    }

    onPrint(item: any): void {
        this.print.emit(item);
    }

    onRun(item: any): void {
        this.run.emit(item);
    }

    onLink(item: any): void {
        this.link.emit(item);
    }

    onJson(): void {
        this.json.emit();
    }

    onCancel(item: any): void {
        this.cancel.emit(item);
    }
}
