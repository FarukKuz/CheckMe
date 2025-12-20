FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    valgrind \
    git \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies (if any in future)
# COPY requirements.txt .
# RUN pip install -r requirements.txt

# Keep container running
CMD ["tail", "-f", "/dev/null"]
