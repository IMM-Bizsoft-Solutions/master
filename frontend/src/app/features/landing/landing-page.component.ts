import { Component } from '@angular/core';
import { LandingHeaderComponent } from './landing-header/landing-header.component';
import { LandingMainComponent } from './landing-main/landing-main.component';
import { LandingCtaComponent } from './landing-cta/landing-cta.component';
import { LandingFooterComponent } from './landing-footer/landing-footer.component';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [LandingHeaderComponent, LandingMainComponent, LandingCtaComponent, LandingFooterComponent],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent {}
