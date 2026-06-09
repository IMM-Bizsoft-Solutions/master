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
            label: 'Sales',
            icon: 'pi pi-fw pi-shopping-cart',
            items: [
                { label: 'Customer', icon: 'pi pi-fw pi-users', routerLink: ['/customers'] }
            ]
        },
        {
            label: 'Expenses',
            icon: 'pi pi-fw pi-wallet',
            items: [
                { label: 'Vendor', icon: 'pi pi-fw pi-truck', routerLink: ['/vendors'] }
            ]
        },
        {
            label: 'Chart of Accounts',
            icon: 'pi pi-fw pi-chart-bar',
            items: [
                { label: 'Ledger Group', icon: 'pi pi-fw pi-sitemap', routerLink: ['/ledger-groups'] },
                { label: 'Ledger', icon: 'pi pi-fw pi-book', routerLink: ['/ledgers'] }
            ]
        },
        {
            label: 'Inventory',
            icon: 'pi pi-fw pi-box',
            items: [
                { label: 'Product', icon: 'pi pi-fw pi-tag', routerLink: ['/items'] }
            ]
        },
        {
            label: 'User Management',
            icon: 'pi pi-fw pi-cog',
            items: [
                { label: 'LOV', icon: 'pi pi-fw pi-list', routerLink: ['/lov'] },
                { label: 'User Role', icon: 'pi pi-fw pi-shield', routerLink: ['/user-role'] },
                { label: 'User Master', icon: 'pi pi-fw pi-user', routerLink: ['/user-master'] },
                { label: 'System Setting', icon: 'pi pi-fw pi-sliders-h', routerLink: ['/system-setting'] }
            ]
        }
    ];
}
