# Veri Seti Simülasyonu (Data Simulation) Modülü Mimari Rehberi

Bu belge, "İnönü Üniversitesi Biyoistatistik Hesaplama Modülü" kapsamında geliştirilen Veri Seti Simülasyonu (Data Simulation) modülünün teknik mimarisini, yapı taşlarını ve tasarım kararlarını detaylandırmak amacıyla hazırlanmıştır. Projeyi devralacak olan geliştiricilere derinlemesine ve net bir rehber sağlamayı hedefler.

---

## 1. Modülün Amacı
Veri Seti Simülasyonu modülü, akademik ve pratik eğitim süreçleri, tıbbi araştırma modellemeleri ve veri bilimi testleri için sentetik veri kümeleri oluşturmak üzere tasarlanmıştır. Kullanıcının belirlediği istatistiksel dağılımlar temelinde sanal verileri üretir ve Excel uyumlu (CSV) olarak dışa aktarır.

## 2. Ana Prensipler
- **Ayrılık (Separation of Concerns):** Veri üretim matematiği kesinlikle UI (React bileşenleri) içerisine gömülmez; bağımsız pure fonksiyonlarda barındırılır.
- **Performans Odaklılık:** Çok büyük (örn. 500.000 hücre) veriler üretilirken bile tarayıcı dondurulmaz (asenkron motor kullanılır). Ağır DOM çizimlerinden kaçınmak için DOM üzerindeki tablo sınırlandırılır.
- **Güvenli Genişletilebilirlik:** Ekosisteme yarın yeni bir istatistiksel parametre (örn: Binom) veya çıktılama biçimi eklendiğinde kodun çekirdek sınırlarında büyük değişim yapılmadan ekleme tamamlanabilmelidir.

## 3. Bu Modül Neden Eklendi?
Sistemin ana parçası olan Biyoistatistik Hesaplama (Calculation) modülleri için yeterince temiz ve tutarlı girdi verisi bulunamayabilir. Hem test/kalibrasyon süreçlerindeki güvenilir test ihtiyacını gidermek, hem de eğitim materyalleri tasarlayabilmek adına proje içerisine "Kendi Verini Kendin Yarat" vizyonuyla yerel bir Dataset stüdyosu eklendi.

## 4. Klasör Yapısı
Modül, proje root dizininde `src/modules/data-simulation/` klasörüne hapsedilmiştir. Ana sistemin `math` köküne pure logic uzantıları vermiştir.

```text
src/
├── lib/math/
│   └── simulation.ts                  # Pure mathematical sampling & Async Simulator Engine
├── i18n/locales/                      # (tr.json, en.json uyarı metinleri entegre edilmiştir)
├── modules/data-simulation/
│   ├── components/
│   │   ├── ColumnConfigTable.tsx      # Sütun bazlı parametre ayar bileşeni
│   │   ├── DatasetPreviewTable.tsx    # Gelişmiş veri önizleme ve özet ekranı tablosu
│   │   ├── DistributionParameterFields.tsx # Seçilen modüle/dağılıma has input kartları 
│   │   └── SimulationConfigPanel.tsx  # Veri boyutu ve ana config (Mode) paneli
│   ├── engine/
│   │   └── simulator.ts               # Yüksek hacimli Asenkron Veri Üretim motoru
│   ├── hooks/
│   │   ├── useColumnResize.ts         # Etkileşimli tablo için saf React kolon boyutlandırma
│   │   └── useSimulationConfig.ts     # Tüm Local State'leri kontrol edip Engine ile UI'ı bağlar
│   ├── types/
│   │   └── simulation.ts              # Dataset, ColumnConfig gibi TS arayüzleri (Interface)
│   ├── utils/
│   │   ├── exportCsv.ts               # XLSX uyumlu Katı (Strict) CSV Export
│   │   └── validation.ts              # Pre-Render form doğrulama
│   ├── data-simulation.css            # Responsive ve Premium Tema Stilleri
│   └── DataSimulationPage.tsx         # Root (Sayfa) Yönlendirici Bileşen
```

