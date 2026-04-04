import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LovService {
  private apiUrl = 'http://localhost:8000/api/lov';
  private http = inject(HttpClient);

  getAllGroups(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/fetchLovGroup`);
  }

  getByGroup(groupCode: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/fetchLovGroupByCode/${groupCode}`);
  }

  getById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/fetchLovByID/${id}`);
  }

  saveLov(lovList: any[]): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/saveLov`, lovList);
  }
}
