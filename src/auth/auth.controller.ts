import { Controller, Get, Post, Body, Res, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { CurrentUser } from './decorators/current-user.decorator';
import { DashboardAuthGuard } from './guards/dashboard-auth.guard';
import { DashboardUser, DashboardAuthService } from './dashboard-auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private dashboardAuthService: DashboardAuthService) {}

  /**
   * Login with email and password
   * Proxies credentials to Dashboard-Backend and forwards cookies
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.dashboardAuthService.proxyLogin(loginDto, res);
  }

  /**
   * Verify authentication and return current user
   * This endpoint checks if the user is authenticated via Dashboard cookies
   */
  @UseGuards(DashboardAuthGuard)
  @Get('verify')
  async verify(@CurrentUser() user: DashboardUser) {
    return user;
  }

  /**
   * Get current user profile
   * Alias for verify endpoint
   */
  @UseGuards(DashboardAuthGuard)
  @Get('me')
  async getProfile(@CurrentUser() user: DashboardUser) {
    return user;
  }
}
