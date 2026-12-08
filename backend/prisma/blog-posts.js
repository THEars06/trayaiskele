// Tüm blog yazıları (seed için). Kısa SSS bölümleri ilgili yazılara eklenir.
const base = [...require('./blog-posts-1'), ...require('./blog-posts-2')];

const extras = {
  'iskele-kiralama-fiyatini-etkileyen-faktorler': `

## Sık sorulan sorular

### İskele kiralama fiyatı metrekareye göre mi hesaplanır?

İskele alanı (cephe uzunluğu ile çalışma yüksekliği) ve kiralama süresi hesabın temelini oluşturur. Ancak sistem türü, kurulum ve söküm, nakliye ve mühendislik gibi kalemler de toplam maliyeti etkilediği için tek ve sabit bir rakam vermek doğru olmaz. Bu yüzden proje bilgileriyle teklif hazırlanır.

### Kiralama süresi uzarsa ne olur?

Şantiye programı değişirse kiralama süresi uzatılabilir. Bunu teklif aşamasında konuşmak ve olası uzatma koşullarını öğrenmek, sonradan sürpriz yaşamamanızı sağlar.

### Teklif için hangi bilgileri paylaşmalıyım?

Cephe uzunluğu, çalışma yüksekliği, proje konumu ve tahmini kiralama süresi yeterlidir. Elinizde proje çizimi ya da fotoğraf varsa paylaşmanız değerlendirmeyi kolaylaştırır.`,

  'cephe-iskelesi-ile-kalip-alti-iskele-farklari': `

## Sık sorulan sorular

### Aynı projede hem cephe iskelesi hem kalıp altı iskele gerekebilir mi?

Evet. Kaba inşaat sürerken içeride döşeme ve kirişler için kalıp altı iskele, dışarıda ise çalışanların cephede güvenle çalışabilmesi için cephe iskelesi kullanılabilir. İhtiyaca göre iki sistemi birlikte planlamak mümkündür.

### Teleskopik dikme kalıp altı iskele midir?

Teleskopik dikmeler, kalıp altı destek sistemlerinin en yaygın elemanlarından biridir. Yükseklikleri kat yüksekliğine göre ayarlanabilir ve H20 kirişlerle birlikte kalıp desteği sağlar. Çok ağır yükler ya da yüksek tavanlar için kalıp altı ağır yük iskelesi gibi daha güçlü sistemler gerekebilir.

### Yük taşıyan bir iskele için proje gerekir mi?

Kalıp altı gibi yük taşıyan sistemlerde proje çizimi ve statik hesap, güvenli tasarımın önemli bir parçasıdır. Mühendislik desteği alarak sistemi buna göre planlamanızı öneririz.`,

  'flansli-ringlock-iskele-avantajlari': `

## Sık sorulan sorular

### Flanşlı iskele H tipi iskeleden daha mı güvenlidir?

Biri diğerinden otomatik olarak daha güvenli değildir. Her iki sistem de doğru seçildiğinde, doğru kurulduğunda ve düzenli kontrol edildiğinde güvenlidir. Fark, kullanım amacında ve cephe geometrisindedir: düz cephelerde H tipi hızlı çözüm sunar, karmaşık geometrilerde flanşlı sistem daha esnektir.

### Flanşlı iskele yalnızca endüstriyel tesislerde mi kullanılır?

Hayır. Endüstriyel tesislerde sık tercih edilse de karmaşık cepheli konut ve ticari yapılarda da kullanılabilir.

### Flanşlı iskele kurulumu ne kadar sürer?

Süre, iskelenin ölçüsüne, yüksekliğine ve cephe geometrisine bağlıdır. Net bir süre için projenin ölçülerine göre değerlendirme yapılması gerekir.`,

  'corlu-ve-tekirdagda-iskele-kiralarken-dikkat-edilmesi-gerekenler': `

## Sık sorulan sorular

### Çorlu dışında hangi bölgelere hizmet veriyorsunuz?

Çorlu merkezliyiz; Tekirdağ, Çerkezköy, Edirne ve Kırklareli başta olmak üzere Trakya ve Marmara Bölgesi genelinde hizmet veriyoruz.

### Teklif ne kadar sürede hazırlanır?

Cephe uzunluğu, çalışma yüksekliği, proje konumu ve tahmini süre paylaşıldığında mühendislik ekibimiz aynı gün içinde metraj ve teklif hazırlar.

### Kurulum ve nakliye hizmeti veriyor musunuz?

Evet. İsteğe bağlı olarak kendi araç filomuzla şantiyenize sevkiyat yapıyor, kurulum ve sökümü MYK belgeli ekiplerimizle tamamlıyoruz.`,
};

module.exports = base.map((p) => ({ ...p, content: p.content + (extras[p.slug] || '') }));
