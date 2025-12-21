# Faz 8: Push_Swap Logic Tester - Teknik Detaylar

## 📋 Gerekli Özelliklerin Uygulanması

### 1️⃣ Sayı Üreteci (Random Generator)

**Dosya:** `utils/number_generator.py`

#### Fonksiyon İmzaları:
```python
def generate_random_numbers(count: int) -> str
def generate_edge_case_numbers(scenario: str) -> str
```

#### Desteklenen Senaryolar:
| Senaryo | Açıklama | Örnek |
|---------|----------|-------|
| random | Rastgele benzersiz sayılar | "42 -17 89 -23 56" |
| negative | Tüm negatif sayılar | "-42 -17 -89 -23 -56" |
| positive | Tüm pozitif sayılar | "42 17 89 23 56" |
| limits | INT_MIN/MAX sınırları | "-2147483648 -2147483647 0 2147483646 2147483647" |
| mixed | Karışık (neg+pos+zero) | "-42 0 17 -89 23" |
| duplicates | Hata testi (çoğaltma) | "5 10 5 15 20" |

#### Teknik Detaylar:
- Benzersizlik: `random.sample()` kullanarak garantilendi
- Range: INT_MIN (-2147483648) ile INT_MAX (2147483647) arasında
- Seed: Tekrarlanabilir testler için opsiyonel seed desteği
- Output: Space-separated string format

---

### 2️⃣ Yürütme ve Hamle Analizi

**Dosya:** `utils/logic_tester.py` - `execute_push_swap()`

#### İşlem Akışı:
```
input: "3 2 1"
  ↓
subprocess.run(["/repo/push_swap", "3", "2", "1"])
  ↓
stdout capture: "sa\nrra\npb\n"
  ↓
move count: 3
  ↓
validation: all moves are valid (sa, sb, ss, pa, pb, ra, rb, rr, rra, rrb, rrr)
```

#### Hamle Sayma Algoritması:
```python
def _count_moves(self, output: str) -> int:
    lines = [line.strip() for line in output.strip().split('\n') if line.strip()]
    valid_moves = ['sa', 'sb', 'ss', 'pa', 'pb', 'ra', 'rb', 'rr', 'rra', 'rrb', 'rrr']
    
    count = 0
    for line in lines:
        if line in valid_moves:
            count += 1
    return count
```

#### Return Format:
```json
{
  "success": true,
  "returncode": 0,
  "output": "sa\nrra\npb\n",
  "stderr": "",
  "moves": 3,
  "error": false
}
```

---

### 3️⃣ Doğrulama (Checker)

**Dosya:** `utils/logic_tester.py` - `validate_with_checker()`

#### Checker Bulma Algoritması:
```python
common_paths = [
    os.path.join(self.repo_path, "checker_linux"),
    os.path.join(self.repo_path, "checker_darwin"),
    os.path.join(self.repo_path, "checker_OS"),
    # ... diğer konumlar
]
```

#### Pipe Mekanizması:
```bash
# Komut:
./push_swap 3 2 1 | ./checker 3 2 1

# Python Implementasyonu:
push_swap_proc = subprocess.Popen([push_swap_path] + numbers.split(), 
                                   stdout=subprocess.PIPE)
checker_proc = subprocess.Popen([checker_path] + numbers.split(),
                                 stdin=push_swap_proc.stdout)
push_swap_proc.stdout.close()
stdout, stderr = checker_proc.communicate(timeout=10)
```

#### Çıktı Değerlendirmesi:
- "OK" → Başarı ✅
- "KO" → Başarısız ❌
- Not found → SKIP (yine de test devam eder)

---

### 4️⃣ Bellek Sızıntı Kontrolü

**Dosya:** `utils/logic_tester.py` - `check_memory_leaks()`

#### Komut:
```bash
valgrind --leak-check=full --show-leak-kinds=all ./push_swap <numbers>
```

#### Başarı Kriteri:
```
String Search: "All heap blocks were freed -- no leaks are possible"
```

