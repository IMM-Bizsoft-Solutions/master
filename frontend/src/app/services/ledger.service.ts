import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ledger, LedgerFormData } from '../models/ledger.model';

@Injectable({
  providedIn: 'root'
})
export class LedgerService {
  private apiUrl = 'http://localhost:8000/api/ledgers';

  constructor(private http: HttpClient) {}

  getAll(status?: string): Observable<Ledger[]> {
    const url = status ? `${this.apiUrl}?status=${status}` : this.apiUrl;
    return this.http.get<Ledger[]>(url);
  }

  getById(id: number): Observable<Ledger> {
    return this.http.get<Ledger>(`${this.apiUrl}/${id}`);
  }

  create(ledger: LedgerFormData): Observable<Ledger> {
    return this.http.post<Ledger>(this.apiUrl, ledger);
  }

  update(id: number, ledger: LedgerFormData): Observable<Ledger> {
    return this.http.put<Ledger>(`${this.apiUrl}/${id}`, ledger);
  }

  updateStatus(id: number, status: string): Observable<Ledger> {
    return this.http.patch<Ledger>(`${this.apiUrl}/${id}/status?status=${status}`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}