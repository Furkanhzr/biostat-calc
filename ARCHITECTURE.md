# Mimari ve Geliştirici Rehberi (ARCHITECTURE.md)

Bu belge, "İnönü Üniversitesi Biyoistatistik Hesaplama Modülü" web uygulamasının mimarisini, tasarım kararlarını ve projenin nasıl genişletilebileceğini (yeni modüller, dağılımlar eklenebileceğini) açıklamaktadır.

Alt modüllerin kapsamlı teknik detayları için:
- 🤖 [AI Destekli Raporlama Sistemi → AI_REPORTING_MODULE.md](./AI_REPORTING_MODULE.md)
- 📊 [Veri Simülasyonu Mimarisi → DATA_SIMULATION_ARCHITECTURE.md](./DATA_SIMULATION_ARCHITECTURE.md)

---

## Ana Prensipler
1. **Veritabanı Yok, Saf Matematik**: Hesaplamaların tamamı istemci tarafında (tarayıcıda), anında tepki verecek şekilde gerçekleştirilir. Matematiksel mantık UI koduna karışmaz.
2. **Modülerlik ("Domain Based")**: Yeni bir istatistiksel dağılım veya Matris hesaplama modülü ekleneceğinde, sadece o domaine ait dizinde çalışılır. Paylaşılan UI/Core fonksiyonlar minimumda tutulur.
3. **Temiz Kod (Clean Code) ve Bağımlılıktan Kaçınma**: Mümkün olduğunca dış kütüphanelerden (Redux, Tailwind vb.) kaçınılmış, sadelik ön planda tutulmuştur.
4. **Backend Yalnızca AI İçin**: İstemci tarafı hesaplamalara ek olarak, AI destekli rapor yorumlama özelliği için izole bir Node.js/Express backend (`server/`) bulunmaktadır. Backend, AI Provider'ları soyutlar ve güvenlik filtresi (OutputGuard) uygular.

---

## Dizin (Klasör) Yapısı

### Proje Kökü
```
inonu-biostat-calc/
├── AI_REPORTING_MODULE.md           # AI raporlama modülü teknik dokümanı
├── DATA_SIMULATION_ARCHITECTURE.md  # Veri simülasyonu teknik dokümanı
├── ARCHITECTURE.md                  # Bu dosya — genel mimari rehberi
├── README.md                        # Proje tanıtımı
├── package.json                     # Frontend bağımlılıkları (React, Vite, i18next vb.)
├── vite.config.ts                   # Vite yapılandırması
├── tsconfig.json                    # TypeScript kök konfigürasyonu
├── tsconfig.app.json                # Frontend TypeScript ayarları
├── tsconfig.node.json               # Node ortamı TypeScript ayarları
├── eslint.config.js                 # ESLint konfigürasyonu
├── index.html                       # Vite giriş HTML dosyası
├── .env                             # Ortam değişkenleri (API key vb.)
├── server/                          # AI Backend (ayrı package.json & bağımlılıklar)
└── src/                             # Frontend kaynak kodu (React)
```

