import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { ToolHandlersService } from './tool-handlers.service';
import { AuthModule } from 'src/auth/auth.module';
import { TiposAlimentoModule } from 'src/tipos-alimento/tipos-alimento.module';
import { CategoriasEvaluacionModule } from 'src/categorias-evaluacion/categorias-evaluacion.module';

@Module({
  imports: [
    ConfigModule,
    AuthModule,
    TiposAlimentoModule,
    CategoriasEvaluacionModule,
  ],
  controllers: [AiController],
  providers: [AiService, ToolHandlersService],
  exports: [AiService],
})
export class AiModule {}
