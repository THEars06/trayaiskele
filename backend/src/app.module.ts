import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { HomeSectionModule } from './home-section/home-section.module';
import { HeroModule } from './hero/hero.module';
import { AboutModule } from './about/about.module';
import { VetServiceModule } from './vet-service/vet-service.module';
import { FaqModule } from './faq/faq.module';
import { BlogModule } from './blog/blog.module';
import { TeamModule } from './team/team.module';
import { TestimonialModule } from './testimonial/testimonial.module';
import { ContactInfoModule } from './contact-info/contact-info.module';
import { UploadModule } from './upload/upload.module';
import { PetHotelModule } from './pet-hotel/pet-hotel.module';
import { ClinicServiceModule } from './clinic-service/clinic-service.module';
import { ProductModule } from './product/product.module';
import { ProductCategoryModule } from './product-category/product-category.module';
import { AppointmentModule } from './appointment/appointment.module';
import { SiteSettingModule } from './site-setting/site-setting.module';
import { BrandModule } from './brand/brand.module';
import { CertificateModule } from './certificate/certificate.module';
import { CustomerModule } from './customer/customer.module';
import { UserModule } from './user/user.module';
import { GalleryModule } from './gallery/gallery.module';
import { ReferenceModule } from './reference/reference.module';
import { ProjectModule } from './project/project.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    HomeSectionModule,
    HeroModule,
    AboutModule,
    VetServiceModule,
    FaqModule,
    BlogModule,
    TeamModule,
    TestimonialModule,
    ContactInfoModule,
    UploadModule,
    PetHotelModule,
    ClinicServiceModule,
    ProductModule,
    ProductCategoryModule,
    AppointmentModule,
    SiteSettingModule,
    BrandModule,
    CertificateModule,
    CustomerModule,
    UserModule,
    GalleryModule,
    ReferenceModule,
    ProjectModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
