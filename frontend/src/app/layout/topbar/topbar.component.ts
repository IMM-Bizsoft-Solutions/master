import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="topbar">
      <h1 class="topbar-title">Master Module</h1>
      <div class="topbar-right">
        <span class="topbar-user">Admin User</span>
        <div class="topbar-avatar">AU</div>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      background: white;
      border-bottom: 1px solid #e5e7eb;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .topbar-title {
      font-size: 20px;
      font-weight: 600;
      color: #68965E;
      margin: 0;
    }
    .topbar-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .topbar-user {
      font-size: 14px;
      color: #6b7280;
    }
    .topbar-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #34c215;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 500;
    }
  `]
})
export class TopbarComponent {}
