import { Component } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Masters Module';
  sidebarVisible: boolean = true;

  menuItems = [
    { label: 'Ledger', icon: 'pi pi-book', route: '/ledgers' },
    { label: 'Customer/Vendor', icon: 'pi pi-users', route: '/parties' },
    { label: 'Product/Item', icon: 'pi pi-box', route: '/items' }
  ];

  toggleSidebar() {
    this.sidebarVisible = !this.sidebarVisible;
  }
}