#### Dockerfile'daki Kurulum:
```dockerfile
RUN apt-get install -y \
    valgrind \
    build-essential \
    make
```

#### Return Format:
```json
{
  "checked": true,
  "has_leaks": false,
  "message": "No leaks detected",
  "details": "==1234== HEAP SUMMARY:\n..."
}
```

---

### 5️⃣ Performans Değerlendirmesi

**Dosya:** `utils/logic_tester.py` - `evaluate_performance()`

#### Kriteri Tablosu:

| Sayı Sayısı | Excellent | Good | Fail |
|-------------|-----------|------|------|
| **100** | < 700 hamle (5p) | < 1500 hamle (1p) | ≥ 1500 hamle (0p) |
| **500** | < 5500 hamle (5p) | < 11500 hamle (1p) | ≥ 11500 hamle (0p) |

#### Algoritma:
```python
def evaluate_performance(self, moves: int, number_count: int) -> Dict:
    if number_count == 100:
        if moves < 700:
            return {"status": "Excellent", "points": 5}
        elif moves < 1500:
            return {"status": "Good", "points": 1}
        else:
            return {"status": "Fail", "points": 0}
    # ... 500 için benzer
```

---

### 6️⃣ Hata Yönetimi

**Dosya:** `utils/logic_tester.py` - `_check_error()` ve çağrılar

#### Kontrol Edilen Hata Durumları:

| Hata Tipi | Kontrol | Sorumluluk |
|-----------|---------|-----------|
| Geçersiz argüman | "Error" çıktısı | push_swap |
| Tekrarlayan sayılar | "Error" çıktısı | push_swap |
| Sınır dışı sayılar | "Error" çıktısı | push_swap |
| Executable not found | returncode != 0 | Tester |
| Timeout | 10 saniye sınırı | Tester |
| Checker error | stdout != "OK" | push_swap çıktısı |
| Memory leak | Valgrind output | push_swap |

#### Timeout Mekanizması:
```python
result = subprocess.run(cmd, cwd=cwd, capture_output=True, 
                       text=True, timeout=10)
```

---

### 7️⃣ Test Çıktı Formatı

**Dosya:** `utils/logic_tester.py` - `run_single_test()`

#### Tam JSON Yapısı:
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
    "message": "OK",
    "result": "OK"
  },
  "memory_details": {
    "checked": true,
    "has_leaks": false,
    "message": "No leaks detected",
    "details": "... full valgrind output ..."
  },
  "performance": {
    "status": "Excellent",
    "points": 5,
    "threshold": 700
  }
}
```

#### Alan Açıklamaları:
- **input**: Giriş sayıları (string)
- **test_name**: Test tanımlayıcısı
- **number_count**: Giriş sayısı (int)
- **expected**: Beklenen sonuç ("OK")
- **output**: push_swap çıktısı
- **stderr**: Hata çıktısı
- **moves**: Toplam hamle sayısı
- **error**: Hata mu? (boolean)
- **status**: Son sonuç ("OK" veya "KO")
- **leak**: Bellek güvenli mi? (true=güvenli, false=sızıntı)
- **validation**: Checker sonucu
- **memory_details**: Valgrind detayları
- **performance**: Performans skoru

---

## 🔌 FastAPI Endpoints Özet

### POST /test
```
Klonla → Derle → 6 adımlı kontrol
Response: test_id + compilation steps
Süresi: ~30-60 saniye
```

### POST /test/logic
```
Mantık testleri çalıştır (quick/full/performance)
Response: Tüm test sonuçları + özet
Süresi: 5-60 saniye (test türüne göre)
```

### POST /test/integration
```
Klonla + Derle + Mantık testleri + Not ver
Response: Compilation + Logic + Grade + Summary
Süresi: 35-120 saniye
```

### POST /test/custom
```
Özel sayılarla test çalıştır
Response: Tek test sonucu
Süresi: 5-20 saniye
```

### GET /test/generate/{count}
```
Test sayıları üret
Response: Generated numbers + count
Süresi: <1 saniye
```

---

## 📊 İstatistik & Özet

### Test Sayıları:
- **Quick:** 3 test
- **Full:** 8 test
- **Performance:** 2 test
- **Custom:** 1 test (opsiyonel)

### Kenar Durumları Kaplama:
- ✅ Negatif sayılar
- ✅ Pozitif sayılar
- ✅ INT_MIN (-2147483648)
- ✅ INT_MAX (2147483647)
- ✅ Karışık değerler
- ✅ Sıfır
- ✅ Hata durumları

### Performans Testleri:
- **100 sayı:** Push_swap verimini ölçer
- **500 sayı:** Ölçeklenebilirliği ölçer

---

## 🐳 Docker Integration

### Dockerfile Güncellemeleri:
```dockerfile
# Valgrind kurulumu
RUN apt-get install -y valgrind