### Frontend (`src/`)
```
src/
├── main.tsx                         # React Root ve i18n importu
├── App.tsx                          # Router konfigürasyonu (React Router DOM)
├── App.css                          # App-level stil tanımları
├── index.css                        # CSS Design System (değişkenler, utility class'lar)
│
├── assets/                          # Statik dosyalar
│   ├── hero.png                     # Ana sayfa görseli
│   ├── react.svg
│   └── vite.svg
│
├── types/                           # Global TypeScript tip tanımları
│   └── react-katex.d.ts             # react-katex modül deklarasyonu
│
├── i18n/                            # Çoklu dil desteği (TR / EN)
│   ├── config.ts                    # i18next başlatma ve konfigürasyonu
│   └── locales/
│       ├── tr.json                  # Türkçe çeviriler
│       └── en.json                  # İngilizce çeviriler
│
├── components/                      # Paylaşılan (shared) UI bileşenleri
│   ├── layout/                      # Sayfa çatısı bileşenleri
│   │   ├── Header.tsx               # Üst menü / başlık çubuğu
│   │   ├── Header.css
│   │   ├── MainLayout.tsx           # Ana sayfa düzeni (layout wrapper)
│   │   ├── MainLayout.css
│   │   ├── Sidebar.tsx              # Sol navigasyon paneli
│   │   └── Sidebar.css
│   └── ui/                          # Tekrar kullanılabilir arayüz birimleri
│       ├── BackgroundParticles.tsx   # Arka plan parçacık animasyonu
│       ├── BackgroundParticles.css
│       ├── ResultCard.tsx            # Sonuç gösterimi kartı
│       ├── ResultCard.css
│       ├── SegmentedControl.tsx      # Segmented tab kontrolü
│       ├── ReportActions.tsx         # "Rapor Oluştur / PDF / Word" buton grubu
│       ├── ReportDialog.tsx          # AI rapor önizleme ve indirme modalı
│       └── ReportPreviewSummary.tsx  # Modal içi rapor içerik önizlemesi
│
├── lib/                             # İş mantığı katmanları (UI'dan bağımsız)
│   ├── math/                        # Matematiksel algoritmalar (PURE FUNCTIONS)
│   │   ├── distributions.ts         # Normal, Poisson, Binomial vb. PDF/PMF/CDF formülleri
│   │   └── simulation.ts            # Simülasyona özel matematik fonksiyonları
│   ├── ai/                          # AI Frontend client katmanı
│   │   ├── types.ts                 # AI istek/yanıt tipleri
│   │   ├── client.ts                # Backend AI endpoint'ine HTTP istekleri (In-flight cache)
│   │   ├── fallback.ts              # AI çökerse gösterilecek statik yedek mesajlar
│   │   ├── adapters.ts              # Backend yanıtını Frontend formatına dönüştürücü
│   │   └── services/
│   │       └── generateReportNarrative.ts  # AI rapor zenginleştirme orkestratörü
│   └── reporting/                   # Rapor export altyapısı
│       ├── types.ts                 # ReportPayload, AiReportSection vb. veri modelleri
│       ├── buildReportPayload.ts    # Ham hesaplama verisi → ReportPayload dönüştürücü
│       ├── formulas.ts              # LaTeX formül işleme yardımcıları
│       ├── exporters/
│       │   └── docx.ts              # Word (.docx) export motoru (docx kütüphanesi)
│       └── utils/
│           ├── chartToImage.ts      # html2canvas ile grafik → Base64 image dönüşümü
│           └── download.ts          # Blob → dosya indirme yardımcısı
│
├── modules/                         # Domain-based feature modülleri
│   ├── distributions/               # İstatistiksel dağılım hesaplama modülleri
│   │   ├── continuous/              # Sürekli dağılımlar
│   │   │   ├── normal/
│   │   │   ├── exponential/
│   │   │   ├── gamma/
│   │   │   ├── beta/
│   │   │   ├── chi-square/
│   │   │   ├── student-t/
│   │   │   ├── f-distribution/
│   │   │   ├── erlang/
│   │   │   └── uniform/
│   │   └── discrete/                # Kesikli dağılımlar
│   │       ├── poisson/
│   │       ├── binomial/
│   │       ├── bernoulli/
│   │       ├── geometric/
│   │       ├── hypergeometric/
│   │       ├── negative-binomial/
│   │       ├── multinomial/
│   │       ├── discrete-uniform/
│   │       └── skellam/
│   └── data-simulation/             # Veri simülasyonu modülü
│       ├── DataSimulationPage.tsx    # Ana simülasyon sayfası
│       ├── data-simulation.css      # Simülasyon modülü stilleri
│       ├── components/              # Simülasyona özel UI bileşenleri
│       │   ├── ColumnConfigTable.tsx
│       │   ├── CustomSelect.tsx
│       │   ├── DatasetPreviewTable.tsx
│       │   ├── DistributionParameterFields.tsx
│       │   └── SimulationConfigPanel.tsx
│       ├── engine/
│       │   └── simulator.ts         # Simülasyon motoru (Web Worker ile çalışır)
│       ├── hooks/
│       │   ├── useSimulationConfig.ts
│       │   └── useColumnResize.ts
│       ├── types/
│       │   └── simulation.ts        # Simülasyon tip tanımları
│       └── utils/
│           ├── exportCsv.ts         # CSV export
│           ├── exportXlsx.ts        # Excel (.xlsx) export
│           └── validation.ts        # Parametre doğrulama kuralları
│
└── pages/                           # Route-level sayfa kapsayıcıları
    ├── HomePage.tsx                  # Ana sayfa
    └── CategoryPage.tsx             # Dağılım kategori listesi sayfası
```

### Backend (`server/`)
```
server/
├── package.json                     # Backend bağımlılıkları (Express, Zod, dotenv vb.)
└── src/
    ├── index.ts                     # Express sunucu başlangıç noktası (port: 3001)
    ├── controllers/
    │   └── reportAiController.ts    # Gelen isteği Zod ile doğrular, servise iletir
    ├── services/
    │   └── reportAiService.ts       # Cache (SHA-256), In-flight dedup, AI orkestrasyon
    ├── providers/
    │   ├── types.ts                 # IAiProvider arayüzü
    │   ├── index.ts                 # Provider Factory (getAiProvider)
    │   ├── huggingFaceProvider.ts   # HuggingFace Router → LLaMA 3.3 70B (aktif provider)
    │   └── apiProvider.ts           # Simüle/örnek provider (geliştirme amaçlı)
    ├── schemas/
    │   ├── reportAiRequest.schema.ts    # Giriş verisi Zod şeması
    │   └── reportAiResponse.schema.ts   # Çıkış verisi Zod şeması
    ├── guards/
    │   └── outputGuard.ts           # Tıbbi halüsinasyon/teşhis engelleyici filtre
    ├── routes/
    │   └── reportAi.ts              # /api/report-ai route tanımı
    └── lib/
        └── formulaRegistry.ts       # Dağılım → LaTeX formül eşleme (AI fallback)
```

