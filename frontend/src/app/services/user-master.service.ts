import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserMaster, UserMasterFormData } from '../models/user-master.model';

@Injectable({
  providedIn: 'root'
})
export class UserMasterService {
  private apiUrl = 'http://localhost:8000/api/users';
  private rolesUrl = 'http://localhost:8000/api/roles';

  constructor(private http: HttpClient) {}

  getAll(): Observable<UserMaster[]> {
    return this.http.get<UserMaster[]>(this.apiUrl);
  }

  getById(id: string): Observable<UserMaster> {
    return this.http.get<UserMaster>(`${this.apiUrl}/${id}`);
  }

  create(userData: UserMasterFormData): Observable<UserMaster> {
    return this.http.post<UserMaster>(this.apiUrl, userData);
  }

  update(id: string, userData: UserMasterFormData): Observable<UserMaster> {
    return this.http.put<UserMaster>(`${this.apiUrl}/${id}`, userData);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getRoles(): Observable<any[]> {
    return this.http.get<any[]>(this.rolesUrl);
  }
}