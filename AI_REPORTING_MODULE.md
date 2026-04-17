# AI Destekli Raporlama Sistemi (Reporting Module)

Bu doküman, projeye eklenen "AI Destekli Rapor Oluşturma" özelliğinin güncel mimarisini, veri akışını, entegrasyon yöntemlerini ve klasör yapısını detaylı bir şekilde açıklamaktadır. Sistem, hesaplama sonuçlarını profesyonel belge formatlarında (Word, PDF) sunarken, opsiyonel olarak Yapay Zeka tabanlı anlamlandırma (AI Narrative) katmanı sağlar.

---

## 1. Modülün Amacı
Kullanıcının istatistiksel hesaplama modüllerinde (Normal Dağılım, Poisson, vb.) elde ettiği sonuçları yapılandırılmış, akademik ve klinik standartlara uygun şekillerde Word (.docx) veya PDF olarak dışa aktarmasını sağlamaktır.
Seçilebilir ses tonlarıyla (Akademik, Klinik, Öğrenci Dostu, Özet vb.) desteklenen "Yapay Zeka Yorumu" özelliği ile sonuçlar, hedeflenen okuyucu kitlesine göre otomatik anlamlandırılır ve matematiksel formüllerle (LaTeX formülleri) zenginleştirilir.

## 2. Temel Prensipler
- **Deterministic (Kesin) Çekirdek:** AI tamamen opsiyoneldir. Çökmesi veya gecikmesi rapor üretimi sürecini durdurmaz. Temel hesaplama değerleri olan "deterministic" rapor her zaman alınabilir.
- **Provider-Agnostic (Sağlayıcı Bağımsız) Yapı:** Frontend hiçbir şekilde AI servisi veya modeli bilmez (örn. LLaMA, OpenAI, HuggingFace). Backend'deki Factory yapısı sağlayıcı değişimini tek noktadan yönetmemizi sağlar.
- **Data-to-Document Export İşlemi:** PDF ve Word belgeleri ekrandaki görüntünün alınmasıyla (ekran resmi) değil, hazırlanan `ReportPayload` veri modeli üzerinden vektörel/metinsel olarak sıfırdan oluşturulur.
- **Güvenlik İçin Output Guard:** Yapay zekanın hastaya tanı koymasını veya reçete yazmasını (halüsinasyon) engellemek amacıyla kelime bazlı sıkı bir güvenlik filtresi (Output Guard) devrededir.

---

## 3. Klasör ve Dosya Yapısı

Sistemin kod tabanı temel olarak **Frontend (`src/`)** ve **Backend (`server/`)** şeklinde bölünmüştür:

### Frontend Yapısı (`src/`)
```text
src/
├── components/
│   └── ui/
│       ├── ReportActions.tsx         # Dağılımlarda kullanılan "Rapor Oluştur/PDF/Word İndir" butonları
│       ├── ReportDialog.tsx          # Önizleme, Ton/Dil seçimi ve İndirme işlemlerini sunan Modal
│       └── ReportPreviewSummary.tsx  # Modal içindeki raporun görsel formatta tablo vb. önizlemesi
├── lib/
│   ├── ai/
│   │   ├── adapters.ts               # Backend'den gelen veri yapılarını Frontend için uyumlar
│   │   ├── client.ts                 # Backend AI API uç noktasına HTTP isteklerini atan fonksiyonlar
│   │   ├── fallback.ts               # İşlem çökmesi durumlarında kullanıcıya gösterilecek yedek statik yorumlar
│   │   ├── types.ts                  # Yapay zeka veri modelleri
│   │   └── services/                 # AI istek süreçlerini yöneten servisler
│   └── reporting/
│       ├── buildReportPayload.ts     # Ham hesaplama sonucunu -> ReportPayload nesnesine çevirir
│       ├── types.ts                  # SİSTEMİN KALBİ: ReportPayload arayüzü ve diğer export veri tipleri
│       ├── formulas.ts               # Matematik formül çıktıları (LaTeX vs.) işlemleri
│       ├── exporters/
│       │   ├── docx.ts               # Veriyi ".docx" formatına programatik dönüştüren motor
│       │   └── pdf.ts                # Veriyi ".pdf" formatına programatik dönüştüren motor
│       └── utils/
│           ├── chartToImage.ts       # Uygulamadaki grafik komponentini html2canvas ile fotoya çevirir
│           └── download.ts           # Tarayıcıda oluşan Blob'u dosyaya çevirip bilgisayara indiren metodlar
```

