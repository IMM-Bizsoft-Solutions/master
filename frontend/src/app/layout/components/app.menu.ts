import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppMenuitem } from './app.menuitem';

@Component({
    selector: '[app-menu]',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
    `
})
export class AppMenu {
    model: any[] = [
        {
            label: 'Masters',
            icon: 'pi pi-fw pi-database',
            items: [
                { label: 'Ledger Master', icon: 'pi pi-fw pi-book', routerLink: ['/ledgers'] },
                { label: 'Customer Master', icon: 'pi pi-fw pi-users', routerLink: ['/customers'] },
                { label: 'Vendor Master', icon: 'pi pi-fw pi-truck', routerLink: ['/vendors'] },
                { label: 'Product/Item Master', icon: 'pi pi-fw pi-box', routerLink: ['/items'] },
                { label: 'LOV Master', icon: 'pi pi-fw pi-list', routerLink: ['/lov'] },
                { label: 'User Role Master', icon: 'pi pi-fw pi-shield', routerLink: ['/user-role'] },
                { label: 'User Master', icon: 'pi pi-fw pi-user', routerLink: ['/user-master'] }
            ]
        },
        { separator: true },
        {
            label: 'Account',
            icon: 'pi pi-fw pi-user',
            items: [
                { label: 'Login', icon: 'pi pi-fw pi-sign-in', routerLink: ['/auth/login'] }
            ]
        }
    ];
}
