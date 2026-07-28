import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TooltipModule } from 'primeng/tooltip';
import { TranslatePipe, TranslateModule } from '@ngx-translate/core';

interface DashboardTile {
  label: string;
  icon: string;
  routerLink: string[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, TooltipModule, TranslateModule],
  templateUrl: './dashboard.component.html',
  providers: [TranslatePipe],
  styles: [`
    .dashboard-tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 1.5rem 1rem;
      background: #f8faf8;
      border: 1px solid #e8f0e8;
      border-radius: var(--radius10);
      cursor: pointer;
      text-decoration: none;
      color: var(--titleGrn);
      transition: all 0.2s ease;
    }
    .dashboard-tile:hover {
      background: var(--titleGrn);
      color: #fff;
      border-color: var(--titleGrn);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(104, 150, 94, 0.3);
    }
  `]
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);

  userName: string = '';
  userEmail: string = '';
  tiles: DashboardTile[] = [];

  private readonly featureIconMap: Record<string, { label: string; icon: string }> = {
    LOV: { label: 'LOV', icon: 'pi pi-fw pi-list' },
    LEDGER: { label: 'Ledger', icon: 'pi pi-fw pi-book' },
    LEDGER_GROUP: { label: 'Ledger Group', icon: 'pi pi-fw pi-sitemap' },
    USER_ROLE: { label: 'User Role', icon: 'pi pi-fw pi-shield' },
    USER_MASTER: { label: 'User Master', icon: 'pi pi-fw pi-user' },
    SYSTEM_SETTING: { label: 'System Setting', icon: 'pi pi-fw pi-sliders-h' },
    ITEMS: { label: 'Product', icon: 'pi pi-fw pi-tag' },
    CUSTOMER: { label: 'Customer', icon: 'pi pi-fw pi-users' },
    VENDOR: { label: 'Vendor', icon: 'pi pi-fw pi-truck' },
  };

  ngOnInit() {
    const user = this.authService.user();
    this.userName = user?.first_name || user?.user_name || 'User';
    this.userEmail = user?.user_email || '';

    const perms = this.authService.permissions();
    this.tiles = perms
      .filter(p => p.view)
      .map(p => {
        const feature = this.featureIconMap[p.feature_code];
        const parts = p.feature_url.split('/').filter(Boolean);
        return {
          label: feature?.label || p.feature,
          icon: feature?.icon || 'pi pi-fw pi-file',
          routerLink: ['/', ...parts],
        };
      });
  }
}