### Backend Yapısı (`server/src/`)
```text
server/src/
├── controllers/
│   └── reportAiController.ts         # Gelen API isteğini Zod ile doğrulayıp servise atar
├── guards/
│   └── outputGuard.ts                # Metin içerisinde tıbbi teşhis vb. yasaklı kelimeleri denetleyen filtre
├── lib/
│   └── formulaRegistry.ts            # AI formülü oluşturamazsa kullanılacak güvenli istatistiksel "fallback" LaTeX formülleri
├── providers/
│   ├── types.ts                      # IAiProvider Arayüz tanımı (Agnostic AI model entegrasyonu)
│   ├── index.ts                      # Konfigürasyona veya duruma göre kullanılacak Provider'ı dönen Factory metodu
│   ├── huggingFaceProvider.ts        # HuggingFace (LLaMA/DeepSeek vb.) tabanlı JSON prompt inşası ve iletişimi
│   └── apiProvider.ts                # Simüle edici / Örnek Provider 
├── schemas/
│   ├── reportAiRequest.schema.ts     # Gelen isteğin payloadını Zod standartlarıyla koruyan şema
│   └── reportAiResponse.schema.ts    # Dönecek AiNarrativeResponseDto formatını doğrulayan şema
└── services/
    └── reportAiService.ts            # AI orkestrastonu, gelişmiş In-flight ve In-memory önbellek (Cache) mekanizması
```

---

## 4. ReportPayload Yapısı
Sistemin tüm parçalarının (Word Exporter, PDF Exporter vb.) ortak dil konuştuğu temel veri modeli `src/lib/reporting/types.ts` içindeki `ReportPayload` modelidir.

```typescript
export interface ReportParameter {
  label: string;
  value: string | number;
}

export interface ReportResult {
  label: string;
  value: string | number;
}

export interface AiReportSection {
  title: string;
  content: string;
  formulaLatex?: string; // AI veya server formulaRegistry tarafından eklenen spesifik LaTeX formül
}

export interface ReportPayload {
  title: string;
  distributionName: string;
  parameters: ReportParameter[];
  results: ReportResult[];
  chartImageBase64?: string;
  deterministicComment?: string;
  
  // Yeni ve asıl kullanılan format: Yapılandırılmış AI formatı
  aiSections?: AiReportSection[]; 
  
  // Geri uyumluluk ve basit fallback'ler için tek blok metin (Eski)
  aiAnalysis?: string; 
  
  limitations?: string[];
  language: 'tr' | 'en';
}
```

---

## 5. Veri Akışı ve Süreç
1. **İstekte Bulunma:** Kullanıcı herhangi bir dağılım sayfasında hesaplama sonrası belirleren `ReportActions` butonlarından birine tıklar.
2. **Payload Hazırlanması:** Parametreler, sonuçlar ve anlık grafik görüntüsü (ekranda grafik varsa `chartToImage.ts` ile) alınıp bir asgari `ReportPayload` oluşturulur.
3. **Modal Gösterimi:** `ReportDialog` modalı üzerinde bu ham bilgilerin önizlemesi (taslak hali) ortaya çıkar.
4. **AI Etkileşimi:** "AI Yorumu" switch'i veya opsiyonu açık ise:
   - Frontend, format (Tonlama, Dil) detaylarını dahil ederek Backend'in AI endpointine istek gönderir.
   - `reportAiService.ts` benzersiz girdi özelliklerinden (parametreler, versiyon, dil, ton) bir Hash oluşturur ve **Persistent/In-flight Cache (Önbellek)** arar. Hit olursa saniyeler sürecek AI beklemesi atlanır.
   - Önbellekte yoksa `HuggingFaceProvider` gibi spesifik Provider'lar yardımıyla katı bir "JSON çıktı şeması" içeren System Prompt kullanılarak modelden 4 aşamalı/bölümlü dönüt alınır (`AiReportSection[]`). (Gerekirse Section 1 alanındaki LaTeX formül `formulaRegistry.ts` ile güvenli şekilde fallback doldurulur.)
   - Modelin ilettiği içerik `OutputGuard` (Zararlı kelime filtresi) işleminden geçerek sorunsuz olduğundan emin olunur ve sunucudan dönülür.
   - Modal bu dizi yapısını (`aiSections`) tablo benzeri görsel parçalara ayırarak zenginleştirilmiş metin/formüller olarak gösterir.
5. **İndirme (Export):** "PDF / Word İndir" butonuna basıldığında ekranda render edilen yapının kendisi değil doğrudan bellekteki nihai `ReportPayload`, `pdf.ts` (jsPDF) veya `docx.ts` motorlarına beslenerek kaliteli, saf, seçilebilir metin şeklinde cihaza indirilir.

---

## 6. Güvenirlik, Hata, ve Önbellek (Cache) Mekanizmaları

