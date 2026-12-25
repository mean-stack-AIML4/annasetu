import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API, ApiResponse } from './auth.service';
import { Donation } from './donation.service';

@Injectable({ providedIn: 'root' })
export class PickupService {
  private http = inject(HttpClient);
  private url = `${API}/pickups`;

  assign(donationId: string, volunteerId: string): Observable<Donation> {
    return this.http.patch<ApiResponse<Donation>>(`${this.url}/${donationId}/assign`, { volunteerId }).pipe(map((r) => r.data));
  }

  list(): Observable<Donation[]> {
    return this.http.get<ApiResponse<Donation[]>>(this.url).pipe(map((r) => r.data));
  }

  get(donationId: string): Observable<Donation> {
    return this.http.get<ApiResponse<Donation>>(`${this.url}/${donationId}`).pipe(map((r) => r.data));
  }

  verifyOtp(donationId: string, otp: string): Observable<Donation> {
    return this.http.post<ApiResponse<Donation>>(`${this.url}/${donationId}/verify-otp`, { otp }).pipe(map((r) => r.data));
  }

  deliver(donationId: string): Observable<Donation> {
    return this.http.post<ApiResponse<Donation>>(`${this.url}/${donationId}/deliver`, {}).pipe(map((r) => r.data));
  }
}
