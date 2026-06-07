# 🐾 Pet Town Veteriner Kliniği - Frontend

Pet Town Veteriner Kliniği için geliştirilmiş modern web sitesi.

---

## 🛠️ Kullanılan Teknolojiler

| Teknoloji        | Açıklama                                        |
| ---------------- | ----------------------------------------------- |
| **Next.js 14**   | React tabanlı full-stack framework (App Router) |
| **TypeScript**   | Tip güvenli JavaScript                          |
| **Tailwind CSS** | Utility-first CSS framework                     |
| **Poppins Font** | Google Fonts üzerinden modern tipografi         |

---

## 📁 Proje Yapısı

```
frontend/
├── app/
│   ├── layout.tsx          # Ana layout (Navbar + Footer + WhatsApp butonu)
│   ├── page.tsx             # Ana sayfa
│   ├── globals.css          # Global stiller
│   │
│   ├── components/          # Yeniden kullanılabilir bileşenler
│   │   ├── Navbar.tsx       # Navigasyon barı
│   │   ├── Footer.tsx       # Site alt bilgisi
│   │   ├── Hero.tsx         # Ana sayfa hero (3 kartlı)
│   │   ├── About.tsx        # Hakkımızda bölümü
│   │   ├── Services.tsx     # Hizmetler bölümü
│   │   ├── Team.tsx         # Ekip bölümü
│   │   ├── Blog.tsx         # Blog kartları
│   │   ├── Faq.tsx          # Sıkça sorulan sorular
│   │   ├── Testimonials.tsx # Müşteri yorumları
│   │   └── Contact.tsx      # İletişim formu ve bilgiler
│   │
│   ├── VeterinaryClinics/   # Veteriner Klinikleri sayfası
│   ├── petshop/             # Pet Shop sayfası
│   ├── pethotel/            # Pet Hotel sayfası
│   ├── services/            # Hizmetlerimiz sayfası
│   ├── about/               # Hakkımızda sayfası
│   ├── team/                # Ekibimiz sayfası
│   ├── certificates/        # Sertifikalar sayfası
│   ├── blog/                # Blog sayfası
│   └── contact/             # İletişim sayfası
│
└── public/                  # Statik dosyalar (görseller, GIF'ler)
```

---

## 📄 Sayfalar ve Açıklamaları

### 🏠 Ana Sayfa (`/`)

**Dosya:** `app/page.tsx`

Ana sayfa aşağıdaki bileşenleri içerir:

- **Hero:** 3 kartlı giriş bölümü (Veteriner, Petshop, Pet Hotel)
- **About:** Klinik hakkında bilgi
- **FAQ:** Sıkça sorulan sorular
- **Blog:** Son blog yazıları
- **Testimonials:** Müşteri yorumları
- **Contact:** İletişim formu

---

### 🏥 Veteriner Klinikleri (`/VeterinaryClinics`)

**Dosya:** `app/VeterinaryClinics/page.tsx`

- GIF arka planlı hero bölümü
- 8 veteriner hizmeti kartı (Genel Muayene, Aşılama, Diş Bakımı vb.)
- "Neden Biz?" bölümü

---

### 🛒 Pet Shop (`/petshop`)

**Dosya:** `app/petshop/page.tsx`

- GIF arka planlı hero bölümü
- 6 ürün kategorisi
- 6 öne çıkan ürün kartı
- Markalar bölümü

---

### 🏨 Pet Hotel (`/pethotel`)

**Dosya:** `app/pethotel/page.tsx`

- GIF arka planlı hero bölümü
- 3 oda tipi (Standart, Deluxe, VIP)
- Fiyatlandırma ve özellikler

---

### ⚙️ Hizmetlerimiz (`/services`)

**Dosya:** `app/services/page.tsx`

- Hero bölümü
- 6 hizmet kartı (detaylı özellik listeleri ile)

---

### 📖 Hakkımızda (`/about`)

**Dosya:** `app/about/page.tsx`

- Klinik tanıtımı
- Misyon ve Vizyon kartları

---

### 👥 Ekibimiz (`/team`)

**Dosya:** `app/team/page.tsx`

