import {Component} from "@angular/core";
import {FormsModule} from "@angular/forms";
import {MatDialog} from "@angular/material/dialog";
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {MatSlideToggle} from "@angular/material/slide-toggle";
import {Observable, of} from "rxjs";

import {AuthService} from "@core/auth/auth.service";
import {CrudComponent} from "@shared/ui/crud/crud.component";
import {TitleComponent} from "@shared/ui/title/title.component";
import {FilterInputComponent} from "@shared/ui/inputs/filters/filter-input.component";
import {TypeToConfirmDialogComponent} from "@shared/ui/dialogs/type-to-confirm-dialog.component";
import {AccessLink} from "@features/shared/models/access-link.model";

import {AccessLinkService} from "../access-link.service";
import {AccessLinkFindCriteria} from "../access-link-find-criteria.model";
import {ACCESS_LINKS_COLUMNS} from "./access-links-columns.config";

@Component({
    standalone: true,
    imports: [FormsModule, MatSlideToggle, FilterInputComponent, TitleComponent, CrudComponent],
    templateUrl: 'access-links.component.html'
})
export class AccessLinksComponent {
    title = 'Access Links';
    criteria: AccessLinkFindCriteria;

    accessLinks: Observable<AccessLink[]> = of([]);
    accessLink: Observable<any>;
    columns = ACCESS_LINKS_COLUMNS;

    constructor(private readonly dialog: MatDialog, private readonly accessLinkService: AccessLinkService,
                readonly auth: AuthService) {
        this.resetSearch();
        this.accessLinkService.expiredDeleted$.pipe(takeUntilDestroyed()).subscribe(() => this.search());
    }

    resetSearch(): void {
        this.criteria = {expired: false, client: undefined, scope: undefined};
    }

    search(): void {
        this.accessLinks = this.accessLinkService.search(this.criteria);
    }

    delete(accessLink: AccessLink) {
        if (accessLink.lastUsedAt) {
            this.dialog.open(TypeToConfirmDialogComponent, {
                data: {
                    title: 'Confirmar eliminación',
                    message: 'Este enlace ya ha sido usado. ¿Está seguro que desea eliminarlo?',
                    expectedText: 'ELIMINAR'
                }
            }).afterClosed().subscribe(result => {
                if (result) {
                    this.accessLinkService.delete(accessLink.id).subscribe(
                        () => this.search()
                    );
                }
            });
        } else {
            this.accessLinkService.delete(accessLink.id).subscribe(
                () => this.search()
            );
        }
    }

    read(accessLink: AccessLink): void {
        this.accessLink = this.accessLinkService.read(accessLink.id);
    }

}
