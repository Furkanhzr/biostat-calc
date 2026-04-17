# İnönü Üniversitesi Biyoistatistik Hesaplama Modülü

Bu proje, İnönü Üniversitesi Tıp Fakültesi Biyoistatistik ve Tıp Bilişimi Anabilim Dalı için tasarlanmış bağımsız, modern ve modüler bir "Hesaplama Modülü" web uygulamasıdır.

## Proje Amacı
- Kuramsal olasılık dağılımlarının (Poisson ve Normal dağılım vb.) analizlerini ve görselleştirmelerini web tabanlı ve hızlı bir şekilde sunmak.
- İleride eklenebilecek (örn. Matris hesaplamaları) yeni matematiksel modüller için esnek ve sürdürülebilir bir altyapı oluşturmak.
- Üniversitenin kurumsal kimliğine uygun, akademik ve profesyonel bir arayüz (UI/UX) sağlamak.

## Kullanılan Teknolojiler
- **React 18 & TypeScript**: Güçlü tiplendirme ve modüler bileşen yapısı için.
- **Vite**: Çok hızlı derleme ve yerel geliştirme ortamı sağlaması için.
- **React Router**: İstemci tarafında modüller arası (Sayfalar arası) hızlı geçiş için.
- **Recharts**: Matematiksel fonksiyonların (PMF, PDF çizimleri) görselleştirilmesi için.
- **Vanilla CSS (Design System)**: Dışa bağımlılığı azaltmak, performansı maksimize etmek ve İnönü Üniversitesi kurumsal/akademik tasarım temanını CSS Variable'lar aracılığıyla en saf halde tutmak için (Tailwind vb. kullanılmamıştır).
- **i18next**: Çok dilli destek (Türkçe/İngilizce) için.
- **Lucide React**: Modern, temiz ve ölçeklenebilir SVG ikonlar için.

## Kurulum ve Çalıştırma

### Gereksinimler
- Node.js (V20+ önerilir)

### Adımlar

1. Gerekli kütüphaneleri yükleyin:
```bash
npm install
```

2. Geliştirme (Development) sunucusunu başlatın:
```bash
npm run dev
```

3. Tarayıcınızda açılan lokal adrese (genellikle `http://localhost:5173`) gidin.

### Production Build Alma
Uygulamayı canlı ortama çıkmadan önce optimize etmek için:
```bash
npm run build
```
Bu işlem sonucunda `dist/` klasörü içerisinde tamamen statik, HTML/JS/CSS içerikli projeniz hazır olacaktır. Bu klasörü Apache, Nginx, Vercel veya herhangi bir statik sunucuda barındırabilirsiniz (Veritabanı veya Node.js backend gerektirmez).

## Özellikler (İlk Sürüm)
- **Modüler Mimari**: Her dağılım (Poisson, Normal) tamamen yalıtılmış kod alanlarına sahiptir.
- **Çoklu Dil Desteği**: Header üzerindeki buton ile anında TR/EN geçiş yapılabilir.
- **Veritabanı Bağımsız**: Sadece tarayıcı üzerinde hızlı matematiksel hesaplamalar yürütülür ("Pure Functions").
- **Grafik Çizimleri**: Girilen parametre ve X değerlerine/aralıklarına göre anlık güncellenen Olasılık Kütle ve Olasılık Yoğunluk grafikleri.

## Kod Organizasyonu
Detaylı teknik bilgi ve kod mimarisi rehberi için lütfen [ARCHITECTURE.md](./ARCHITECTURE.md) dosyasını okuyun.
