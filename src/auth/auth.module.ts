import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { DashboardAuthService } from './dashboard-auth.service';
import { DashboardAuthGuard } from './guards/dashboard-auth.guard';
import { RolesGuard } from './guards/roles.guard';

@Module({
  imports: [HttpModule, ConfigModule],
  controllers: [AuthController],
  providers: [DashboardAuthService, DashboardAuthGuard, RolesGuard],
  exports: [DashboardAuthService, DashboardAuthGuard, RolesGuard],
})
export class AuthModule {}
