FROM python:3.11-slim

WORKDIR /app

# Gerekli sistem paketleri (git, valgrind, derleme araçları ve make)
RUN apt-get update && apt-get install -y \
    git \
    valgrind \
    build-essential \
    make \
    gcc \
    g++ \
    clang \
    libc6-dev \
    && rm -rf /var/lib/apt/lists/*

# libftTester'ı bir kez kur (her test için clone etmemek için)
RUN git clone https://github.com/Tripouille/libftTester.git /opt/libftTester \
    && sed -i 's/@git pull/# git pull disabled/' /opt/libftTester/Makefile \
    && sed -i 's/-std=c++11/-std=c++11 -Wno-c++11-narrowing/' /opt/libftTester/Makefile

# Python bağımlılıklarını yükle
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Proje dosyalarını kopyala
COPY strategies/push_swap/bin/ /usr/local/bin/
RUN chmod +x /usr/local/bin/* || true
COPY . .

# Test metadata JSON oluştur ve C ile gerçek beklenen değerleri hesapla
RUN python strategies/libft/testers/tripouille/generate_metadata.py /opt/libftTester/tests strategies/libft/testers/tripouille/test_metadata.json \
    && gcc -o /tmp/json_gen strategies/libft/testers/tripouille/json_generator.c \
    && /tmp/json_gen > strategies/libft/testers/tripouille/test_inputs.json \
    && rm /tmp/json_gen

# API sunucusunu başlat
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]