## 5. Modülün Bileşenleri ve Sorumlulukları
- **DataSimulationPage:** Kapsayıcıdır. i18n başlıklarını basar ve config ile UI bileşenlerini asamble (birleşme) işlemi yapar.
- **SimulationConfigPanel:** Satır, sütun ve Konfigürasyon modunu (Global vs Individual) dinler.
- **DistributionParameterFields:** Form yapısıdır. Sadece kendisine bildirilen "Distribution Type"a (örn. Uniform) göre dinamik input renderlar.
- **DatasetPreviewTable:** Hem özeti (Success) hem datayı çizer, CSV export tuşunu barındırır.
- **useSimulationConfig:** Uygulama beyni. Set edilecek veya üretilecek dataları ve Error validasyonlarını hafızasında/ref'inde tutar.

## 6. Veri Akışı
Kullanıcı Input Girer -> `useSimulationConfig` State Güncellenir (Tablo Kapanır) -> `simulate()` tetiklenir -> `validation.ts` ile katı kontrol -> Başarılıysa `simulator.ts` (Async Engine) veriyi üretir `Promise<Dataset>` -> Hook sonucu alır -> `DatasetPreviewTable` ekrana yansıtır.

## 7. Simülasyon Akışı
Simülasyon motoru (`simulator.ts`), iki katmanlı (Satır ve Sütun) dikey akış sergiler. 10.000 satır için i=0'dan for başlatılır, içerde ise J=0'dan J=50'ye C sütun parametreleriyle o satır oluşturulur. Nihai döngü tamamlandığında devasa Matrix (2D Array) React state'ine gönderilir.

## 8. State Yönetimi Yaklaşımı
React'ın Local State yaklaşımı (Custom Hook içinde bağlanan `useState`) ana yapı taşı seçildi. Redux gibi Global State'ler, bu modülün diğer modüllerle paylaştığı bir global form datası olmadığı için reddedildi. 
**Kritik Yaşam Döngüsü Koruma Kuralı:** Eğer `result` varken state üzerinde bir input'a dokunulursa, önceki `result` verisi otomatik silinerek (`null`) kirli state yanılgısı (Dirty State Data) önlenir.

## 9. Desteklenen Dağılımlar
1. **Normal Dağılım:** Doğadaki Gauss mantığına uygun sentetik veri kümesi.
2. **Poisson Dağılımı:** Belirli bir uzay (zaman/bölge) aralığında gerçekleşen sıçramaları tespit için kullanılır.
3. **Uniform Dağılımı:** Tüm aralıklara eşit gerçekleşme olasılığı atayan düz bir dağılım.
4. **Bernoulli Dağılımı:** Tek bir olayın "başarılı" (1) veya "başarısız" (0) sonucunu modelleyen ayrık dağılım.
5. **Binom Dağılımı:** n sayıda bağımsız Bernoulli denemesindeki başarılı sonuç sayısını modelleyen tür.
6. **Geometrik Dağılım:** İlk başarılı sonucu elde edene kadar yapılacak deneme sayısını (1, 2, 3...) simüle eden dağılımdır.
7. **Exponential Dağılım:** Belirli bir oranda gerçekleşen olaylar arasındaki zamanı modelleyen sürekli dağılım.
8. **Gamma Dağılımı:** Bekleme sürelerini ve çarpık (skewed) değişkenleri modellemek için kullanılan, Alpha ve Lambda parametreli sürekli dağılım.
9. **Erlang Dağılımı:** k (tam sayı) adet bağımsız üstel dağılımın toplamını modelleyen ve Gamma'nın özel bir hali olan sürekli dağılım.
10. **Negative Binomial Dağılımı:** r'inci başarı elde edilene kadar gerçekleşen başarısızlık sayısını modelleyen ayrık dağılım.
11. **Hypergeometric Dağılım:** N elemanlı bir popülasyondan n tane çekildiğinde içindeki K başarı durumlarını modelleyen dağılım.
12. **Multinomial Dağılım:** Birden fazla kategorili denemelerde kategorilerin gözlenme frekanslarını string vektörü ("1, 2, 0" formatında) olarak döner.
13. **Discrete Uniform (Ayrık Düzgün) Dağılım:** a ve b (min, max) sınırları dahil olmak üzere eşit olasılıkla gelen tam sayıları listeler.
14. **Skellam Dağılımı:** İki bağımsız Poisson dağılımlı değişkenin (mu1, mu2) farkını modelleyen dağılımdır. Genellikle spor istatistikleri ve fark skorlarında kullanılır.
15. **Beta Dağılımı:** [0, 1] aralığında değerler alan, olasılıkların ve oranların simülasyonunda kullanılan, α (alpha) ve β (beta) parametreli sürekli dağılım.
16. **Chi-Square (Ki-Kare) Dağılımı:** Standart normal dağılıma sahip bağımsız değişkenlerin karelerinin toplamı olarak kurgulanan varyans dağılımı. df (serbestlik derecesi) parametresi alır.
17. **Student's t-Distribution:** Küçük örneklemlerde kullanılan, standart normal dağılım ile ki-kare dağılımından türetilen p-değeri ve güven aralığı hesaplarında baz alınan sürekli dağılım. df (serbestlik derecesi) parametresiyle belirlenir.
18. **F Distribution (F Dağılımı):** Varyans oranlarının test edilmesinde (ANOVA vb.) kullanılan sürekli olasılık dağılımı. df1 (pay serbestlik derecesi) ve df2 (payda serbestlik derecesi) bekler.

