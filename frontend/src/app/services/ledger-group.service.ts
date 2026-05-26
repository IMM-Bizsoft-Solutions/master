import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { LedgerGroup, LedgerGroupFormData } from '../models/ledger-group.model';

@Injectable({ providedIn: 'root' })
export class LedgerGroupService {
  private apiUrl = 'http://localhost:8000/api/ledger-groups';
  private http = inject(HttpClient);

  getAll(): Observable<LedgerGroup[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(res => res.result as LedgerGroup[])
    );
  }

  getById(id: string): Observable<LedgerGroup> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(res => res.result as LedgerGroup)
    );
  }

  create(data: LedgerGroupFormData): Observable<LedgerGroup> {
    return this.http.post<any>(this.apiUrl, data).pipe(
      map(res => res.result as LedgerGroup)
    );
  }

  update(id: string, data: LedgerGroupFormData): Observable<LedgerGroup> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data).pipe(
      map(res => res.result as LedgerGroup)
    );
  }

  delete(id: string): Observable<{ status: string; message: string }> {
    return this.http.delete<{ status: string; message: string }>(`${this.apiUrl}/${id}`);
  }
}
