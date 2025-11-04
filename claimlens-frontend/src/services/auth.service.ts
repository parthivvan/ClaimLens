// Authentication service - handles login, register, logout, and token management

import { jwtDecode } from 'jwt-decode';
import apiClient, { getErrorMessage } from './api.client';
import { ENDPOINTS, STORAGE_KEYS } from '@/config/constants';
import type {
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from '@/types';

// JWT token payload interface
interface JWTPayload {
  user_id: string;
  role: string;
  exp: number;
  iat: number;
}

class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(
        ENDPOINTS.auth.register,
        data
      );
      
      const { token, user } = response.data;
      
      // Store token and user data
      this.setToken(token);
      this.setUser(user);
      
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Login user with email and password
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(
        ENDPOINTS.auth.login,
        data
      );
      
      const { token, user } = response.data;
      
      // Store token and user data
      this.setToken(token);
      this.setUser(user);
      
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Logout user - clear all stored data
   */
  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.JWT_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
  }

  /**
   * Verify if the current token is valid
   */
  async verifyToken(): Promise<{ valid: boolean; user?: User }> {
    const token = this.getToken();
    
    if (!token) {
      return { valid: false };
    }
    
    try {
      const response = await apiClient.get<{ user: User }>(
        ENDPOINTS.auth.verify
      );
      
      // Update stored user data
      this.setUser(response.data.user);
      
      return { valid: true, user: response.data.user };
    } catch (error) {
      // Token is invalid
      this.logout();
      return { valid: false };
    }
  }

  /**
   * Get stored JWT token
   */
  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.JWT_TOKEN);
  }

  /**
   * Set JWT token in localStorage
   */
  setToken(token: string): void {
    localStorage.setItem(STORAGE_KEYS.JWT_TOKEN, token);
  }

  /**
   * Get stored user data
   */
  getUser(): User | null {
    const userStr = localStorage.getItem(STORAGE_KEYS.USER);
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr) as User;
    } catch {
      return null;
    }
  }

  /**
   * Set user data in localStorage
   */
  setUser(user: User): void {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }

  /**
   * Check if user is authenticated (has valid token)
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    
    if (!token) {
      return false;
    }
    
    try {
      const decoded = jwtDecode<JWTPayload>(token);
      
      // Check if token is expired
      const currentTime = Date.now() / 1000;
      return decoded.exp > currentTime;
    } catch {
      // Token is invalid
      return false;
    }
  }

  /**
   * Check if current user has a specific role
   */
  hasRole(role: 'customer' | 'admin'): boolean {
    const user = this.getUser();
    return user?.role === role;
  }

  /**
   * Check if current user is admin
   */
  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  /**
   * Check if current user is customer
   */
  isCustomer(): boolean {
    return this.hasRole('customer');
  }

  /**
   * Get token expiry time
   */
  getTokenExpiry(): Date | null {
    const token = this.getToken();
    
    if (!token) {
      return null;
    }
    
    try {
      const decoded = jwtDecode<JWTPayload>(token);
      return new Date(decoded.exp * 1000);
    } catch {
      return null;
    }
  }

  /**
   * Check if token will expire soon (within 5 minutes)
   */
  isTokenExpiringSoon(): boolean {
    const expiry = this.getTokenExpiry();
    
    if (!expiry) {
      return false;
    }
    
    const fiveMinutes = 5 * 60 * 1000;
    const timeUntilExpiry = expiry.getTime() - Date.now();
    
    return timeUntilExpiry < fiveMinutes && timeUntilExpiry > 0;
  }
}

// Export singleton instance
export const authService = new AuthService();

// Export class for testing
export { AuthService };
