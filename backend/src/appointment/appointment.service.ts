import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SiteSettingService } from '../site-setting/site-setting.service';

@Injectable()
export class AppointmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SiteSettingService,
  ) {}

  findAll() {
    return this.prisma.appointment.findMany({ orderBy: { createdAt: 'desc' } });
  }

  findOne(id: string) {
    return this.prisma.appointment.findUnique({ where: { id } });
  }

  async create(data: {
    name: string;
    phone: string;
    email?: string;
    petName?: string;
    petType?: string;
    service?: string;
    note?: string;
    date?: string;
    time?: string;
    source?: string;
  }) {
    const appointment = await this.prisma.appointment.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email ?? '',
        petName: data.petName ?? '',
        petType: data.petType ?? '',
        service: data.service ?? '',
        note: data.note ?? '',
        date: data.date ?? '',
        time: data.time ?? '',
        status: 'pending',
        source: data.source ?? 'web',
      },
    });

    // Otomatik WhatsApp bildirimi gönder
    this.sendWhatsAppNotification({ ...appointment, note: appointment.note ?? '' }).catch(() => {});

    return appointment;
  }

  private async sendWhatsAppNotification(appt: {
    name: string;
    phone: string;
    email: string;
    petName: string;
    petType: string;
    service: string;
    note: string;
    date: string;
    time: string;
    source: string;
  }) {
    const wpPhone = (await this.settings.get('wp_phone')).replace(/\D/g, '');
    const apiKey = await this.settings.get('callmebot_apikey');
    const template = (await this.settings.get('wp_message')) ||
      'Yeni Randevu!\nAd: {name}\nTel: {phone}\nHizmet: {service}\nTarih: {date} {time}\nPet: {petName} ({petType})\nNot: {note}\nKaynak: {source}';

    if (!wpPhone || !apiKey) return; // ayar girilmemişse çık

    const message = template
      .replace('{name}', appt.name)
      .replace('{phone}', appt.phone)
      .replace('{service}', appt.service || 'Belirtilmedi')
      .replace('{date}', appt.date || 'Belirtilmedi')
      .replace('{time}', appt.time || '')
      .replace('{petName}', appt.petName || 'Belirtilmedi')
      .replace('{petType}', appt.petType || '')
      .replace('{note}', appt.note || '')
      .replace('{source}', appt.source === 'web' ? 'Web Sitesi' : 'Panel');

    const url =
      `https://api.callmebot.com/whatsapp.php` +
      `?phone=${wpPhone}` +
      `&text=${encodeURIComponent(message)}` +
      `&apikey=${apiKey}`;

    await fetch(url);
  }

  async update(
    id: string,
    data: Partial<{
      name: string; phone: string; email: string; petName: string;
      petType: string; service: string; note: string; date: string;
      time: string; status: string;
    }>,
  ) {
    const exists = await this.prisma.appointment.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Randevu bulunamadı');
    return this.prisma.appointment.update({ where: { id }, data });
  }

  async remove(id: string) {
    const exists = await this.prisma.appointment.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Randevu bulunamadı');
    return this.prisma.appointment.delete({ where: { id } });
  }
}
