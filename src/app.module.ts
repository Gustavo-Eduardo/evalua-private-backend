import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { TiposAlimentoModule } from './tipos-alimento/tipos-alimento.module';
import { CategoriasEvaluacionModule } from './categorias-evaluacion/categorias-evaluacion.module';
import { CualidadesModule } from './cualidades/cualidades.module';
import { EvaluacionesModule } from './evaluaciones/evaluaciones.module';
import { RespuestasModule } from './respuestas/respuestas.module';
import { EstadisticasModule } from './estadisticas/estadisticas.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', `.env.${process.env.NODE_ENV}`],
    }),
    PrismaModule,
    AuthModule,
    TiposAlimentoModule,
    CategoriasEvaluacionModule,
    CualidadesModule,
    EvaluacionesModule,
    RespuestasModule,
    EstadisticasModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
