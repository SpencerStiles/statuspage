# StatusPage

**Open-source status page and incident management.** A self-hostable Statuspage.io alternative with service monitoring, incident timelines, and a public status view.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[**Live Demo →**](https://status.spencerstiles.dev)

## Quick Start

```bash
git clone https://github.com/SpencerStiles/statuspage
cd statuspage
pnpm install && pnpm prisma generate && pnpm prisma migrate dev
cp .env.example .env.local
pnpm dev
```

## Features

- Service registry with real-time status indicators (Operational / Degraded / Outage)
- Overall system health banner
- Incident creation with impact levels: None / Minor / Major / Critical
- Status lifecycle: Investigating → Identified → Monitoring → Resolved
- Chronological incident update timeline
- Admin panel for managing services and incidents

## Tech Stack

Next.js 14 · TypeScript · Prisma · SQLite · Tailwind CSS

## License

MIT