- **Düzenli Önbellek (Persistent Cache) & In-Flight Sınırlayıcı:** AI çok taleplerde yavaş olabilir veya pahalıdır. `reportAiService.ts` de SHA-256 tabanlı bir hashleme (veri değer sırası, prompt vesiyon vs dikkate alınarak) önbellekleme sağlanmıştır. Üstelik bir istek gitmişse ve aynı istek anında bir daha gönderilirse (kullanıcı seri basarsa), sistem paralel istek tutmaz ve tek request olan In-Flight isteği döner.
- **Formül Fallback (`formulaRegistry.ts`):** Metin bazlı bir LLM bazen spesifik LaTeX tabanlı detayları yanlış verebilir veya atlayabilir. Modüllerin asıl `PDF/PMF` formülleri backend ortamında registry içinde var olur ve AI formül dönerken hata yapmışsa buradan güvenli veri entegre edilmiş olur.
- **Fail-Safe Mimari (`fallback.ts`):** Timeout'a uğrama veya bağlantı kopmaları halinde sistem kullanıcıyı rapora mahrum bırakmaz. Frontend'de sadece uyarı ekleyip ("Yapay Zeka Yorumu Eklemeden Rapor Oluşturuldu"), geri kalan matematiksel öz ve güvenilir standart rapora basılır (`deterministicComment` kullanımı üzerinden v.b). Uygulama kararlılığından taviz vermez.

---

## 7. AI Sağlayıcısı (Provider) Ekleme ve Esneklik
Eğer LLM modelini/yazılımını güncellemek isterseniz (örneğin OpenAI, Anthropic, veya Local Ollama kurulumuna geçiş), proje Provider Factory mantığı ile dizayn edildiğinden aşırı basittir:
1. `server/src/providers/` klasörüne yeni bir TypeScript class dosyası edinin, Örn: `openAiProvider.ts`.
2. Bu sınıfın içini `IAiProvider` tipine uygun `generateNarrative` metodunu içeren biçimde tasarlayın. (Aynı Zod `request` ve `response` şemasını sağladığınızdan emin olun.)
3. Diğer hiçbir kodu ellemeyerek sadece `server/src/providers/index.ts` altındaki `getAiProvider` dönütününü konfigüre edin.

---

## 8. Yeni Bir Hesaplama Modülüne Rapor Nasıl Bağlanır?
Sistem, domain temelli (yeni eklenecek dağılımlara bağımsız) geliştirilmiştir. Bir dağılımın ana JSX kodlarına aşağıdaki 2 yapı eklenerek hızlıca Rapor/Word/PDF aktif hale getirilebilir.

```tsx
import { ReportActions } from '@/components/ui/ReportActions';
import { useTranslation } from 'react-i18next';

// ... İstediğiniz bir dağılım veya modül render kodunda...
const { t } = useTranslation();

const getReportConfig = () => {
  return {
    title: t('app.title'),
    distributionName: t('distributions.gamma.title'), // Örn: Gamma distribution
    parameters: [
      { label: "Alpha (α)", value: parameters.alpha },
      { label: "Beta (β)", value: parameters.beta }
    ],
    results: [
      { label: "Hesaplanan Olasılık", value: probabilityResult }
    ],
    deterministicComment: `Bu hesaplama X={x} için Kesin Olasılık (Deterministic) sonucu vermiştir.`,
  };
};

return (
  <>
    {/* PDF Exporter'ın ekran görüntüsünü çekebilmesi için chart wrapper'ına bir id atanır */}
    <div id="gamma-chart-container"> ... Recharts Grafiğiniz ... </div>
    
    <div className="mt-8 flex justify-end">
      {/* İndirme eylemlerini bağlamış oluruz */}
      <ReportActions configBuilder={getReportConfig} chartElementId="gamma-chart-container" />
    </div>
  </>
);
```

---

## 9. Çalıştırma Komutları

Sistemin "AI Raporlama" özelliklerinin tam kapasitede çalışması için hem **Frontend** hem de **Backend** servisleri eş zamanlı ayakta olmalıdır.

### 1. Backend Sunucusunu Başlatmak (AI Servisi)
Backend uygulaması `.env` içinden veya ortam değişkenlerinden okuyacağı `HUGGINGFACE_API_KEY`'e ihtiyaç duyar.
```bash
# Backend klasörüne geçin
cd server

# Bağımlılıkları yükleyin
npm install

# HuggingFace anahtarını tanımlayıp sunucuyu başlatın
HUGGINGFACE_API_KEY="api_anahtariniz_buraya" npm run dev
```

### 2. Frontend'i Başlatmak (React Uygulaması)
Kullanıcıların eriştiği arayüzdür. Yeni bir terminal sekmesinde projeyi ayağa kaldırın.
```bash
# Ana (kök) proje dizininde olun
npm install
npm run dev
```