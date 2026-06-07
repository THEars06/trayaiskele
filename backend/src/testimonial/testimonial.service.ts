import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TestimonialService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.testimonial.findMany({ orderBy: { order: 'asc' } });
  }

  async findCombined() {
    const [local, contactInfo] = await Promise.all([
      this.prisma.testimonial.findMany({ orderBy: { order: 'asc' } }),
      this.prisma.contactInfo.findMany({ where: { key: { in: ['google.placeId', 'google.apiKey'] } } }),
    ]);

    const map: Record<string, string> = {};
    contactInfo.forEach((item) => { map[item.key] = item.value; });
    const placeId = map['google.placeId'];
    const apiKey = map['google.apiKey'];

    if (!placeId || !apiKey) return local;

    const googleReviews = await this.fetchGoogleReviews(apiKey, placeId);
    return [...googleReviews, ...local];
  }

  create(data: any) {
    return this.prisma.testimonial.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.testimonial.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.testimonial.delete({ where: { id } });
  }

  private async fetchGoogleReviews(apiKey: string, placeId: string) {
    try {
      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=reviews&key=${apiKey}`;
      const res = await fetch(url);
      const data = await res.json();
      const reviews = data?.result?.reviews;
      if (!Array.isArray(reviews)) return [];

      return reviews.slice(0, 10).map((review: any, idx: number) => ({
        id: `google-${review.time || idx}`,
        name: review.author_name || 'Google Kullanıcısı',
        petName: 'Google',
        petType: review.relative_time_description || 'Google Yorumu',
        rating: review.rating || 5,
        text: review.text || '',
        isActive: true,
        order: idx + 1,
        source: 'google',
        authorUrl: review.author_url,
        profilePhoto: review.profile_photo_url,
      }));
    } catch (e) {
      return [];
    }
  }
}
