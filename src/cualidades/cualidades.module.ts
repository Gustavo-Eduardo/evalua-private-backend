import { Module } from '@nestjs/common';
import { CualidadesController } from './cualidades.controller';
import { CualidadesService } from './cualidades.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [CualidadesController],
  providers: [CualidadesService],
  exports: [CualidadesService],
})
export class CualidadesModule {}