## 10. Dağılım Parametrelerinin Kuralları
Motor kırılmasın diye validasyonların dikkate aldığı katı parametre kuralları mevcuttur:
- **Normal:** Mean (Ortalama) serbest bir sonsuzluktaki sayıdır. Std (Standart Sapma) > 0 olmak zorundadır.
- **Poisson:** Lambda uzay oranı (Orta oran) > 0 olmak zorundadır. Negatif ve 0 olamaz.
- **Uniform:** İlk girilen taban değişken "Min", tavan değişkenden "Max" katiyetle küçük veya eşit olmak zorundadır (Aksi halde Uniform oluşamaz).
- **Bernoulli:** Başarı olasılığı (p) zorunludur ve `0 <= p <= 1` arasında olmalıdır.
- **Binom:** Deneme sayısı (n) zorunludur ve pozitif tam sayı (`n > 0`) olmalıdır. Başarı olasılığı (p) yine `0 <= p <= 1` aralığında olmalıdır.
- **Geometrik:** İlk başarı gelene kadarki deneme sayısını modeller (k=1 değerinden başlar). Başarı olasılığı (p) Formülü tanımsız kılmasını önlemek için "0'dan büyük" ve `<= 1` olmalıdır (`0 < p <= 1`).
- **Exponential:** Oran parametresi (Lambda) sıfırdan kesinlikle büyük olmalıdır (`lambda > 0`).
- **Gamma:** Şekil parametresi (Alpha) ve oran parametresi (Lambda) sıfırdan büyük olmalıdır (`alpha > 0`, `lambda > 0`).
- **Erlang:** Gamma ile aynı olmakla birlikte, oran (Lambda) `> 0` ve farklı olarak şekil parametresinin (k) pozitif "tam sayı" (integer) olması mecburidir.
- **Negative Binomial:** Hedef başarı sayısı (r) pozitif tam sayı ve başarı olasılığı (p) "0'dan büyük" ve `<= 1` olmalıdır.
- **Hypergeometric:** N, K, ve n tam sayı olmalıdır. N boyutları gereği `N > 0`, `0 <= K <= N` ve `0 <= n <= N` kuralları sağlanmalıdır.
- **Multinomial:** Deneme sayısı (n) pozitif tam sayı olmalı. Virgülle ayrılmış kategori olasılıkları metinleştirilerek alınır, doğrulanır ve toplamları kesinlikle 1 olmalıdır. CSV doğası gereği sonuç array değil "1, 2, 1" şeklinde dizedir (string format).
- **Discrete Uniform:** Alt sınır (a) ve üst sınır (b) kesinlikle "tam sayı" (integer) olmalıdır. Ayrıca `a <= b` kuralına uymalıdır.
- **Skellam:** Her iki Poisson beklenen değeri (mu1 ve mu2) kesinlikle pozitif `> 0` olmalıdır.
- **Beta:** Her iki şekil parametresi (Alpha ve Beta) kesinlikle pozitif olmalıdır (`> 0`).
- **Chi-Square & T-Distribution:** Çeşitlilik parametresi sayılan Serbestlik Derecesi (df) kesinlikle pozitif olmalıdır (`> 0`).
- **F Distribution:** Parametre oranı olarak işlev gören her iki serbestlik derecesi (df1, df2) kesinlikle pozitif olmalı ve sıfır olmamalıdır (`> 0`).

