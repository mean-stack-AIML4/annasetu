import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API, ApiResponse } from './auth.service';

export interface Report {
  _id: string;
  donationId: string | { _id: string; foodName: string };
  userId: string | { _id: string; name: string };
  reason: 'food_quality' | 'no_show' | 'wrong_details' | 'other';
  message: string;
  status: 'open' | 'resolved';
  adminNote?: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);
  private url = `${API}/reports`;

  create(donationId: string, reason: Report['reason'], message: string): Observable<Report> {
    return this.http.post<ApiResponse<Report>>(this.url, { donationId, reason, message }).pipe(map((r) => r.data));
  }
}
