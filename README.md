# CheckMe - 42 School Automatic Tester Platform

Automated testing platform for 42 School projects. Currently supports **push_swap** with a modular architecture designed for easy expansion to other projects.

## Quick Start

```bash
# Start all services
make up

# View logs
docker logs -f checkme-tester

# Stop services
make down
```

## Services

| Service | Port | Description |
|---------|------|-------------|
| **Web** | 3000 | Next.js dashboard (TR/EN) |
| **Tester** | 8000 | Python FastAPI test engine |

## Architecture

```
CheckMe/
├── Web/           # Frontend (Next.js)
├── Tester/        # Backend (FastAPI)
│   ├── strategies/
│   │   └── push_swap/    # Push_swap tests
│   └── utils/            # Shared utilities
└── Storage/       # Test session data
```

## API Endpoints

```bash
# Health check
curl http://localhost:8000/health

# Run test
curl -X POST http://localhost:8000/test \
     -H "Content-Type: application/json" \
     -d '{"repo_url":"https://github.com/user/push_swap.git"}'
```

## Adding New Projects

1. Create `Tester/strategies/{project_name}/`
2. Add `logic.py`, `config.py`, and project-specific tests
3. Register strategy in `main.py`
