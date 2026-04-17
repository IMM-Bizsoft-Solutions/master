import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Role, RoleFormData, AppFeature, AppModule } from '../models/user-role.model';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {
  private apiUrl = 'http://localhost:8000/api/roles';
  private featuresUrl = 'http://localhost:8000/api/features';
  private modulesUrl = 'http://localhost:8000/api/modules';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Role[]> {
    return this.http.get<Role[]>(this.apiUrl);
  }

  getById(id: string): Observable<Role> {
    return this.http.get<Role>(`${this.apiUrl}/${id}`);
  }

  create(role: RoleFormData): Observable<Role> {
    return this.http.post<Role>(this.apiUrl, role);
  }

  update(id: string, role: RoleFormData): Observable<Role> {
    return this.http.put<Role>(`${this.apiUrl}/${id}`, role);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getFeatures(): Observable<AppFeature[]> {
    return this.http.get<AppFeature[]>(this.featuresUrl);
  }

  getModules(): Observable<AppModule[]> {
    return this.http.get<AppModule[]>(this.modulesUrl);
  }
}