## 11. Validasyon Kuralları
Bütünsel yapı iki safhadan geçmektedir:
1. **Alan Bazında:** Boş sayı (Empty), null, undefined veya NaN kontrolleri `safeParseNumber` ile yakalanıp sayısal forma dökülür; yoksa "x alanı girilmelidir" uyarısı basılır. 
2. **Global Konteyner Stabilizasyonu:** "Min ve Max" gibi birbiriyle conflict (çakışma) yaratacak alanlar ile Limitler (Satır: 1 - 10000, Sütun: 1 - 50) validatörde yakalanır.

## 12. Performans ve Üst Limit Kararları
JavaScript (TS) Single-Thread çalışır. 5.000.000 milyonluk bir loop Browser Thread kasmasına sebep olabileceğinden **Max Rows: 10000**, **Max Cols: 50** limitleri atandı. Toplam 500.000 hücre matematik motoru için milisaniyeler sürer, ancak DOM'u dondurabileceği için bu kurallar baştan alınmış olup asenkron kurgu kullanıldı.

## 13. Preview Stratejisi
10.000 satır üretildiğinde DOM'a 10 bin tr (React VDOM Nodes) vurmamak için **PreviewRows = 100** sabiti konuldu. Bu da kullanıcı teyidi için idealdir. Daha fazlası gerektiğinde kullanıcı veriyi export edebilir.

## 14. Responsive Tasarım Kararları
Masaüstü panelleri özel Container classlarıyla sarmalandı. Telefon (<=768px) boyutlarında Form Input etiketleri flex-wrap ile küçültülüp kırılma noktaları oluşturuldu. Masaüstündeki 3'lü dizilim, tablete geçince 2'li akışa, cebe geçince Stacked (alt alta yatan bloklara) inmektedir.

## 15. Etkileşimli Tablo Kararları
React Table gibi ağır UI Libs kullanmak yerine saf `hooks/useColumnResize.ts` kodlandı:
1. `table-layout: fixed;` kullanılarak sütun genişlik state'lere atandı.
2. Form Resize: Native CSS (`resize: vertical`) sayesinde div yüksekletilebilir.
3. Ekran taşıyorsa (özellikle mobilde) form bozulmaz ama tablo div katmanı `overflow-x: auto;` ile scroll edilebilir. Rakamlar (sayı formatı) sola değil **Excel stilinde Sağa yaslı (Right Align)** kılındı.

## 16. CSV Export Mimarisi (Bulletproof Model)
Sadece virgül ve `blob` indirmek işe yaramaz. Çünkü Microsoft Excel CRLF olmadan tek satırda okuma hataları yapar, virgül kullanımından dolayı Locale Türkçede ayrışmaz. 
- **Ayıraç:** Avrupa/Tr Standardı olan `;` (Noktalı Virgül) ayracı sisteme kodlandı. 
- **Escape Mimarı:** Oluşan sayılar virgül barındırabilir düşüncesiyle her veri saf dışı bırakılarak `""` (Double Quote) String yapısıyla kucaklandı (`escapeCell` mantığı).
- **Format:** Unix `\n` yerine, katı CRLF `\r\n` sistemi kullanıldı. BOM ile donatıldı.

