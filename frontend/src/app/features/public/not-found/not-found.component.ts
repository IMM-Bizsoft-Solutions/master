import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="not-found-wrapper">
      <div class="not-found-card">
        <div class="error-code">404</div>
        <h1>Page Not Found</h1>
        <p>The page you are looking for does not exist or has been moved.</p>
        <a routerLink="/" class="grn-btn">Go to Home</a>
      </div>
    </div>
  `,
  styles: [`
    .not-found-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #e0f5e1 0%, #ffffff 50%, #e0f5e1 100%);
    }
    .not-found-card {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: var(--radius10);
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      max-width: 480px;
    }
    .error-code {
      font-size: 6rem;
      font-weight: 800;
      color: var(--titleGrn);
      line-height: 1;
      margin-bottom: 0.5rem;
    }
    .not-found-card h1 {
      color: var(--titleGrn);
      font-size: 1.5rem;
      margin: 0 0 0.5rem;
    }
    .not-found-card p {
      color: var(--content);
      margin-bottom: 2rem;
    }
    .not-found-card a {
      display: inline-block;
      padding: 0.75rem 2rem;
      border-radius: var(--radius10);
      text-decoration: none;
      font-weight: 600;
    }
  `]
})
export class NotFoundComponent {}