# Build tools
RUN apt-get install -y make gcc libc6-dev

# Startup command
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Docker-Compose:
```yaml
tester:
  build: ./Tester
  ports:
    - "8000:8000"
  volumes:
    - ./Storage:/app/storage
  environment:
    - PYTHONUNBUFFERED=1
    - TESTER_STORAGE=/app/storage
```

---

## 🎯 Başarı Kriterleri Checklist

### Teknik Gereksinimler:
- ✅ Sayı üreteci (3, 5, 100, 500 + edge cases)
- ✅ subprocess ile yürütme
- ✅ Hamle sayma (sa, sb, ss, pa, pb, ra, rb, rr, rra, rrb, rrr)
- ✅ Checker doğrulaması (pipe ile)
- ✅ Valgrind bellek kontrolü
- ✅ Performans kriterleri (700/1500 ve 5500/11500)
- ✅ Hata yönetimi (geçersiz argüman, tekrarlama, sınır)
- ✅ Çıktı formatı (dict/JSON)

### API Endpoints:
- ✅ /test (Clone + Compile)
- ✅ /test/logic (Logic tests)
- ✅ /test/integration (Full pipeline)
- ✅ /test/custom (Custom test)
- ✅ /test/generate/{count} (Generate numbers)
- ✅ /health (Health check)

### Belgeler:
- ✅ API_DOCUMENTATION.md
- ✅ README.md
- ✅ QUICKSTART.md
- ✅ config.py
- ✅ test_examples.py

---

## 🔗 Dosya Haritası

```
├── Tester/
│   ├── main.py ........................ FastAPI endpoints
│   ├── test_runner.py ................. CLI test aracı
│   ├── requirements.txt ............... Python dependencies
│   ├── Dockerfile ..................... Docker config
│   ├── README.md ...................... Full documentation
│   ├── QUICKSTART.md .................. Quick start guide
│   ├── API_DOCUMENTATION.md ........... API reference
│   └── utils/
│       ├── config.py .................. Configuration
│       ├── number_generator.py ........ Random number generation
│       ├── logic_tester.py ............ Core testing logic
│       ├── integration_tester.py ...... Full pipeline tester
│       ├── test_examples.py ........... Examples & docs
│       ├── compiler.py ................ Compilation checks
│       └── git_manager.py ............. Repository management
├── docker-compose.yml ................. Docker compose config
└── IMPLEMENTATION_SUMMARY.md .......... This implementation summary
```

---

## 💾 Bağımlılıklar

### System:
- Python 3.11+
- Docker & Docker Compose
- Git
- Valgrind
- GCC, Make

### Python Packages:
- fastapi==0.109.0
- uvicorn==0.27.0
- GitPython==3.1.43
- pydantic==2.5.0

---

## 🚀 Dağıtım

```bash
# 1. Docker ile başlat
docker-compose up -d tester

# 2. Sağlık kontrol
curl http://localhost:8000/health

# 3. Test çalıştır
curl -X POST http://localhost:8000/test/integration \
  -H "Content-Type: application/json" \
  -d '{"repo_path": "/app/storage/test_xyz", "test_type": "full"}'
```

---

**Tüm Gereksinimler Uygulandı ✅**

Belgenin son güncelleme tarihi: 21 Aralık 2024
