import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API, ApiResponse } from './auth.service';

export interface Donation {
  _id: string;
  donorId: string | { _id: string; name: string; phone: string };
  foodName: string;
  foodType: 'veg' | 'non-veg';
  servings: number;
  cookedAt: string;
  safeUntil: string;
  city: string;
  address: string;
  note?: string;
  status: 'available' | 'claimed' | 'picked_up' | 'delivered' | 'cancelled' | 'expired';
  ngoId?: string | { _id: string; name: string };
  volunteerId?: string | { _id: string; name: string; phone: string };
  otp?: string;
  claimedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  createdAt: string;
}

export type DonationInput = Pick<Donation, 'foodName' | 'foodType' | 'servings' | 'cookedAt' | 'safeUntil' | 'city' | 'address' | 'note'>;

@Injectable({ providedIn: 'root' })
export class DonationService {
  private http = inject(HttpClient);
  private url = `${API}/donations`;

  create(data: DonationInput): Observable<Donation> {
    return this.http.post<ApiResponse<Donation>>(this.url, data).pipe(map((r) => r.data));
  }

  list(status = ''): Observable<Donation[]> {
    const params: Record<string, string> = {};
    if (status) params['status'] = status;
    return this.http.get<ApiResponse<Donation[]>>(this.url, { params }).pipe(map((r) => r.data));
  }

  get(id: string): Observable<Donation> {
    return this.http.get<ApiResponse<Donation>>(`${this.url}/${id}`).pipe(map((r) => r.data));
  }

  update(id: string, data: DonationInput): Observable<Donation> {
    return this.http.put<ApiResponse<Donation>>(`${this.url}/${id}`, data).pipe(map((r) => r.data));
  }

  cancel(id: string): Observable<Donation> {
    return this.http.patch<ApiResponse<Donation>>(`${this.url}/${id}/cancel`, {}).pipe(map((r) => r.data));
  }
}
