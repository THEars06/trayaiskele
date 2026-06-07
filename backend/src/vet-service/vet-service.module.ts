import { Module } from '@nestjs/common';
import { VetServiceController } from './vet-service.controller';
import { VetServiceService } from './vet-service.service';

@Module({
  controllers: [VetServiceController],
  providers: [VetServiceService],
})
export class VetServiceModule {}
