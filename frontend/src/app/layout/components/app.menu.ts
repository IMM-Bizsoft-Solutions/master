import { Component, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppMenuitem } from './app.menuitem';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: '[app-menu]',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index; trackBy: trackByFn">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
    `
})
export class AppMenu {
    private authService = inject(AuthService);

    menuItems: any[] = [];

    constructor() {
        effect(() => {
            this.authService.permissions();
            this.menuItems = this.authService.getMenuItems();
        });
    }

    get model(): any[] {
        return this.menuItems;
    }

    trackByFn(index: number, item: any): any {
        return item.label + (item.routerLink ? item.routerLink.join('/') : '');
    }
}