## 17. Yeni Dağılım Nasıl Eklenir?
Yeni bir "Binom (Binomial)" dağılım eklemeyi tasarlıyorsanız yapmanız gereken mimari işlem:
1. `types/simulation.ts` içerisindeki `DistributionType` tipine `'binom'` ekleyin.
2. `lib/math/simulation.ts` içerisine `generateBinom(trials, prob)` yazıp exportlayın.
3. `engine/simulator.ts` altındaki `switch` bloğuna binom çağrısını ekleyin.
4. `DistributionParameterFields.tsx` form listesinde yeni `if(distribution === 'binom')` açıp param maplemeyi render edin. Çeviri lokaline (i18n) isim atayın. Her şey bu kadar izoledir.

## 18. XLSX Export İleride Nasıl Eklenir?
İleride Saf CSV haricinde native Excel formatı istenir ise SheetJS `(xlsx)` kütüphanesi yapıya eklenebilir. 
- `utils/exportExcel.ts` dosyası açın.
- Mevcut yapıdaki `headers` ve `data` arrayini aynen aktararak `XLSX.utils.book_new()` ile Worksheet yapısına gömüp `.xlsx` çıktısı tasarlayabilirsiniz. `exportCsv` dosyası, parametre dizilimleri buna %100 yatkındır.

## 19. i18n Entegrasyonu
Tasarımda "Title" dahil, Error mesajlarındaki (`Standart Sapma sıfırdan büyük olamaz`) bildirimlere varana dek tüm string metinler hardcodec statüsünden arındırılıp Türkçe/İngilizce lokal map'lerine bağlandı. Kod içerisindeki tek arayüz dili `t('simulation...')` pattern'ini baz alır.

## 20. Router ve Sidebar Entegrasyonu
Modülün Layout'la bağlanma süreci basittir. React Router içerisinde `/simulate` path'ine bağladığınız `DataSimulationPage.tsx` sayfası otomatik olarak global index.css `container` yapısıyla temaya yaslanacaktır. App kökündeki nav/sidebar üzerine bir link ve uygun icon yerleştirilmesi yeterlidir. Component'ler izole bir "CSS Modülü" edasıyla çalıştığından harici layout düzeninizi ezmez.

## 21. Geliştirici Notları
- Bu modül pure TS yaklaşımı sergiler; kodun anlaşılması adına `index.tsx` barındırmamasının nedeni her dosyanın yapacağı eylemin adıyla sarmalanmış olmasındandır.
- `useSimulationConfig` içinde yazılı bir global state olmaması sizin için dezavantaj değildir çünkü "Veri Tipi Dağılımı", hesaplama bitişinde uçup giden (Volatile) bir doğaya sahiptir. Kalıcılaştırılmamalıdır.

## 22. İleride Geliştirilebilecek Alanlar
1. **WebWorker Entegrasyonu:** `simulator.ts` dosyası okyanustan (UI Component) alınmış saf bir adadır. İlerisi için eğer row sayısını 1 milyona çıkarma planları var ise `simulator.ts` içeriğini Worker Thread açarak bağlamak muazzam ivme kazandıracaktır.
2. **Korelasyonlu Değişken Üretimi:** Şu anda tüm sütunlar PURE RANDOM (Tamamen birbirinden bağımısz) üretilmektedir. İleride kovaryans matriki ve Cholesky kullanarak biribiriyle ilişkili sütunlar simüle edici opsiyonlar matematiğe eklenebilir.
3. **Preset (Ayar) Kayıtları:** Çok sık kullanılan parametreler dizisi localStorage içerisine serialize edilerek kullanıcının 1-click ile form çekmesi (preset load) projesi inşa edilebilir.
