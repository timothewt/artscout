FROM registry.gitlab.com/timothewt/artscout/pytorch-cpu:latest AS base
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

FROM base AS deps

COPY pyproject.toml ./
# Create minimal src structure for setuptools
RUN mkdir src && touch src/__init__.py

RUN pip install --upgrade pip
RUN pip install --no-cache-dir -e .

FROM deps AS final

COPY src/backend/ ./src/backend
COPY scripts/ ./scripts/

# Make entrypoint script executable
RUN chmod +x scripts/docker-entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["./scripts/docker-entrypoint.sh"]
CMD ["gunicorn", "backend.main:app", "--timeout", "30", "--workers", "4", "--worker-class", "uvicorn.workers.UvicornWorker", "--bind", "0.0.0.0:8000", "--preload"]
