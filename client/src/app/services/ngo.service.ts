import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API, ApiResponse } from './auth.service';
import { Donation } from './donation.service';

@Injectable({ providedIn: 'root' })
export class NgoService {
  private http = inject(HttpClient);
  private url = `${API}/ngo`;

  food(city = '', foodType = '', minServings = ''): Observable<Donation[]> {
    const params: Record<string, string> = {};
    if (city) params['city'] = city;
    if (foodType) params['foodType'] = foodType;
    if (minServings) params['minServings'] = minServings;
    return this.http.get<ApiResponse<Donation[]>>(`${this.url}/food`, { params }).pipe(map((r) => r.data));
  }

  getFoodItem(id: string): Observable<Donation> {
    return this.http.get<ApiResponse<Donation>>(`${this.url}/food/${id}`).pipe(map((r) => r.data));
  }

  claim(id: string): Observable<Donation> {
    return this.http.post<ApiResponse<Donation>>(`${this.url}/food/${id}/claim`, {}).pipe(map((r) => r.data));
  }

  release(id: string): Observable<Donation> {
    return this.http.post<ApiResponse<Donation>>(`${this.url}/food/${id}/release`, {}).pipe(map((r) => r.data));
  }

  claims(status = ''): Observable<Donation[]> {
    const params: Record<string, string> = {};
    if (status) params['status'] = status;
    return this.http.get<ApiResponse<Donation[]>>(`${this.url}/claims`, { params }).pipe(map((r) => r.data));
  }
}
