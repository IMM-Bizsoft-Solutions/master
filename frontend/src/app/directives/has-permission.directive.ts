import { Directive, inject, input, TemplateRef, ViewContainerRef, effect } from '@angular/core';
import { AuthService } from '../services/auth.service';

@Directive({
  selector: '[appHasPermission]',
  standalone: true,
})
export class HasPermissionDirective {
  private authService = inject(AuthService);
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);

  readonly appHasPermission = input.required<string>();
  readonly appHasPermissionAction = input<'view' | 'write' | 'delete'>('view');

  constructor() {
    effect(() => {
      const featureCode = this.appHasPermission();
      const action = this.appHasPermissionAction();
      const hasPermission = this.authService.hasPermission(featureCode, action);
      this.viewContainer.clear();
      if (hasPermission) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}
