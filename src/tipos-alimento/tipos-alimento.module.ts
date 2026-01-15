import { Module } from '@nestjs/common';
import { TiposAlimentoController } from './tipos-alimento.controller';
import { TiposAlimentoService } from './tipos-alimento.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';


@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [TiposAlimentoController],
  providers: [TiposAlimentoService],
  exports: [TiposAlimentoService],
})
export class TiposAlimentoModule {}
