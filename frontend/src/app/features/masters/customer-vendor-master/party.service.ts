import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Party, PartyFormData } from '../models/party.model';

@Injectable({
  providedIn: 'root'
})
export class PartyService {
  private apiUrl = 'http://localhost:8000/api/parties';

  constructor(private http: HttpClient) {}

  getAll(status?: string, category?: string): Observable<Party[]> {
    let url = this.apiUrl;
    const params: string[] = [];
    if (status) params.push(`status=${status}`);
    if (category) params.push(`category=${category}`);
    if (params.length > 0) url += '?' + params.join('&');
    return this.http.get<Party[]>(url);
  }

  getById(id: number): Observable<Party> {
    return this.http.get<Party>(`${this.apiUrl}/${id}`);
  }

  create(party: PartyFormData): Observable<Party> {
    return this.http.post<Party>(this.apiUrl, party);
  }

  update(id: number, party: PartyFormData): Observable<Party> {
    return this.http.put<Party>(`${this.apiUrl}/${id}`, party);
  }

  updateStatus(id: number, status: string): Observable<Party> {
    return this.http.patch<Party>(`${this.apiUrl}/${id}/status?status=${status}`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}