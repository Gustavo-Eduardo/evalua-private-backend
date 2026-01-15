import { Module } from '@nestjs/common';
import { CategoriasEvaluacionController } from './categorias-evaluacion.controller';
import { CategoriasEvaluacionService } from './categorias-evaluacion.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [CategoriasEvaluacionController],
  providers: [CategoriasEvaluacionService],
  exports: [CategoriasEvaluacionService],
})
export class CategoriasEvaluacionModule {}
