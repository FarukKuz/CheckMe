# CheckMe Tester API Dokümantasyonu

**Base URL:** `http://localhost:8000`

---

## API Endpoints Özeti

| Endpoint | Method | Açıklama |
|----------|--------|----------|
| `/test` | POST | Tam test döngüsü (Clone → Compile → Test) |
| `/test/logic` | POST | Mantık testleri çalıştır |
| `/test/custom` | POST | Özel sayılarla test |
| `/test/integration` | POST | Entegrasyon testi + Notlandırma |
| `/test/generate/{count}` | GET | Rastgele sayı üret |
| `/health` | GET | Sağlık kontrolü |

---

## 1. POST `/test`

| Alan | Değer |
|------|-------|
| **URL** | `POST /test` |
| **Açıklama** | GitHub repo'yu klonlar, derler ve testleri çalıştırır |
| **Content-Type** | `application/json` |

**Request Body:**

| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| repo_url | string | ✅ | GitHub repository URL'si |

**Örnek:**
```bash
curl -X POST http://localhost:8000/test \
  -H "Content-Type: application/json" \
  -d '{"repo_url": "https://github.com/user/push_swap.git"}'
```

---

## 2. POST `/test/logic`

| Alan | Değer |
|------|-------|
| **URL** | `POST /test/logic` |
| **Açıklama** | Derlenmiş proje üzerinde mantık testleri çalıştırır |

**Request Body:**

| Parametre | Tip | Zorunlu | Default | Açıklama |
|-----------|-----|---------|---------|----------|
| repo_path | string | ✅ | - | Proje yolu |
| test_type | string | ❌ | `full` | `quick`, `full`, `performance` |
| seed | int | ❌ | null | Tekrarlanabilirlik için seed |

**Test Tipleri:**

| Tip | İçerik | Süre |
|-----|--------|------|
| `quick` | small_3, small_5, edge_limits | 5-10s |
| `full` | 8 test (small + medium + large + edge cases) | 30-60s |
| `performance` | perf_100, perf_500 | 10-20s |

---

## 3. POST `/test/custom`

| Alan | Değer |
|------|-------|
| **URL** | `POST /test/custom` |
| **Açıklama** | Belirlenen sayılarla tek test çalıştırır |

**Request Body:**

| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| repo_path | string | ✅ | Proje yolu |
| numbers | string | ✅ | Test sayıları (boşlukla ayrılmış) |
| test_name | string | ❌ | Test adı |

---

## 4. POST `/test/integration`

| Alan | Değer |
|------|-------|
| **URL** | `POST /test/integration` |
| **Açıklama** | Derleme + Test + Notlandırma (tam pipeline) |

**Request Body:**

| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| repo_path | string | ✅ | Proje yolu |
| test_type | string | ❌ | Test tipi |
| seed | int | ❌ | Seed değeri |

---

## 5. GET `/test/generate/{count}`

| Alan | Değer |
|------|-------|
| **URL** | `GET /test/generate/{count}` |
| **Açıklama** | Rastgele test sayıları üretir |

**URL Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| count | int | Sayı adedi (3, 5, 100, 500) |

**Query Parametreleri:**

| Parametre | Tip | Seçenekler |
|-----------|-----|------------|
| edge_case | string | `negative`, `positive`, `limits`, `mixed`, `duplicates` |

---

## 6. GET `/health`

| Alan | Değer |
|------|-------|
| **URL** | `GET /health` |
| **Açıklama** | Servis durumu kontrolü |
| **Response** | `{"status": "ok", "service": "push_swap-tester"}` |

---

## Performans Kriterleri

### 100 Sayı

| Seviye | Hamle Sayısı | Puan |
|--------|--------------|------|
| Excellent | < 700 | 5 |
| Good | < 1500 | 1 |
| Fail | ≥ 1500 | 0 |

### 500 Sayı

| Seviye | Hamle Sayısı | Puan |
|--------|--------------|------|
| Excellent | < 5500 | 5 |
| Good | < 11500 | 1 |
| Fail | ≥ 11500 | 0 |

---

## Notlandırma Skalası

| Not | Başarı Oranı | Bellek | Performans |
|-----|--------------|--------|------------|
| A | %100 | ✅ Güvenli | ✅ Mükemmel |
| B | ≥%90 | ✅ Güvenli | - |
| C | ≥%90 | ⚠️ İyi | - |
| D | ≥%80 | - | - |
| F | <%80 | - | - |

---

## HTTP Status Kodları

| Kod | Açıklama |
|-----|----------|
| 200 | Başarılı |
| 400 | Geçersiz istek |
| 500 | Sunucu hatası |

---

## Test Sonuç Alanları

| Alan | Tip | Açıklama |
|------|-----|----------|
| input | string | Test girdisi |
| test_name | string | Test adı |
| number_count | int | Sayı adedi |
| moves | int | Hamle sayısı |
| status | string | `OK` / `KO` |
| leak | bool | Bellek sızıntısı yok mu |
| validation.status | string | Checker sonucu |
| performance.status | string | `Excellent` / `Good` / `Fail` |
| performance.points | int | Puan (0-5) |
