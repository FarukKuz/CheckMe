# CheckMe Proje Raporu

---

## 1. ÖZET

Bu proje, 42 Istanbul yazılım okulunda öğrencilerin geliştirdiği projelerin (push_swap başta olmak üzere) otomatik olarak test edilmesi amacıyla geliştirilmiş kapsamlı bir web tabanlı test platformudur. **CheckMe** adı verilen bu sistem, öğrencilerin GitHub depolarını klonlayarak, C kodlarını derleyip, mantık testleri uygulayarak ve bellek sızıntı kontrolü yaparak projelerin doğruluğunu ve performansını değerlendirmektedir.

Sistem, modern web teknolojileri kullanılarak mikro-servis mimarisiyle tasarlanmıştır. Frontend tarafında **Next.js 15** ve **TypeScript**, backend tarafında **Python FastAPI**, konteynerizasyon için **Docker** ve orchestration için **Docker Compose** kullanılmıştır. Proje, RESTful API üzerinden iletişim kurarak tamamen ayrık bileşenlerden oluşmaktadır.

**Temel Özellikler:**
- GitHub repository otomatik klonlama
- Makefile ve derleme kontrolü
- Çoklu test senaryoları ile mantık doğrulaması
- Valgrind ile bellek sızıntı tespiti
- Performans değerlendirmesi ve notlandırma
- Çoklu dil desteği (i18n)
- Tamamen Docker tabanlı izole çalışma ortamı

**Anahtar Kelimeler:** Otomatik Test, 42 School, Push_Swap, FastAPI, Next.js, Docker, Valgrind, CI/CD

---

## 2. GİRİŞ

### 2.1 Projenin Amacı

42 Istanbul, proje tabanlı eğitim modeli benimseyen yenilikçi bir yazılım okuludur. Öğrenciler, belirli algoritmaları ve veri yapılarını kullanarak çeşitli projeler geliştirmektedir. Bu projelerin değerlendirilmesi genellikle akran değerlendirmesi (peer evaluation) yöntemiyle yapılmaktadır. Ancak bu süreç zaman alıcı olabilmekte ve tutarsız sonuçlar doğurabilmektedir.

**CheckMe** projesi, bu değerlendirme sürecini otomatikleştirerek:
- Öğrencilerin projelerini hızlıca test edebilmelerini sağlamak
- Derleme hatalarını ve mantıksal hataları anında tespit etmek
- Bellek sızıntı problemlerini valgrind ile tespit etmek
- Performans kriterlerini objektif olarak değerlendirmek
- Öğrencilere anlık geri bildirim sunmak

amacıyla geliştirilmiştir.

### 2.2 Problem Tanımı

Mevcut sistemde karşılaşılan temel problemler:
1. **Manuel değerlendirme zorlukları**: Her projenin tek tek incelenmesi zaman kaybına neden olmaktadır.
2. **Tutarsız sonuçlar**: Farklı değerlendiricilerin farklı standartlar kullanması.
3. **Bellek kontrolü eksikliği**: Valgrind gibi araçların manuel kullanımının güçlüğü.
4. **Performans ölçüm zorluğu**: Hamle sayısı gibi metriklerin standart ölçülememesi.

### 2.3 Önerilen Çözüm

Tamamen otomatikleştirilmiş, web tabanlı, Docker izolasyonlu bir test platformu geliştirilmiştir. Bu platform:
- Repository URL'si ile otomatik proje indirme
- Makefile validasyonu ve derleme
- Rastgele ve edge-case test senaryoları
- Bellek ve performans analizi
- Detaylı raporlama ve notlandırma

özelliklerini sunmaktadır.

---

## 3. GEREKSİNİM ANALİZİ

### 3.1 Fonksiyonel Gereksinimler

| ID | Gereksinim | Öncelik | Açıklama |
|----|------------|---------|----------|
| FR-01 | Repository Klonlama | Yüksek | GitHub URL'sinden projeyi klonlama |
| FR-02 | Makefile Kontrolü | Yüksek | all, clean, fclean, re kurallarının varlığı |
| FR-03 | Derleme | Yüksek | make komutu ile başarılı derleme |
| FR-04 | Relink Kontrolü | Orta | Gereksiz yeniden derleme kontrolü |
| FR-05 | Sayı Üretimi | Yüksek | Rastgele ve edge-case sayı üretimi |
| FR-06 | Mantık Testi | Yüksek | push_swap çıktı doğrulaması |
| FR-07 | Checker Doğrulama | Yüksek | 42'nin checker_linux ile doğrulama |
| FR-08 | Bellek Kontrolü | Yüksek | Valgrind ile sızıntı kontrolü |
| FR-09 | Performans Ölçümü | Orta | Hamle sayısı analizi |
| FR-10 | Notlandırma | Orta | A-F skalasında not verme |
| FR-11 | API Endpoints | Yüksek | RESTful API sunma |
| FR-12 | Çoklu Dil | Düşük | EN/TR dil desteği |

