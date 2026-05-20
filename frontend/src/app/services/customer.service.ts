import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Customer, CustomerFormData } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private apiUrl = 'http://localhost:8000/api/customers';
  private http = inject(HttpClient);

  getAll(): Observable<Customer[]> {
    return this.http.get<any>(this.apiUrl,{params:{key_group:'C'}}).pipe(
      map(res => res.result as Customer[])
    );
  }

  getAllVendor(): Observable<Customer[]>{
    return this.http.get<any>(this.apiUrl,{params:{key_group:'V'}}).pipe(
      map(res => res.result as Customer[])
    )
  }

  getById(id: string): Observable<Customer> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(res => res.result as Customer)
    );
  }

  create(data: CustomerFormData): Observable<Customer> {
    return this.http.post<any>(this.apiUrl, data).pipe(
      map(res => res.result as Customer)
    );
  }

  update(id: string, data: CustomerFormData): Observable<Customer> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data).pipe(
      map(res => res.result as Customer)
    );
  }

  updateActive(id: string, active: string): Observable<Customer> {
    return this.http.patch<any>(`${this.apiUrl}/${id}/active?active=${active}`, {}).pipe(
      map(res => res.result as Customer)
    );
  }

  delete(id: string): Observable<{ status: string; message: string }> {
    return this.http.delete<{ status: string; message: string }>(`${this.apiUrl}/${id}`);
  }
}
