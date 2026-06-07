import { Module } from '@nestjs/common';
import { PetHotelController } from './pet-hotel.controller';
import { PetHotelService } from './pet-hotel.service';

@Module({
  controllers: [PetHotelController],
  providers: [PetHotelService],
})
export class PetHotelModule {}
