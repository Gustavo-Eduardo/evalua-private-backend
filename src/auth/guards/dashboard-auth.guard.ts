import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DashboardAuthService } from '../dashboard-auth.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class DashboardAuthGuard implements CanActivate {
  private authMode: 'dev' | 'prod';

  constructor(
    private dashboardAuthService: DashboardAuthService,
    private reflector: Reflector,
    private configService: ConfigService,
  ) {
    this.authMode = this.configService.get<string>('AUTH_MODE') === 'dev' ? 'dev' : 'prod';
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if route is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    // DEV MODE: Always authenticate with mock user
    if (this.authMode === 'dev') {
      const user = await this.dashboardAuthService.verifyUser('');
      request.user = user;
      return true;
    }

    // PROD MODE: Existing logic
    // Extract cookies from request
    const cookies = request.headers.cookie;

    if (!cookies) {
      throw new UnauthorizedException('Authentication required');
    }

    try {
      // Verify with Dashboard backend
      const user = await this.dashboardAuthService.verifyUser(cookies);

      // Attach user to request object for use in controllers
      request.user = user;

      return true;
    } catch (error) {
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