- Hero bölümü
- 6 ekip üyesi kartı (isim, rol, uzmanlık, eğitim, sosyal medya)

---

### 📜 Sertifikalar (`/certificates`)

**Dosya:** `app/certificates/page.tsx`

- Hero bölümü
- 8 sertifika kartı (yıl, kurum, açıklama)
- Ekibimize yönlendiren CTA

---

### 📝 Blog (`/blog`)

**Dosya:** `app/blog/page.tsx`

- Kategori filtreleri (Tümü, Sağlık, Beslenme, Bakım, Eğitim, Mevsimsel)
- 6 blog yazısı kartı

---

### 📞 İletişim (`/contact`)

**Dosya:** `app/contact/page.tsx`

Contact bileşenini kullanır:

- Mesaj formu (Ad, Telefon, E-posta, Konu, Mesaj)
- Telefon ve e-posta kartları
- Adres bilgisi
- Çalışma saatleri
- Google Maps haritası

---

## 🧩 Bileşenler (Components)

| Bileşen            | Açıklama                                                      |
| ------------------ | ------------------------------------------------------------- |
| `Navbar.tsx`       | Sabit navigasyon barı, scroll'da beyaz arka plan, mobil menü  |
| `Footer.tsx`       | Site alt bilgisi, sosyal medya linkleri, hızlı linkler        |
| `Hero.tsx`         | 3 kartlı ana sayfa girişi (hover efektleri, GIF arka planlar) |
| `About.tsx`        | Klinik hakkında bilgi ve görsel                               |
| `Services.tsx`     | Hizmet kartları grid                                          |
| `Team.tsx`         | Ekip üyeleri grid                                             |
| `Blog.tsx`         | Blog yazıları grid                                            |
| `Faq.tsx`          | Accordion tarzı SSS                                           |
| `Testimonials.tsx` | Müşteri yorum kartları                                        |
| `Contact.tsx`      | İletişim formu ve bilgi kartları                              |

---

## 🎨 Tasarım Özellikleri

### Renk Paleti

| Renk                   | Kod       | Kullanım                     |
| ---------------------- | --------- | ---------------------------- |
| **Ana Renk (Turkuaz)** | `#35B5AA` | Butonlar, vurgular, linkler  |
| **Koyu Turkuaz**       | `#2a9a90` | Hover durumları, gradientler |
| **WhatsApp Yeşil**     | `#25D366` | WhatsApp butonu              |

### Özellikler

- ✅ Responsive tasarım (mobil uyumlu)
- ✅ Modern hover animasyonları
- ✅ Gradient arka planlar
- ✅ Gölge efektleri
- ✅ WhatsApp floating butonu (sağ alt köşe)
- ✅ Smooth scroll
- ✅ Karanlık hero'larda beyaz navbar yazıları

---

## 🚀 Kurulum ve Çalıştırma

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev

# Production build
npm run build

# Production sunucusu
npm start
```

**Geliştirme URL:** `http://localhost:3000`

---

## 📱 WhatsApp Entegrasyonu

Tüm sayfalarda sağ alt köşede sabit WhatsApp butonu bulunur.

- **Numara:** 05338604263
- **Link:** `https://wa.me/905338604263`

---

## 📂 Sayfa URL'leri

| Sayfa                | URL                  |
| -------------------- | -------------------- |
| Ana Sayfa            | `/`                  |
| Veteriner Klinikleri | `/VeterinaryClinics` |
| Pet Shop             | `/petshop`           |
| Pet Hotel            | `/pethotel`          |
| Hizmetlerimiz        | `/services`          |
| Hakkımızda           | `/about`             |
| Ekibimiz             | `/team`              |
| Sertifikalar         | `/certificates`      |
| Blog                 | `/blog`              |
| İletişim             | `/contact`           |

---

## 📋 Navbar Menüsü

1. Ana Sayfa
2. Hizmetlerimiz
3. Hakkımızda
4. Ekibimiz
5. Sertifikalar
6. Blog
7. İletişim

---

**Geliştirici:** Pet Town Ekibi  
**Son Güncelleme:** Ocak 2026