### 3.2 Fonksiyonel Olmayan Gereksinimler

| ID | Gereksinim | Açıklama |
|----|------------|----------|
| NFR-01 | Performans | API yanıt süresi < 60 saniye (full test) |
| NFR-02 | Güvenilirlik | %99.9 uptime hedefi |
| NFR-03 | Ölçeklenebilirlik | Yatay ölçeklenebilir mikro-servis mimarisi |
| NFR-04 | Güvenlik | Sandbox ortamında izole test çalıştırma |
| NFR-05 | Taşınabilirlik | Docker ile platform bağımsız deployment |
| NFR-06 | Bakım Kolaylığı | Modüler kod yapısı, açık dokümantasyon |

### 3.3 Kullanıcı Gereksinimleri

**Hedef Kullanıcılar:**
- 42 Istanbul öğrencileri
- Proje değerlendiricileri
- Eğitmenler

**Kullanıcı Senaryoları:**
1. Öğrenci GitHub repo URL'sini girerek testlerini başlatır
2. Sistem projeyi klonlar, derler ve testleri çalıştırır
3. Sonuçlar adım adım görüntülenir
4. Final not ve detaylı rapor sunulur

### 3.4 Sistem Gereksinimleri

**Donanım:**
- Minimum 2GB RAM
- 10GB disk alanı
- İnternet bağlantısı

**Yazılım:**
- Docker Engine 20.10+
- Docker Compose 2.0+
- Git

---

## 4. SÜREÇ MODELİ

### 4.1 Seçilen Model: Agile/Scrum

Bu projede **Agile metodolojisi** ve **iteratif geliştirme** yaklaşımı benimsenmiştir.

**Tercih Sebepleri:**
- Hızlı prototipleme ve geri bildirim döngüsü
- Değişen gereksinimlere uyum sağlama
- Sürekli entegrasyon ve deployment

### 4.2 Geliştirme Fazları

```
Faz 1: Altyapı Kurulumu
├── Docker yapılandırması
├── Project scaffolding
└── Git repository kurulumu

Faz 2: Backend Geliştirme
├── FastAPI temel yapısı
├── Git Manager modülü
├── Compiler modülü
└── API endpoints

Faz 3: Test Mantığı
├── Number Generator
├── Logic Tester
├── Checker Integration
└── Memory Leak Detection

Faz 4: Frontend Geliştirme
├── Next.js kurulumu
├── UI bileşenleri
├── API entegrasyonu
└── Çoklu dil desteği

Faz 5: Entegrasyon
├── Docker Compose
├── Service orchestration
└── End-to-end testing

Faz 6: Dokümantasyon
├── API dokümantasyonu
├── README dosyaları
└── Kullanım kılavuzları
```

### 4.3 Sprint Yapısı

Her sprint 1-2 haftalık döngülerle planlanmıştır:
- Sprint Planning
- Daily Standups (solo geliştirme için self-review)
- Sprint Review
- Retrospective

---

## 5. YAZILIM TASARIMI VE MİMARİ

### 5.1 Mimari Yaklaşım

**Mikro-servis Mimarisi** benimsenmiştir:

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Docker Network                            │
│  ┌─────────────────┐              ┌─────────────────────┐   │
│  │   Web Service   │   HTTP/API   │   Tester Service    │   │
│  │   (Next.js)     │◄────────────►│   (FastAPI)         │   │
│  │   Port: 3000    │              │   Port: 8000        │   │
│  └─────────────────┘              └──────────┬──────────┘   │
│                                              │              │
│                                   ┌──────────▼──────────┐   │
│                                   │   Storage Volume    │   │
│                                   │   (Shared)          │   │
│                                   └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Bileşen Diyagramı

```
CheckMe/
├── Web/                          # Frontend Service
│   ├── src/
│   │   ├── app/                  # Next.js App Router
│   │   ├── components/           # React bileşenleri
│   │   ├── i18n/                 # Internationalization
│   │   └── messages/             # Çeviri dosyaları
│   └── Dockerfile
│
├── Tester/                       # Backend Service
│   ├── main.py                   # FastAPI uygulaması
│   ├── utils/
│   │   ├── git_manager.py        # Git işlemleri
│   │   ├── compiler.py           # Derleme kontrolü
│   │   ├── number_generator.py   # Sayı üretimi
│   │   └── config.py             # Yapılandırma
│   ├── strategies/
│   │   └── push_swap/
│   │       ├── logic.py          # Logic tester
│   │       └── integration.py    # Entegrasyon testleri
│   └── Dockerfile
│
├── Storage/                      # Paylaşılan depolama
└── docker-compose.yml            # Orchestration
```

