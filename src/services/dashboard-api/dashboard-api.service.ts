import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

export interface DashboardUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
}

@Injectable()
export class DashboardApiService {
  private dashboardUrl: string;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    this.dashboardUrl = this.configService.get('DASHBOARD_API_URL') || '';
    if (!this.dashboardUrl) {
      console.warn('DASHBOARD_API_URL not configured in environment variables');
    }
  }

  /**
   * Verify a JWT token with the Dashboard-Backend
   * Returns user data if token is valid
   */
  async verifyToken(token: string): Promise<DashboardUser> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.dashboardUrl}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000,
        }),
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        throw new HttpException('Invalid or expired token', HttpStatus.UNAUTHORIZED);
      }
      throw new HttpException(
        'Failed to verify token with Dashboard-Backend',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  /**
   * Get user info by userId from Dashboard-Backend
   * Optional method - may not be needed if token verification returns full user data
   */
  async getUserById(userId: string, token: string): Promise<DashboardUser | null> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.dashboardUrl}/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000,
        }),
      );
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch user ${userId} from Dashboard-Backend:`, error.message);
      return null;
    }
  }

  /**
   * Check if Dashboard-Backend is reachable
   * Useful for health checks
   */
  async healthCheck(): Promise<boolean> {
    try {
      await firstValueFrom(
        this.httpService.get(`${this.dashboardUrl}/health`, {
          timeout: 3000,
        }),
      );
      return true;
    } catch (error) {
      console.error('Dashboard-Backend health check failed:', error.message);
      return false;
    }
  }
}
