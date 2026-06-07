import { Module } from '@nestjs/common';
import { SiteSettingController } from './site-setting.controller';
import { SiteSettingService } from './site-setting.service';

@Module({
  controllers: [SiteSettingController],
  providers: [SiteSettingService],
  exports: [SiteSettingService],
})
export class SiteSettingModule {}