### 5.3 Sınıf Diyagramı (Tester Service)

```
┌──────────────────────────────────────────────────────────────┐
│                           FastAPI                             │
│                         (main.py)                             │
└──────────────────────┬───────────────────────────────────────┘
                       │
         ┌─────────────┼─────────────┬─────────────────┐
         ▼             ▼             ▼                 ▼
┌─────────────┐ ┌─────────────┐ ┌───────────────┐ ┌───────────────┐
│ GitManager  │ │  Compiler   │ │NumberGenerator│ │ PushSwapLogic │
│             │ │             │ │               │ │    Tester     │
├─────────────┤ ├─────────────┤ ├───────────────┤ ├───────────────┤
│ clone_repo()│ │ check_make()│ │ generate_     │ │ execute_      │
│             │ │ compile()   │ │   random()    │ │   push_swap() │
│             │ │ check_      │ │ generate_     │ │ validate_     │
│             │ │   relink()  │ │   edge_case() │ │   with_checker│
└─────────────┘ └─────────────┘ └───────────────┘ │ check_memory_ │
                                                   │   leaks()     │
                                                   │ evaluate_     │
                                                   │   performance │
                                                   └───────────────┘
```

### 5.4 API Tasarımı

| Endpoint | Method | Açıklama | Request Body |
|----------|--------|----------|--------------|
| `/test` | POST | Tam test döngüsü | `{repo_url: string}` |
| `/test/logic` | POST | Mantık testleri | `{repo_path, test_type, seed}` |
| `/test/custom` | POST | Özel test | `{repo_path, numbers, test_name}` |
| `/test/integration` | POST | Entegrasyon testi | `{repo_path, test_type, seed}` |
| `/test/generate/{count}` | GET | Sayı üretimi | Query: `edge_case` |
| `/health` | GET | Sağlık kontrolü | - |

### 5.5 Veritabanı Tasarımı

Bu projede kalıcı veritabanı yerine **dosya tabanlı depolama** tercih edilmiştir:
- Her test için benzersiz UUID
- Test sonuçları JSON formatında
- Log dosyaları test dizininde

---

## 6. GERÇEKLEŞTİRİLEN YAZILIM

### 6.1 Teknoloji Stack'i

| Katman | Teknoloji | Versiyon |
|--------|-----------|----------|
| Frontend | Next.js | 15.x |
| Frontend Language | TypeScript | 5.x |
| Backend | FastAPI | 0.100+ |
| Backend Language | Python | 3.11 |
| Containerization | Docker | 20.10+ |
| Orchestration | Docker Compose | 2.x |
| Memory Check | Valgrind | 3.x |
| Build System | Make | GNU Make |
| Font | Geist | - |
| Styling | CSS/TailwindCSS | - |

### 6.2 Geliştirilen Modüller

#### 6.2.1 Git Manager (`git_manager.py`)
- Repository klonlama
- Benzersiz test ID üretimi
- Hata yönetimi

#### 6.2.2 Compiler (`compiler.py`)
- Makefile varlık kontrolü
- Makefile kuralları kontrolü (all, clean, fclean, re)
- Make ile derleme
- Relink kontrolü

#### 6.2.3 Number Generator (`number_generator.py`)
- Rastgele sayı üretimi (3, 5, 100, 500)
- Edge case senaryoları:
  - Negatif sayılar
  - Pozitif sayılar
  - INT_MIN/INT_MAX sınırları
  - Karışık değerler
- Seed desteği (tekrarlanabilir testler)

#### 6.2.4 Logic Tester (`push_swap/logic.py`)
- `execute_push_swap()`: Programı çalıştırma
- `validate_with_checker()`: Checker doğrulaması
- `check_memory_leaks()`: Valgrind kontrolü
- `evaluate_performance()`: Performans değerlendirmesi
- `run_single_test()`: Tek test çalıştırma
- `run_test_suite()`: Test paketi çalıştırma

#### 6.2.5 Integration Tester (`push_swap/integration.py`)
- Tam pipeline yönetimi
- Derleme + Test + Notlandırma
- Özet rapor üretimi

### 6.3 Performans Kriterleri

#### 100 Sayı için:
| Seviye | Hamle Sayısı | Puan |
|--------|--------------|------|
| Excellent | < 700 | 5 |
| Good | < 1500 | 1 |
| Fail | ≥ 1500 | 0 |

