import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API, ApiResponse, User } from './auth.service';

export interface NewVolunteer {
  name: string;
  email: string;
  password: string;
  phone: string;
}

@Injectable({ providedIn: 'root' })
export class VolunteerService {
  private http = inject(HttpClient);
  private url = `${API}/volunteers`;

  add(data: NewVolunteer): Observable<User> {
    return this.http.post<ApiResponse<User>>(this.url, data).pipe(map((r) => r.data));
  }

  list(): Observable<User[]> {
    return this.http.get<ApiResponse<User[]>>(this.url).pipe(map((r) => r.data));
  }

  setStatus(id: string, status: 'approved' | 'blocked'): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`${this.url}/${id}/status`, { status }).pipe(map((r) => r.data));
  }
}