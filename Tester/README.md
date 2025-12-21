# Push_Swap Logic Tester - Fase 8

Kapsamlı push_swap projesi test çatısı. Klonlama, derleme, yürütme, doğrulama, bellek kontrolü ve performans analizi yapan FastAPI tabanlı bir test sistemi.

## 🎯 Özellikler

### 1. **Sayı Üreteci (Number Generator)**
- ✅ Rastgele benzersiz tam sayı üretme (3, 5, 100, 500)
- ✅ Kenar durum testleri:
  - Negatif sayılar
  - Pozitif sayılar
  - INT_MIN/INT_MAX sınırları
  - Karışık (negatif + pozitif + sıfır)
  - Hataları doğrulamak için çoğaltma

### 2. **Logic Tester (Mantık Test)**
- ✅ subprocess ile `./push_swap <numbers>` komutu çalıştırma
- ✅ Hamle sayısını otomatik olarak sayma
- ✅ 42 School'un checker aracı ile doğrulama
- ✅ Valgrind ile bellek sızıntı kontrolü
- ✅ Performans kriteri değerlendirmesi

### 3. **Performans Değerlendirmesi**

#### 100 Sayı İçin:
- **Excellent (5 puan):** < 700 hamle
- **Good (1 puan):** < 1500 hamle
- **Fail (0 puan):** ≥ 1500 hamle

#### 500 Sayı İçin:
- **Excellent (5 puan):** < 5500 hamle
- **Good (1 puan):** < 11500 hamle
- **Fail (0 puan):** ≥ 11500 hamle

### 4. **Hata Yönetimi**
- ✅ Geçersiz argümanlar (harfler, tekrarlar, sınır aşımı)
- ✅ Derleme hataları
- ✅ Bellek sızıntıları
- ✅ Timeout koruması

### 5. **Test Türleri**

#### Quick (Hızlı)
- 3 test durumu (~5-10 saniye)
- CI/CD pipelines için ideal
- 3, 5 ve kenar durumları

#### Full (Tam)
- 8 test durumu (~30-60 saniye)
- Kapsamlı doğrulama
- Tüm kenar durumları dahil

#### Performance (Performans)
- 2 test durumu (~10-20 saniye)
- Algoritma verimliliği
- 100 ve 500 sayı testleri

## 🏗️ Proje Yapısı

```
Tester/
├── main.py                      # FastAPI uygulaması
├── test_runner.py               # Komut satırı test aracı
├── requirements.txt             # Python bağımlılıkları
├── Dockerfile                   # Docker yapılandırması
├── API_DOCUMENTATION.md         # API belgeleri
├── README.md                    # Bu dosya
└── utils/
    ├── __init__.py
    ├── config.py                # Yapılandırma sabitleri
    ├── number_generator.py      # Rastgele sayı üretimi
    ├── logic_tester.py          # Temel test mantığı
    ├── integration_tester.py    # Tam pipeline test
    ├── compiler.py              # Derleme kontrolleri
    ├── git_manager.py           # Depo yönetimi
    └── test_examples.py         # Belgeler ve örnekler
```

## 🚀 Başlangıç

### Gereksinimler

- Python 3.11+
- FastAPI 0.109.0+
- Docker & Docker Compose
- Git
- Valgrind (bellek testi için)
- GCC, Make (derleme için)

### Kurulum

```bash
# Python bağımlılıklarını yükle
pip install -r Tester/requirements.txt

# Docker ile başlat
docker-compose up -d tester

# Veya doğrudan çalıştır
cd Tester
uvicorn main:app --reload
```

### Sağlık Kontrolü

```bash
curl http://localhost:8000/health
# Yanıt: {"status": "ok", "service": "push_swap-tester"}
```

## 📡 API Endpoints

### 1. Klonla ve Derle
```bash
POST /test
Content-Type: application/json

{
  "repo_url": "https://github.com/user/push_swap.git"
}
```

### 2. Mantık Testleri
```bash
POST /test/logic
Content-Type: application/json

{
  "repo_path": "/app/storage/test_abc12345",
  "test_type": "full",        # quick, full, performance
  "seed": null                # Opsiyonal
}
```

### 3. Entegrasyon Testi (Tam Pipeline)
```bash
POST /test/integration
Content-Type: application/json

{
  "repo_path": "/app/storage/test_abc12345",
  "test_type": "full",
  "seed": null
}

# Yanıt:
{
  "compilation": {...},
  "logic_tests": {...},
  "grade": {
    "grade": "A",
    "pass_rate": 100.0,
    "memory_safe_rate": 100.0,
    "performance_score": "10/10",
    "reason": "Excellent! 100.0% tests passed, 8/8 memory safe"
  },
  "summary": {...}
}
```

### 4. Özel Test
```bash
POST /test/custom
Content-Type: application/json

{
  "repo_path": "/app/storage/test_abc12345",
  "numbers": "3 2 1 4 5",
  "test_name": "my_test"
}
```

### 5. Test Sayıları Üret
```bash
GET /test/generate/100?edge_case=negative
# Yanıt: {"test_type": "edge_negative", "numbers": "...", "count": 5}
```

Detaylı API belgeleri için [API_DOCUMENTATION.md](API_DOCUMENTATION.md) dosyasına bakın.

## 🧪 Test Sonucu Yapısı

Her test aşağıdaki bilgileri içerir:

