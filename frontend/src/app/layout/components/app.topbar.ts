import { Component, computed, ElementRef, HostListener, inject, model, signal, ViewChild } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { LayoutService } from '../service/layout.service';
import { AuthService } from '../../services/auth.service';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { RippleModule } from 'primeng/ripple';
import { BadgeModule } from 'primeng/badge';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { AvatarModule } from 'primeng/avatar';
import { FormsModule } from '@angular/forms';

@Component({
    selector: '[app-topbar]',
    standalone: true,
    imports: [RouterModule, CommonModule, FormsModule, StyleClassModule, InputTextModule, ButtonModule, IconFieldModule, InputIconModule, RippleModule, BadgeModule, OverlayBadgeModule, AvatarModule],
    templateUrl: './app.topbar.html'
})
export class AppTopbar {
    layoutService = inject(LayoutService);
    private authService = inject(AuthService);

    isDarkTheme = computed(() => this.layoutService.isDarkTheme());

    @ViewChild('menubutton') menuButton!: ElementRef;

    menuVisible = signal(false);

    toggleMenu() {
        this.menuVisible.update((v) => !v);
    }

    hideMenu() {
        this.menuVisible.set(false);
    }

    @HostListener('document:keydown.escape')
    onEscape() {
        this.hideMenu();
    }

    @HostListener('document:click', ['$event'])
    onClickOutside(event: Event) {
        const target = event.target as HTMLElement;
        if (!target.closest('.profile-item')) {
            this.hideMenu();
        }
    }

    onMenuButtonClick() {
        this.layoutService.onMenuToggle();
    }


    anchor() {
        this.layoutService.layoutState.update((state) => ({
            ...state,
            anchored: !state.anchored
        }));
    }

    async logout() {
        this.hideMenu();
        await this.authService.logout();
    }
}
