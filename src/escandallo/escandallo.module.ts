import { Module } from '@nestjs/common';
import { EscandalloController } from './escandallo.controller';
import { EscandalloService } from './escandallo.service';

@Module({
  controllers: [EscandalloController],
  providers: [EscandalloService],
  exports: [EscandalloService],
})
export class EscandalloModule {}
