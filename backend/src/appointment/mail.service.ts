import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { SiteSettingService } from '../site-setting/site-setting.service';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly settings: SiteSettingService) {}

  async sendAppointmentNotification(appt: {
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
    const toEmail   = await this.settings.get('notify_email');
    const gmailUser = await this.settings.get('gmail_user');
    const gmailPass = await this.settings.get('gmail_app_password');

    if (!toEmail || !gmailUser || !gmailPass) {
      this.logger.warn('E-posta ayarları eksik, bildirim atlandı');
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: gmailUser, pass: gmailPass },
    });

    const html = `
      <div style="font-family:sans-serif;max-width:520px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
        <div style="background:#35B5AA;padding:20px 24px">
          <h2 style="color:#fff;margin:0;font-size:18px">🐾 Yeni Randevu Talebi</h2>
        </div>
        <div style="padding:24px;background:#fff">
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <tr><td style="padding:8px 0;color:#6b7280;width:40%">Ad Soyad</td><td style="font-weight:600;color:#111">${appt.name}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Telefon</td><td style="font-weight:600;color:#111">${appt.phone}</td></tr>
            ${appt.email ? `<tr><td style="padding:8px 0;color:#6b7280">E-posta</td><td style="color:#111">${appt.email}</td></tr>` : ''}
            <tr><td style="padding:8px 0;color:#6b7280">Hizmet</td><td style="color:#111">${appt.service || '—'}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Tarih / Saat</td><td style="color:#111">${appt.date || '—'} ${appt.time || ''}</td></tr>
            ${appt.petName ? `<tr><td style="padding:8px 0;color:#6b7280">Pet</td><td style="color:#111">${appt.petName} (${appt.petType})</td></tr>` : ''}
            ${appt.note ? `<tr><td style="padding:8px 0;color:#6b7280">Not</td><td style="color:#111">${appt.note}</td></tr>` : ''}
            <tr><td style="padding:8px 0;color:#6b7280">Kaynak</td><td style="color:#111">${appt.source === 'web' ? 'Web Sitesi' : 'Panel'}</td></tr>
          </table>
        </div>
        <div style="padding:16px 24px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#9ca3af">
          PetTown yönetim panelinden görüntüleyebilirsiniz.
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"PetTown Randevu" <${gmailUser}>`,
      to: toEmail,
      subject: `🐾 Yeni Randevu: ${appt.name} — ${appt.service || 'Hizmet belirtilmedi'}`,
      html,
    });

    this.logger.log(`Randevu bildirimi gönderildi → ${toEmail}`);
  }
}