---

## Mimari Kararlar ve Gerekçeleri

### CSS ve Tasarım Sistemi
Proje kurumsal bir "akademik/ciddi" çizgiye sahip olması için, doğrudan CSS değişkenleri üzerinden bir "Design System" kullanılarak geliştirilmiştir (`src/index.css`). 
- Amaç sınırsız bağımlılık veya çok fazla utility sınıfı yükünü azaltmaktır.
- Butonlar, Margin/Padding aralıkları, Kart yapıları (`.card`) genel utility class'lar ile sağlanır.
- Renk şeması `var(--color-primary)` ve `var(--color-secondary)` üzerine kurgulanmıştır.

### "Pure Functions" Yaklaşımı (`lib/math/`)
Geliştiriciler, matematiksel hesaplamaları UI içerisine (`useState`, `useEffect` vb. arasına) GÖMMEMELİDİR.
- Matematik fonksiyonları argüman alır (`lambda, k, mean, sd vb.`) ve matematiksel bir sayı (veya obje) döndürür.
- Bunlar hiçbir şekilde React bileşeni değildir, dolayısıyla Unit Test (Birim Test) yazılması saniyeler sürer, oldukça güvenlidir.

### Web Worker Tabanlı Simülasyon
Büyük veri setlerinin üretilmesi (10.000+ satır) tarayıcıyı dondurma riski taşır. Bu nedenle simülasyon motoru (`modules/data-simulation/engine/simulator.ts`) Web Worker olarak çalışır, ana thread'i bloke etmez. Detaylar için → [DATA_SIMULATION_ARCHITECTURE.md](./DATA_SIMULATION_ARCHITECTURE.md)

### AI Provider Soyutlaması
Backend, hiçbir AI sağlayıcısına (OpenAI, Anthropic, HuggingFace) doğrudan bağımlı değildir. `IAiProvider` arayüzü ve Factory pattern sayesinde sağlayıcı değişikliği tek dosyada yapılır. Detaylar için → [AI_REPORTING_MODULE.md](./AI_REPORTING_MODULE.md)

---

## Yeni Modül veya Dağılım Nasıl Eklenir?

Yeni bir "Binomial Dağılım" veya tamamen farklı bir "Matris Hesaplama" modülü ekleyeceğinizi varsayalım. İzlemeniz gereken yol şudur:

1. **Matematik Fonksiyonlarını Ekleyin**: 
   `src/lib/math/` altında yeni bir dosya oluşturun veya `distributions.ts` içerisine PDF, CDF formüllerini PURE function olarak yazın.
2. **Feature Klasörünü Oluşturun**:
   `src/modules/distributions/continuous/` veya `discrete/` altında yeni klasör yaratın. İçerisinde ana calculator bileşenini oluşturun. UI, Recharts ve Form state'lerini buraya entegre edin.
3. **i18n Çevirilerini Tanımlayın**:
   `src/i18n/locales/tr.json` ve `en.json` dosyalarındaki `distributions` objesinin altına kendi modülünüzün başlık ve metinlerini ekleyin.
4. **Router ve Menüye Ekleyin**:
   - `src/App.tsx` içerisindeki `<Routes>` alanına yeni `<Route>` objenizi bağlayın.
   - `src/components/layout/Sidebar.tsx` içerisinde NavLink oluşturarak menü kısayolunu ekleyin.
5. **Rapor Desteği Ekleyin (Opsiyonel)**:
   Yeni dağılımınızın da Word/PDF ve AI rapor desteğine kavuşması için bileşeninize `<ReportActions />` komponentini entegre edin. Detaylar için → [AI_REPORTING_MODULE.md](./AI_REPORTING_MODULE.md)

Sistem, yeni bir modülü "Eklenti (Plug-in)" gibi kabul edecek, mevcut modüllere dokunmadan yeni özellik canlıya alınabilecektir.

---

## i18n Nasıl Genişletilir?
- Proje `i18next` ve `react-i18next` paketlerini kullanmaktadır.
- Hook yapılarında (`import { useTranslation } from 'react-i18next'`) `const { t } = useTranslation()` kullanılır.
- Kod içerisine "Sabit string" (Hardcoded text) hiçbir metin yazılmaz. Metinler önce JSON dosyalarına girilir, sonra `t('path.to.text')` fonksiyonu ile çağırılır.

---

## Çalıştırma

### Frontend (React + Vite)
```bash
# Proje kök dizininde
npm install
npm run dev
```

### Backend (AI Rapor Sunucusu)
```bash
cd server
npm install
HUGGINGFACE_API_KEY="your_key_here" npm run dev
```

> **Not:** AI raporlama özelliğinin çalışması için her iki servisin de aynı anda ayakta olması gerekir. Backend varsayılan olarak `http://localhost:3001` üzerinde çalışır.
