import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SystemSetting } from '../models/system-setting.model';

@Injectable({
  providedIn: 'root'
})
export class SystemSettingService {
  private apiUrl = 'http://localhost:8000/api/systemSettings';
  private http = inject(HttpClient);

  fetchSystemSettings(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/fetchSystemSettings`);
  }

  saveSystemSettings(settings: SystemSetting[]): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/saveSystemSettings`, settings);
  }
}
