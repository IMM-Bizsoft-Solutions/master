// import { Component, AfterViewInit, OnDestroy, EventEmitter, Output } from '@angular/core';
// import { Router } from '@angular/router';
// import { AuthService } from '@/app-services/auth.service';
// import { environment } from 'src/environments/environment';
// import { MessageService } from 'primeng/api';
// import { PlanTypeService } from '@/app-services/plan-type.service';

// declare const google: any;

// @Component({
//     selector: 'app-google-sso-login',
//     standalone: false,
//     templateUrl: './google-sso-login.component.html',
//     styleUrls: ['./google-sso-login.component.scss']
// })
// export class GoogleSsoLoginComponent implements AfterViewInit, OnDestroy {
//     private clientId = environment.clientId;
//     @Output() openPayment = new EventEmitter<string>();

//     constructor(
//         private authService: AuthService,
//         private messageService: MessageService,
//         private router: Router,
//         private planservice: PlanTypeService
//     ) {}

//     // onOpenPayment(event: Event, planType?: any): void {
//     //     event.preventDefault();
//     //     planType = this.planservice.getPlanType();
//     //     console.log('plan get from pvt', planType);
//     //     this.openPayment.emit(planType);
//     // }

//     ngAfterViewInit(): void {
//         const signInDiv = document.getElementById('signinDiv');
//         if (!signInDiv) {
//             console.error('signinDiv element not found in template');
//             return;
//         }

//         google.accounts.id.initialize({
//             client_id: this.clientId,
//             ux_mode: 'popup',
//             callback: (res: any) => this.handleCredentialResponse(res)
//         });

//         google.accounts.id.renderButton(signInDiv, {
//             theme: 'outline',
//             size: 'large',
//             shape: 'pill'
//         });
//     }

//     private handleCredentialResponse(response: any): void {
//         try {
//             const payload = this.decodeJWTToken(response.credential);
//             if (!payload?.email || !payload?.sub) {
//                 console.error('Invalid Google response payload', payload);
//                 return;
//             }
//             localStorage.setItem('SSO', JSON.stringify(response.credential));
//             this.googleLogin(payload.email, payload.sub);
//         } catch (err) {
//             console.error('Error decoding Google token', err);
//         }
//     }

//     private decodeJWTToken(token: string): any {
//         try {
//             const base64Payload = token.split('.')[1];
//             const decodedPayload = atob(base64Payload.replace(/-/g, '+').replace(/_/g, '/'));
//             return JSON.parse(decodedPayload);
//         } catch {
//             throw new Error('Invalid JWT token format.');
//         }
//     }

//     private async googleLogin(email: string, oAuthID: string): Promise<void> {
//         const ssoUser = { emailId: email, oAuthID };

//         try {
//             const res: any = await this.authService.signIn(ssoUser);
//             if (res.status) {
//                 this.messageService.add({ severity: 'success', summary: 'Login Success' });
//                 if (res.returnUrl != '') this.router.navigate([res.returnUrl], { state: res.returnState });
//                 this.closeLoginWindow();
//                 // const planType = this.planservice.getPlanType();
//                 // this.openPayment.emit(planType);
//             } else {
//                 this.messageService.add({
//                     severity: 'error',
//                     summary: 'Login Failed',
//                     detail: res?.message || 'Invalid credentials'
//                 });
//             }
//         } catch (error) {
//             console.error('Error during Google login', error);
//         }
//     }

//     closeLoginWindow() {
//         this.authService.loginPop(false);
//     }
//     ngOnDestroy(): void {
//         // Optional cleanup for Google SDK
//         if (google?.accounts?.id?.cancel) {
//             google.accounts.id.cancel();
//         }
//     }
// }
