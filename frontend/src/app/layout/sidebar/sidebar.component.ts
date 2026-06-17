import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed()">
      <div class="sidebar-header">
        <span *ngIf="!collapsed()" class="sidebar-title">Master Module</span>
        <button class="sidebar-toggle" (click)="toggle()">
          <i class="pi pi-bars"></i>
        </button>
      </div>
      
      <nav class="sidebar-nav">
        <a routerLink="/app/user-role" class="sidebar-link">
          <i class="pi pi-users"></i>
          <span *ngIf="!collapsed()">Role</span>
        </a>
        <a routerLink="/app/ledgers" class="sidebar-link">
          <i class="pi pi-book"></i>
          <span *ngIf="!collapsed()">Ledger</span>
        </a>
        <a routerLink="/app/lov" class="sidebar-link">
          <i class="pi pi-list"></i>
          <span *ngIf="!collapsed()">LOV</span>
        </a>
      </nav>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 250px;
      background: white;
      border-right: 1px solid #e5e7eb;
      display: flex;
      flex-direction: column;
      transition: width 0.3s ease;
      height: 100vh;
    }
    .sidebar.collapsed {
      width: 60px;
    }
    .sidebar-header {
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .sidebar-title {
      font-weight: 600;
      color: #68965E;
      white-space: nowrap;
    }
    .sidebar-toggle {
      background: none;
      border: none;
      padding: 8px;
      cursor: pointer;
      border-radius: 4px;
    }
    .sidebar-toggle:hover {
      background: #f3f4f6;
    }
    .sidebar-nav {
      flex: 1;
      padding: 16px 0;
      overflow-y: auto;
    }
    .sidebar-link {
      display: flex;
      align-items: center;
      padding: 12px 16px;
      color: #374151;
      text-decoration: none;
      transition: all 0.2s;
    }
    .sidebar-link:hover {
      background: #e0f5e1;
      color: #34c215;
    }
    .sidebar-link i {
      width: 24px;
    }
    .collapsed .sidebar-link {
      justify-content: center;
    }
  `]
})
export class SidebarComponent {
  collapsed = signal(false);

  toggle(): void {
    this.collapsed.update(v => !v);
  }
}
