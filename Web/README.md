# CheckMe Web Dashboard

Next.js frontend for the CheckMe testing platform. Provides a visual interface for submitting repositories and viewing test results.

## Features

- **Internationalization**: Turkish (TR) and English (EN) support
- **Real-time Results**: Live test status updates
- **Visualizer**: Interactive push_swap operation visualization
- **Dark Mode**: Modern UI with theme support

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Structure

```
src/
├── app/[locale]/     # i18n routes
├── components/
│   ├── dashboard/    # Main dashboard UI
│   ├── Visualizer/   # Push_swap visualizer
│   └── terminal/     # Terminal-style output
└── i18n/             # Translation files
```

## Docker

This service runs as part of the CheckMe docker-compose stack:

```bash
cd .. && make up
```