```json
{
  "input": "3 2 1 4 5",
  "test_name": "small_5",
  "number_count": 5,
  "expected": "OK",
  "output": "sa\nrra\npb\nrb\npa\n",
  "stderr": "",
  "moves": 5,
  "error": false,
  "status": "OK",
  "leak": true,
  "validation": {
    "validated": true,
    "status": "OK",
    "message": "OK"
  },
  "memory_details": {
    "checked": true,
    "has_leaks": false,
    "message": "No leaks detected"
  },
  "performance": {
    "status": "Excellent",
    "points": 5,
    "threshold": 700
  }
}
```

### Alan Açıklamaları:
- **input**: Giriş sayıları
- **test_name**: Test adı
- **number_count**: Sayı sayısı
- **expected**: Beklenen sonuç
- **output**: push_swap çıktısı (hamle listesi)
- **moves**: Toplam hamle sayısı
- **status**: "OK" veya "KO"
- **leak**: `true` = bellek güvenli, `false` = sızıntı tespit edildi
- **validation**: Checker doğrulama sonucu
- **performance**: Performans skoru (100 veya 500 sayılar için)

## 🎓 Notlandırma

### Not Skalası

- **A**: 100% başarı, bellek güvenli, mükemmel performans
- **B**: ≥90% başarı, bellek güvenli
- **C**: ≥90% başarı iyi bellek güvenliği ile
- **D**: ≥80% başarı
- **F**: <80% başarı veya derleme hatası

### Puanlama

Performans testlerinden puan kazanılır:
- **100 sayı:** 0-5 puan
- **500 sayı:** 0-5 puan
- **Maksimum:** 10 puan

## 📊 Örnek Çıktı

```
================================================================================
  Testing Repository: /app/storage/test_abc12345
================================================================================

Compilation: OK

Logic Tests (full):
  Total: 8
  Passed: 8
  Failed: 0
  Memory Safe: 8
  Pass Rate: 100.0%

📊 Grade: A
   Reason: Excellent! 100.0% tests passed, 8/8 memory safe

Detailed Results:
Test: small_3
  Status: OK
  Moves: 2
  Memory Safe: Yes
  Validation: OK
  Performance: N/A

Test: small_5
  Status: OK
  Moves: 5
  Memory Safe: Yes
  Validation: OK
  Performance: N/A

Test: medium_100
  Status: OK
  Moves: 623
  Memory Safe: Yes
  Validation: OK
  Performance: Excellent (5 points)

Test: large_500
  Status: OK
  Moves: 4823
  Memory Safe: Yes
  Validation: OK
  Performance: Excellent (5 points)

...
```

## 🛠️ Test Runner Kullanımı

Komut satırı aracı olarak da kullanılabilir:

```bash
# Sayı üreticiyi test et
python test_runner.py --test-generator

# Depoyu test et (hızlı)
python test_runner.py --repo /path/to/push_swap --type quick

# Depoyu test et (tam) ve sonuçları dosyaya kaydet
python test_runner.py --repo /path/to/push_swap --type full --output results.json

# Belirli seed ile test et (tekrarlanabilir)
python test_runner.py --repo /path/to/push_swap --seed 42
```

## 🔍 Validator Kontrolleri

### Derleme Kontrolleri
- ✅ Makefile varlığı
- ✅ Gerekli kurallar (all, clean, fclean, re)
- ✅ Gerekli bayraklar (-Wall, -Wextra, -Werror)
- ✅ Başarılı derleme
- ✅ Relink kontrolü

### Mantık Kontrolleri
- ✅ push_swap çalıştırılabilir varlığı
- ✅ Geçerli hamle çıktısı
- ✅ Checker doğrulaması (OK/KO)
- ✅ Bellek sızıntısı yok
- ✅ Zaman aşımı koruması

### Hata Kontrolleri
- ✅ Harf içeren girdi → "Error"
- ✅ Çoğaltılan sayılar → "Error"
- ✅ Sınır dışı sayılar → "Error"
- ✅ Doğru boş girdi işleme

## 📦 Docker Dağıtımı

```bash
# Konteyner başlat
docker-compose up -d

# Logları görüntüle
docker-compose logs -f tester

# Tester durum kontrol et
curl http://localhost:8000/health

# Konteyneri durdur
docker-compose down
```

## 🔧 Yapılandırma

Temel yapılandırma `utils/config.py` dosyasında:

```python
# Performans eşikleri
PERFORMANCE_THRESHOLDS = {
    100: {"excellent": 700, "good": 1500},
    500: {"excellent": 5500, "good": 11500}
}

# Test türleri
TEST_CONFIG = {
    "quick": {...},
    "full": {...},
    "performance": {...}
}

# Valgrind ayarları
VALGRIND_SETTINGS = {
    "enabled": True,
    "leak_check": "full",
    ...
}
```

## 🐛 Sorun Giderme

### Checker Bulunamıyor
```
Logger: Checker executable not found
Çözüm: Deponya checker_linux/checker_OS dosyasını ekleyin
```

### Bellek Sızıntısı Algılanırsa
```
Valgrind çıktısı bellek sorunu gösterir
Çözüm: push_swap kodunda bellek sızıntıları için kontrol edin
```

### Derleme Başarısız
```
Makefile hataları veya bayrak eksikliği
Çözüm: Makefile'ı ve compilation flags'i kontrol edin
```

## 📚 Kaynaklar

- [API Belgeleri](API_DOCUMENTATION.md)
- [Test Örnekleri](utils/test_examples.py)
- [FastAPI Belgeleri](https://fastapi.tiangolo.com/)
- [42 School Push_Swap Projesi](https://github.com/fdf2-42)

## 📄 Lisans

Bu test çatısı CheckMe projesinin parçasıdır.

---

**Oluşturma Tarihi:** Aralık 2024  
**Son Güncelleme:** Aralık 21, 2024