#### 500 Sayı için:
| Seviye | Hamle Sayısı | Puan |
|--------|--------------|------|
| Excellent | < 5500 | 5 |
| Good | < 11500 | 1 |
| Fail | ≥ 11500 | 0 |

### 6.4 Notlandırma Sistemi

| Not | Kriter |
|-----|--------|
| A | %100 başarı + Bellek güvenli + Mükemmel performans |
| B | ≥%90 başarı + Bellek güvenli |
| C | ≥%90 başarı + İyi bellek güvenliği |
| D | ≥%80 başarı |
| F | <%80 başarı veya derleme hatası |

---

## 7. TEST SÜREÇLERİ

### 7.1 Test Stratejisi

Projede **çok katmanlı test stratejisi** benimsenmiştir:

1. **Birim Testleri (Unit Tests)**
   - Her modül için izole testler
   - Number generator doğrulama
   - Edge case senaryoları

2. **Entegrasyon Testleri**
   - Modüller arası iletişim
   - API endpoint testleri
   - Docker servis entegrasyonu

3. **Sistem Testleri**
   - End-to-end test senaryoları
   - Gerçek repository ile testler

4. **Performans Testleri**
   - Hamle sayısı ölçümü
   - Yanıt süresi analizi

### 7.2 Test Senaryoları

#### Quick Test (Hızlı)
```
- small_3: 3 rastgele sayı
- small_5: 5 rastgele sayı
- edge_limits: INT_MIN/MAX sınırları
Süre: ~5-10 saniye
```

#### Full Test (Tam)
```
- small_3: 3 rastgele sayı
- small_5: 5 rastgele sayı
- medium_100: 100 rastgele sayı
- large_500: 500 rastgele sayı
- edge_negative: Negatif sayılar
- edge_positive: Pozitif sayılar
- edge_limits: INT sınırları
- edge_mixed: Karışık değerler
Süre: ~30-60 saniye
```

#### Performance Test (Performans)
```
- perf_100: 100 rastgele sayı
- perf_500: 500 rastgele sayı
Süre: ~10-20 saniye
```

### 7.3 Valgrind Bellek Testi

Her test çalıştırmasında:
```bash
valgrind --leak-check=full ./push_swap <numbers>
```

Başarı kriteri: "All heap blocks were freed -- no leaks are possible"

### 7.4 Checker Doğrulaması

42'nin resmi checker'ı ile doğrulama:
```bash
./push_swap <numbers> | ./checker_linux <numbers>
```

Beklenen çıktı: "OK"

### 7.5 Test Sonuç Formatı

```json
{
  "input": "3 2 1 4 5",
  "test_name": "small_5",
  "number_count": 5,
  "moves": 5,
  "status": "OK",
  "validation": {
    "validated": true,
    "status": "OK"
  },
  "memory_details": {
    "checked": true,
    "has_leaks": false
  },
  "performance": {
    "status": "Excellent",
    "points": 5
  }
}
```

---

## 8. YAZILIM KALİTESİ VE GÜVENLİĞİ

### 8.1 Kod Kalitesi

#### Kod Standartları:
- **Python**: PEP 8 stil rehberi
- **TypeScript**: ESLint kuralları
- **Type Hints**: Tüm fonksiyonlarda tip belirtimi
- **Docstrings**: Kapsamlı fonksiyon açıklamaları

