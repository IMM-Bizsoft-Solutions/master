import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Ledger, LedgerFormData } from '../models/ledger.model';

@Injectable({ providedIn: 'root' })
export class LedgerService {
  private apiUrl = 'http://localhost:8000/api/ledgers';
  private http = inject(HttpClient);

  getAll(): Observable<Ledger[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(res => res.result as Ledger[])
    );
  }

  getById(id: string): Observable<Ledger> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(res => res.result as Ledger)
    );
  }

  create(data: LedgerFormData): Observable<Ledger> {
    return this.http.post<any>(this.apiUrl, data).pipe(
      map(res => res.result as Ledger)
    );
  }

  update(id: string, data: LedgerFormData): Observable<Ledger> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data).pipe(
      map(res => res.result as Ledger)
    );
  }

  delete(id: string): Observable<{ status: string; message: string }> {
    return this.http.delete<{ status: string; message: string }>(`${this.apiUrl}/${id}`);
  }
}
