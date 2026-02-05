import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/models';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly TOKEN_KEY = 'auth_token';
    private readonly USER_KEY = 'user_data';

    // Signals for reactive state management
    private tokenSignal = signal<string | null>(this.getStoredToken());
    private userSignal = signal<AuthResponse | null>(this.getStoredUser());

    // Computed signals
    readonly isAuthenticated = computed(() => !!this.tokenSignal());
    readonly currentUser = computed(() => this.userSignal());
    readonly userRoles = computed(() => this.userSignal()?.roles ?? []);
    readonly isAdmin = computed(() => this.userRoles().includes('Admin'));
    readonly isManager = computed(() =>
        this.userRoles().includes('Admin') || this.userRoles().includes('Manager')
    );

    constructor(
        private http: HttpClient,
        private router: Router
    ) { }

    login(credentials: LoginRequest) {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
            .pipe(
                tap(response => this.handleAuthSuccess(response))
            );
    }

    register(data: RegisterRequest) {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, data)
            .pipe(
                tap(response => this.handleAuthSuccess(response))
            );
    }

    logout() {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        this.tokenSignal.set(null);
        this.userSignal.set(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return this.tokenSignal();
    }

    private handleAuthSuccess(response: AuthResponse) {
        localStorage.setItem(this.TOKEN_KEY, response.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(response));
        this.tokenSignal.set(response.token);
        this.userSignal.set(response);
    }

    private getStoredToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    private getStoredUser(): AuthResponse | null {
        const userData = localStorage.getItem(this.USER_KEY);
        return userData ? JSON.parse(userData) : null;
    }
}
