import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API, ApiResponse, User } from './auth.service';
import { Donation } from './donation.service';
import { Report } from './report.service';

export interface RoleTotals {
  total: number;
  pending: number;
  approved: number;
  blocked: number;
}

export interface Stats {
  usersByRole: Partial<Record<'donor' | 'ngo' | 'volunteer' | 'admin', RoleTotals>>;
  donationsByStatus: Record<string, number>;
  servingsDelivered: number;
  openReports: number;
}

const params = (filters: Record<string, string>) => Object.fromEntries(Object.entries(filters).filter(([, v]) => v));

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private url = `${API}/admin`;

  stats(): Observable<Stats> {
    return this.http.get<ApiResponse<Stats>>(`${this.url}/stats`).pipe(map((r) => r.data));
  }

  users(role = '', status = ''): Observable<User[]> {
    return this.http.get<ApiResponse<User[]>>(`${this.url}/users`, { params: params({ role, status }) }).pipe(map((r) => r.data));
  }

  setUserStatus(id: string, status: 'approved' | 'blocked'): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`${this.url}/users/${id}/status`, { status }).pipe(map((r) => r.data));
  }

  donations(status = '', city = ''): Observable<Donation[]> {
    return this.http.get<ApiResponse<Donation[]>>(`${this.url}/donations`, { params: params({ status, city }) }).pipe(map((r) => r.data));
  }

  reports(status = ''): Observable<Report[]> {
    return this.http.get<ApiResponse<Report[]>>(`${this.url}/reports`, { params: params({ status }) }).pipe(map((r) => r.data));
  }

  updateReport(id: string, status: 'open' | 'resolved', adminNote: string): Observable<Report> {
    return this.http.patch<ApiResponse<Report>>(`${this.url}/reports/${id}`, { status, adminNote }).pipe(map((r) => r.data));
  }
}