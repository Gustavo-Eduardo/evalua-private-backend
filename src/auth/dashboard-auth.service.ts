import { Injectable, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { firstValueFrom } from 'rxjs';
import * as crypto from 'crypto';

export interface DashboardUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  role: string;
  company?: any;
  isVerified: boolean;
  urlPhoto?: string;
  evaluationRole?: 'evaluator' | 'evaluatee';
}

@Injectable()
export class DashboardAuthService {
  private authMode: 'dev' | 'prod';
  private dashboardApiUrl: string;
  private secretKey: Buffer;
  private userCache: Map<string, { user: DashboardUser; timestamp: number }> =
    new Map();
  private cacheTTL = 5 * 60 * 1000; // 5 minutes in milliseconds

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    // Determine auth mode (default to 'prod' for safety)
    this.authMode = this.configService.get<string>('AUTH_MODE') === 'dev' ? 'dev' : 'prod';

    console.log(`[DashboardAuthService] Auth mode: ${this.authMode}`);

    // Dashboard API URL only required in prod mode
    if (this.authMode === 'prod') {
      const apiUrl = this.configService.get<string>('DASHBOARD_API_URL');
      if (!apiUrl) {
        throw new Error(
          'DASHBOARD_API_URL is required when AUTH_MODE=prod',
        );
      }
      // Remove trailing slash if present
      this.dashboardApiUrl = apiUrl.replace(/\/$/, '');
      console.log(
        '[DashboardAuthService] Dashboard API URL:',
        this.dashboardApiUrl,
      );

      // Initialize encryption key for decryption
      const encryptionKey =
        this.configService.get<string>('ENCRYPTION_KEY') ||
        'my-super-secret-key-123456789012';
      const salt =
        this.configService.get<string>('SALT') ||
        'my-super-secret-Salt-123456789012';

      this.secretKey = crypto.pbkdf2Sync(
        encryptionKey,
        salt,
        10000,
        32,
        'sha256',
      );
    }
  }

  /**
   * Verify user authentication by calling Dashboard's /auth/me endpoint
   * @param cookies - Raw cookie string from request headers
   * @returns DashboardUser object if authenticated
   * @throws UnauthorizedException if not authenticated
   */
  async verifyUser(cookies: string): Promise<DashboardUser> {
    // DEV MODE: Return mock user immediately
    if (this.authMode === 'dev') {
      console.log('[DashboardAuthService] DEV MODE: Returning mock user');
      return this.getMockUser();
    }

    // PROD MODE: Existing logic
    if (!cookies) {
      throw new UnauthorizedException('No authentication cookies provided');
    }

    // Check cache first
    const cacheKey = this.getCacheKey(cookies);
    const cached = this.userCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
      return cached.user;
    }

    try {
      // Call Dashboard's /auth/me endpoint with cookies
      const response = await firstValueFrom(
        this.httpService.get<any>(`${this.dashboardApiUrl}/auth/me`, {
          headers: {
            Cookie: cookies,
          },
          withCredentials: true,
        }),
      );

      let userData: DashboardUser;

      // Handle both encrypted (production) and unencrypted (development) responses
      if (response.data.encryptedResponse) {
        console.log('[DashboardAuthService] Encrypted response received');
        // Decrypt the response
        const decrypted = this.decrypt(response.data.encryptedResponse);
        userData = decrypted.user || decrypted;
      } else if (response.data.user) {
        console.log('[DashboardAuthService] Unencrypted response received');
        // Development mode - data not encrypted
        userData = response.data.user;
      } else {
        throw new Error('Invalid response format from Dashboard');
      }

      // Determine evaluation role from Dashboard role
      userData.evaluationRole = this.determineEvaluationRole(userData.role);

      // Cache user info
      this.userCache.set(cacheKey, {
        user: userData,
        timestamp: Date.now(),
      });

      return userData;
    } catch (error) {
      // Log error for debugging
      console.error(
        '[DashboardAuthService] Verification failed:',
        error.response?.data || error.message,
      );

      if (error.response?.status === 401) {
        throw new UnauthorizedException('Invalid or expired session');
      }
      if (error.code === 'ECONNREFUSED') {
        throw new UnauthorizedException('Dashboard backend unavailable');
      }
      throw new UnauthorizedException('Failed to verify authentication');
    }
  }

  /**
   * Decrypt encrypted response from Dashboard
   * @param encryptedData - Encrypted string in format "ivHex:encryptedHex"
   * @returns Decrypted user data
   */
  private decrypt(encryptedData: string): any {
    try {
      const [ivHex, encryptedHex] = encryptedData.split(':');

      if (!ivHex || !encryptedHex) {
        throw new Error('Invalid encrypted data format');
      }

      const iv = Buffer.from(ivHex, 'hex');
      const decipher = crypto.createDecipheriv('aes-256-cbc', this.secretKey, iv);

      let decrypted = decipher.update(encryptedHex, 'hex', 'utf-8');
      decrypted += decipher.final('utf-8');

      return JSON.parse(decrypted);
    } catch (error) {
      console.error('[DashboardAuthService] Decryption failed:', error.message);
      throw new Error('Failed to decrypt user data');
    }
  }

  /**
   * Determine evaluation role based on Dashboard role
   */
  private determineEvaluationRole(
    dashboardRole: string,
  ): 'evaluator' | 'evaluatee' {
    // Map Dashboard roles to evaluation roles
    const evaluatorRoles = ['Administrador', 'Manager', 'Supervisor'];

    return evaluatorRoles.includes(dashboardRole) ? 'evaluator' : 'evaluatee';
  }

  /**
   * Generate cache key from cookies (simple hash)
   */
  private getCacheKey(cookies: string): string {
    const crypto = require('crypto');
    return `dashboard_user:${crypto.createHash('sha256').update(cookies).digest('hex')}`;
  }

  /**
   * Invalidate cached user (e.g., when user logs out)
   */
  async invalidateCache(cookies: string): Promise<void> {
    // No cache in dev mode
    if (this.authMode === 'dev') {
      return;
    }

    const cacheKey = this.getCacheKey(cookies);
    this.userCache.delete(cacheKey);
  }

  /**
   * Generate mock user for dev mode
   * Returns a consistent mock user with evaluator role
   */
  private getMockUser(): DashboardUser {
    return {
      id: 'mock-user-id-12345',
      email: 'dev@evalua.local',
      firstName: 'Dev',
      lastName: 'User',
      fullName: 'Dev User',
      role: 'Administrador', // Dashboard role
      company: {
        id: 'mock-company-id',
        name: 'Dev Company',
      },
      isVerified: true,
      urlPhoto: undefined,
      evaluationRole: 'evaluator', // Evalua role (full permissions)
    };
  }

  /**
   * Clear expired cache entries periodically
   */
  clearExpiredCache(): void {
    const now = Date.now();
    for (const [key, value] of this.userCache.entries()) {
      if (now - value.timestamp > this.cacheTTL) {
        this.userCache.delete(key);
      }
    }
  }

  /**
   * Proxy login request to Dashboard-Backend
   * Forwards credentials and returns user data with cookies
   */
  async proxyLogin(loginDto: any, res: Response): Promise<any> {
    // DEV MODE: Return mock user immediately
    if (this.authMode === 'dev') {
      console.log('[DashboardAuthService] DEV MODE: Returning mock user for login');
      return { user: this.getMockUser() };
    }

    // PROD MODE: Proxy to Dashboard-Backend
    try {
      console.log('[DashboardAuthService] Proxying login to Dashboard-Backend');

      // Call Dashboard-Backend login endpoint
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.dashboardApiUrl}/auth/login`,
          loginDto,
          { withCredentials: true }
        )
      );

      console.log('[DashboardAuthService] Dashboard-Backend login successful');

      // Forward cookies from Dashboard-Backend to Frontend
      this.forwardCookies(response, res);

      // Return user data (handle encryption if needed)
      let userData = response.data;
      if (userData.encryptedResponse) {
        console.log('[DashboardAuthService] Decrypting user data');
        userData = this.decrypt(userData.encryptedResponse);
      }

      // Add evaluation role
      if (userData.user) {
        userData.user.evaluationRole = this.determineEvaluationRole(userData.user.role);
      }

      return userData;
    } catch (error) {
      console.error(
        '[DashboardAuthService] Login proxy failed:',
        error.response?.data || error.message
      );

      if (error.response?.status === 401) {
        throw new UnauthorizedException(
          error.response?.data?.message || 'Invalid email or password'
        );
      }
      if (error.code === 'ECONNREFUSED') {
        throw new UnauthorizedException('Dashboard backend unavailable');
      }
      throw new UnauthorizedException(
        error.response?.data?.message || 'Login failed'
      );
    }
  }

  /**
   * Forward Set-Cookie headers from Dashboard-Backend response to Evalua Frontend
   */
  private forwardCookies(dashboardResponse: any, evaluaRes: Response): void {
    const setCookieHeaders = dashboardResponse.headers['set-cookie'];

    if (setCookieHeaders && Array.isArray(setCookieHeaders)) {
      console.log(`[DashboardAuthService] Forwarding ${setCookieHeaders.length} cookies to frontend`);

      setCookieHeaders.forEach(cookie => {
        evaluaRes.append('Set-Cookie', cookie);
      });
    } else if (setCookieHeaders) {
      // Handle single cookie (not in array)
      console.log('[DashboardAuthService] Forwarding 1 cookie to frontend');
      evaluaRes.append('Set-Cookie', setCookieHeaders);
    } else {
      console.warn('[DashboardAuthService] No cookies received from Dashboard-Backend');
    }
  }
}