#### Kod Organizasyonu:
- Modüler yapı
- Tek sorumluluk prensibi
- DRY (Don't Repeat Yourself)
- Açık ve anlaşılır isimlendirme

### 8.2 Güvenlik Önlemleri

#### Sandbox İzolasyonu:
- Docker container'lar ile izole çalışma ortamı
- Host sisteme sınırlı erişim
- Volume binding ile kontrollü dosya erişimi

#### Girdi Doğrulama:
- URL format kontrolü
- Sayı formatı validasyonu
- Timeout mekanizması (10 saniye)

#### Hata Yönetimi:
- Try-catch blokları
- Graceful error handling
- Detaylı hata loglaması

### 8.3 CORS Yapılandırması

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Not: Production ortamında `allow_origins` kısıtlanmalıdır.

### 8.4 Logging ve İzleme

- Request/Response logging
- Per-test log dosyaları
- Execution time tracking
- Error tracking

### 8.5 Kalite Metrikleri

| Metrik | Değer |
|--------|-------|
| Toplam Python Dosyaları | ~9 |
| Toplam Satır Kod | ~2000+ |
| API Endpoints | 6 |
| Test Tipleri | 3 |
| Edge Case Senaryoları | 6+ |
| Dokümantasyon Dosyaları | 5 |

---

## 9. SONUÇ VE TARTIŞMA

### 9.1 Proje Başarıları

CheckMe projesi, belirlenen tüm gereksinimleri başarıyla karşılamıştır:

✅ **Otomatik Test Sistemi**: GitHub repository'den projeleri klonlayarak otomatik test yapabilmektedir.

✅ **Kapsamlı Doğrulama**: Derleme, mantık, bellek ve performans kontrollerini entegre bir şekilde gerçekleştirmektedir.

✅ **Modern Mimari**: Mikro-servis mimarisi ile ölçeklenebilir ve bakımı kolay bir yapı oluşturulmuştur.

✅ **Docker Entegrasyonu**: Platform bağımsız, izole test ortamı sağlanmıştır.

✅ **Kullanıcı Dostu**: Web arayüzü ve REST API ile kolay erişim imkanı sunulmaktadır.

### 9.2 Karşılaşılan Zorluklar

1. **Valgrind Entegrasyonu**: Docker ortamında valgrind'in düzgün çalışması için özel yapılandırmalar gerekmiştir.

2. **Checker Uyumluluğu**: Farklı işletim sistemleri için checker binary'lerinin yönetimi karmaşıklık yaratmıştır.

3. **Timeout Yönetimi**: Sonsuz döngüye giren programların yönetimi için özel mekanizmalar geliştirilmiştir.

### 9.3 Gelecek Çalışmalar

1. **Veritabanı Entegrasyonu**: Test sonuçlarının kalıcı depolanması için PostgreSQL entegrasyonu

2. **Kullanıcı Kimlik Doğrulama**: 42 OAuth ile giriş sistemi

3. **Ek Proje Desteği**: get_next_line, ft_printf gibi diğer 42 projeleri için test modülleri

4. **Gerçek Zamanlı Bildirimler**: WebSocket ile canlı test ilerleme takibi

5. **Karşılaştırmalı Analiz**: Farklı algoritmaların performans karşılaştırması

6. **CI/CD Entegrasyonu**: GitHub Actions ile otomatik test tetikleme

### 9.4 Değerlendirme

Proje, 42 School öğrencileri için değerli bir araç olma potansiyeline sahiptir. Otomatikleştirilmiş test süreci, öğrenme deneyimini iyileştirirken değerlendirme tutarlılığını da artırmaktadır. Modern teknolojiler ve en iyi yazılım geliştirme pratikleri kullanılarak oluşturulan bu platform, genişletilebilir ve sürdürülebilir bir yapıya sahiptir.

---

## 10. KAYNAKÇA

### 10.1 Kullanılan Teknolojiler ve Resmi Dokümantasyonlar

1. **Next.js Documentation** - https://nextjs.org/docs
   - React tabanlı full-stack web framework

2. **FastAPI Documentation** - https://fastapi.tiangolo.com/
   - Modern, yüksek performanslı Python web framework

3. **Docker Documentation** - https://docs.docker.com/
   - Konteynerizasyon platformu

4. **Docker Compose Documentation** - https://docs.docker.com/compose/
   - Multi-container Docker uygulamaları

5. **Valgrind User Manual** - https://valgrind.org/docs/manual/manual.html
   - Bellek hata ayıklama ve profilleme aracı

6. **Python Documentation** - https://docs.python.org/3/
   - Python programlama dili

7. **TypeScript Handbook** - https://www.typescriptlang.org/docs/
   - JavaScript'in tip güvenli süper seti

### 10.2 42 School Kaynakları

8. **42 Istanbul** - https://42istanbul.org/
   - Proje tabanlı yazılım okulu

9. **Push_Swap Subject** - 42 School Intranet
   - Proje tanım ve gereksinimleri

### 10.3 Yazılım Mühendisliği Kaynakları

10. **Agile Manifesto** - https://agilemanifesto.org/
    - Çevik yazılım geliştirme prensipleri

11. **REST API Design Best Practices** - https://restfulapi.net/
    - RESTful API tasarım rehberi

12. **The Twelve-Factor App** - https://12factor.net/
    - Modern SaaS uygulama metodolojisi

### 10.4 Kullanılan Kütüphaneler

13. **Pydantic** - https://docs.pydantic.dev/
    - Python veri doğrulama kütüphanesi

14. **Uvicorn** - https://www.uvicorn.org/
    - ASGI web server

15. **next-intl** - https://next-intl-docs.vercel.app/
    - Next.js uluslararasılaştırma kütüphanesi

---

*Bu rapor, CheckMe projesinin teknik dokümantasyonu olarak hazırlanmıştır.*

*Tarih: Aralık 2024*
