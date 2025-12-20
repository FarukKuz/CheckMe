FROM python:3.11-slim

WORKDIR /app

# Gerekli sistem paketleri (git, valgrind ve derleme araçları)
RUN apt-get update && apt-get install -y \
    git \
    valgrind \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Proje dosyalarını kopyala
COPY . .

# Konteynerın kapanmaması için
CMD ["tail", "-f", "/dev/null"]