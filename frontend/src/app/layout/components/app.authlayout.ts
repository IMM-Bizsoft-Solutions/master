import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppConfigurator } from './app.configurator';
import { LayoutService } from '../service/layout.service';

@Component({
    selector: 'auth-layout',
    standalone: true,
    imports: [CommonModule, RouterModule, AppConfigurator],
    template: `
        <div class="auth-layout-wrapper">
            <header class="auth-header">
                <div class="auth-logo">
                    <h1>Master Module</h1>
                </div>
            </header>
            <main class="auth-content">
                <router-outlet></router-outlet>
            </main>
        </div>
        <button class="layout-config-button config-link" (click)="layoutService.toggleConfigSidebar()">
            <i class="pi pi-cog"></i>
        </button>
        <app-configurator location="landing" />
    `,
    styles: [`
        .auth-layout-wrapper {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            background: linear-gradient(135deg, #e0f5e1 0%, #ffffff 50%, #e0f5e1 100%);
        }
        .auth-header {
            padding: 1.5rem 2rem;
            background: #115500;
            color: white;
        }
        .auth-logo h1 {
            margin: 0;
            font-size: 1.5rem;
            font-weight: 600;
        }
        .auth-content {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
        }
    `]
})
export class AuthLayout {
    layoutService: LayoutService = inject(LayoutService);
}
