import { Module } from '@nestjs/common';
import { HomeSectionService } from './home-section.service';
import { HomeSectionController } from './home-section.controller';

@Module({
  controllers: [HomeSectionController],
  providers: [HomeSectionService],
})
export class HomeSectionModule {}
