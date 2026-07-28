import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WebApiService {
  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);
  private spinner = inject(NgxSpinnerService);
  /** Reference counter — spinner stays visible only while there are active requests */
  private activeRequests = 0;

  private showSpinner(): void {
    this.activeRequests++;
    if (this.activeRequests === 1) {
      this.spinner.show();
    }
  }

  private hideSpinner(): void {
    this.activeRequests = Math.max(0, this.activeRequests - 1);
    if (this.activeRequests === 0) {
      this.spinner.hide();
    }
  }

  async post<T>(url: string, data?: any): Promise<T> {
    this.showSpinner();
    try {
      return await this.http.post<T>(`${this.apiUrl}/${url}`, data).toPromise() as T;
    } finally {
      this.hideSpinner();
    }
  }

  async get<T>(url: string): Promise<T> {
    this.showSpinner();
    try {
      return await this.http.get<T>(`${this.apiUrl}/${url}`).toPromise() as T;
    } finally {
      this.hideSpinner();
    }
  }

  async put<T>(url: string, data?: any): Promise<T> {
    this.showSpinner();
    try {
      return await this.http.put<T>(`${this.apiUrl}/${url}`, data).toPromise() as T;
    } finally {
      this.hideSpinner();
    }
  }

  async patch<T>(url: string, data?: any): Promise<T> {
    this.showSpinner();
    try {
      return await this.http.patch<T>(`${this.apiUrl}/${url}`, data).toPromise() as T;
    } finally {
      this.hideSpinner();
    }
  }

  async delete<T>(url: string): Promise<T> {
    this.showSpinner();
    try {
      return await this.http.delete<T>(`${this.apiUrl}/${url}`).toPromise() as T;
    } finally {
      this.hideSpinner();
    }
  }

  postObserver<T>(url: string, data?: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}/${url}`, data);
  }

  getObserver<T>(url: string): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}/${url}`);
  }

  putObserver<T>(url: string, data?: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}/${url}`, data);
  }

  deleteObserver<T>(url: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}/${url}`);
  }
}
