import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AccordionModule } from 'primeng/accordion';
import { InputTextModule } from 'primeng/inputtext';
import { InputSwitchModule } from 'primeng/inputswitch';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { CardModule } from 'primeng/card';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-landing-main',
  standalone: true,
  imports: [CommonModule, FormsModule, AccordionModule, InputTextModule, InputSwitchModule, ButtonModule, AvatarModule, CardModule, TranslateModule],
  templateUrl: './landing-main.component.html',
  styleUrl: './landing-main.component.scss'
})
export class LandingMainComponent {
  isYearly = signal(false);

  prices = computed(() => ({
    standard: this.isYearly() ? 749 : 899,
    professional: this.isYearly() ? 1499 : 1799
  }));
}
