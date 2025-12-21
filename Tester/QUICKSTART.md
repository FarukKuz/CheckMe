# Quick Start Guide - Push_Swap Logic Tester

## 5 Dakika Başlama Kılavuzu

### Adım 1: Hizmet Başlat
```bash
cd /path/to/yaz_projesi
docker-compose up -d tester
```

### Adım 2: Sağlık Kontrolü
```bash
curl http://localhost:8000/health
# Yanıt: {"status":"ok","service":"push_swap-tester"}
```

### Adım 3: Depo Klonla ve Derle
```bash
curl -X POST http://localhost:8000/test \
  -H "Content-Type: application/json" \
  -d '{"repo_url": "https://github.com/user/push_swap.git"}'

# Yanıt örnekleme: {"test_id": "abc12345", ...}
# test_id'yi aşağıdaki adımlar için kaydet
```

### Adım 4: Test Çalıştır
```bash
# Hızlı test (3 durum, ~5 saniye)
curl -X POST http://localhost:8000/test/logic \
  -H "Content-Type: application/json" \
  -d '{
    "repo_path": "/app/storage/test_abc12345",
    "test_type": "quick"
  }'

# Yanıt: Tüm test sonuçları ile özetler
```

### Adım 5: Tam Pipeline (Opsiyonel)
```bash
# Derleme + mantık testleri + not verme
curl -X POST http://localhost:8000/test/integration \
  -H "Content-Type: application/json" \
  -d '{
    "repo_path": "/app/storage/test_abc12345",
    "test_type": "full"
  }'

# Yanıt: {"grade": {"grade": "A"}, ...}
```

## Örnek Workflow

```bash
# 1. Hizmet başla (bir kez)
docker-compose up -d tester

# 2. Depo test et
curl -X POST http://localhost:8000/test \
  -H "Content-Type: application/json" \
  -d '{"repo_url": "https://github.com/user/push_swap.git"}' \
  -o test_response.json

# test_response.json'dan test_id çıkar (örneğin "abc12345")

# 3. Mantık testleri çalıştır
curl -X POST http://localhost:8000/test/integration \
  -H "Content-Type: application/json" \
  -d '{
    "repo_path": "/app/storage/test_abc12345",
    "test_type": "full"
  }' \
  -o final_results.json

# 4. Sonuçları incele
cat final_results.json | python -m json.tool
```

## CLI Kullanımı (Docker içerisinde)

```bash
# Konteynere bağlan
docker exec -it checkme-tester bash

# Sayı üreticiyi test et
python test_runner.py --test-generator

# Depoyu test et
python test_runner.py --repo /app/storage/test_abc12345 --type full

# Sonuçları dosyaya kaydet
python test_runner.py --repo /app/storage/test_abc12345 \
  --type full \
  --output results.json

# Verbose çıktı ile
python test_runner.py --repo /app/storage/test_abc12345 --verbose
```

## Test Türleri

| Tür | Süresi | Test Sayısı | Kullanım |
|-----|--------|-------------|----------|
| quick | 5-10s | 3 | CI/CD, hızlı doğrulama |
| full | 30-60s | 8 | Kapsamlı doğrulama |
| performance | 10-20s | 2 | Performans analizi |

## Yanıt Örnekleri

### Başarılı Test
```json
{
  "test_type": "quick",
  "summary": {
    "total_tests": 3,
    "passed_tests": 3,
    "failed_tests": 0,
    "memory_safe": 3,
    "pass_rate": 100.0
  },
  "results": [
    {
      "input": "3 2 1",
      "test_name": "small_3",
      "moves": 2,
      "status": "OK",
      "leak": true,
      "validation": {"status": "OK"},
      "performance": null
    }
  ]
}
```

### Not Alma Örneği
```json
{
  "grade": {
    "grade": "A",
    "pass_rate": 100.0,
    "memory_safe_rate": 100.0,
    "performance_score": "10/10",
    "reason": "Excellent! 100.0% tests passed, 8/8 memory safe"
  }
}
```

## Notlar

- **Bellek Sızıntısı:** `leak: true` = bellek güvenli ✅, `leak: false` = sızıntı var ❌
- **Doğrulama:** `validation.status: "OK"` = checker geçti ✅
- **Performans:** 100 sayı < 700 hamle = Excellent (5 puan)
- **Timeout:** Her test 10 saniye içinde bitmeli

## Sorun Giderme

```bash
# Logları kontrol et
docker-compose logs tester

# Konteyneri yeniden başlat
docker-compose restart tester

# Depolama klasörünü kontrol et
ls -la /path/to/Storage/

# Manuel test
docker exec -it checkme-tester bash
python -c "from utils.number_generator import NumberGenerator; gen = NumberGenerator(); print(gen.generate_random_numbers(5))"
```

## Detaylı Belgeler

- Full API docs: `API_DOCUMENTATION.md`
- Kurulum: `README.md`
- Configuration: `utils/config.py`

## Support

Sorular veya sorunlar için:
1. Logları kontrol et
2. API_DOCUMENTATION.md'i oku
3. Test örneklerini incele: `utils/test_examples.py`

---

**Başarılı testler! 🚀**
