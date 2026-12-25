import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {Injectable, inject, signal} from '@angular/core';
import {Router} from '@angular/router';
import {Observable, map, tap} from 'rxjs';

export const API = 'http://localhost:3000/api';

export interface AuthResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export type ApiResponse<T> = AuthResponse<T>;

export const CITIES = ['ahmedabad', 'surat', 'vadodara', 'gandhinagar', 'pune', 'mumbai', 'nagpur',
     'indore', 'bhopal', 'ujjain', 'kota', 'jaipur', 'delhi', 'gurgaon', 'noida'];

export type Role = 'donor' | 'ngo' | 'volunteer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  city: string;
  address?: string;
  status?: 'active' | 'approved' | 'blocked';
  ngoId: string | {_id: string; name: string};
  createdAt: string;
}

export function errorMessage(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
        if (err.status === 0) return 'cannot reach the server. Is it running?';
        return err.error?.message || 'something went wrong. please try again';
    }
    return 'something went wrong. please try again';
}

const HOME: Record<Role, string> = {
    donor: '/donor',
    ngo: '/ngo/food',
    volunteer: '/volunteer/pickups',
    admin: '/admin',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);

    readonly user = signal<User | null>(JSON.parse(localStorage.getItem('user') || 'null'));
    
    get token(): string | null {
        return localStorage.getItem('token');
    }   

    homeFor(role?: Role): string {
        return role ? HOME[role] : '/';
    }

    register(data: Partial<User> & {password: string}): Observable<User> {
        return this.http.post<AuthResponse<User>>(`${API}/auth/register`, data)
            .pipe(map((r) => r.data));
    }

    login(email: string, password: string): Observable<User> {
        return this.http.post<AuthResponse<{token: string; user: User}>>(`${API}/auth/login`, {email, password}).pipe(
            tap((r) => localStorage.setItem('token', r.data.token)),
            map((r) => r.data.user),
            tap((user) => this.setUser(user)),
        );
    }

    me(): Observable<User> {
        return this.http.get<AuthResponse<User>>(`${API}/auth/me`)
            .pipe(map((r) => r.data), tap((u) => this.setUser(u)));
    }

    updateMe(data: Partial<User>): Observable<User> {
        return this.http.put<AuthResponse<User>>(`${API}/auth/me`, data)
            .pipe(map((r) => r.data), tap((u) => this.setUser(u)));
    }

    changePassword(currentPassword: string, newPassword: string): Observable<null> {
        return this.http.patch<AuthResponse<null>>(`${API}/auth/password`, {currentPassword, newPassword})
            .pipe(map((r) => r.data));
    }

logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.user.set(null);
    this.router.navigate(['/login']);
}

private setUser(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
    this.user.set(user);
}
}