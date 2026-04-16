# Chain-IQ CRM

A dual-purpose cryptocurrency portfolio dashboard and CRM/admin management system.

## Architecture

- **Frontend**: React 19 (Create React App) in `chain-iq-frontend/`
- **Admin Backend**: PHP 8.2 (`backend/api.php`) with SQLite database, running on port 8000
- **Frontend Dev Server**: React dev server on port 5000 with proxy to PHP backend
- **Styling**: Tailwind CSS + component-level CSS files; dark theme with CSS variables
- **Routing**: React Router DOM v7
- **Icons**: FontAwesome
- **QR Codes**: `qrcode.react` (QRCodeSVG component)
- **API Layer**: `src/api.js` — uses relative URLs (proxy to PHP on port 8000); fallback demo data for offline use

## Project Structure

```
.
├── start.sh                        # Startup script: starts PHP backend + React frontend
├── server.js                       # Express server (production only)
├── package.json                    # Root package
├── backend/
│   ├── api.php                     # PHP REST API (users, offices, teams, leads, cards, crypto, etc.)
│   ├── db.php                      # SQLite PDO layer + schema + seed data
│   └── database.sqlite             # SQLite database (auto-created)
└── chain-iq-frontend/
    ├── package.json                # "proxy": "http://127.0.0.1:8000" for dev
    └── src/
        ├── admin/                  # CRM admin module
        │   ├── App.jsx             # Admin app: Super Admin, Office Manager, Team Leader, Agent panels
        │   ├── styles.css          # Admin dark theme (--bg, --panel, --surface, --border, --accent)
        │   └── components/
        │       ├── Header/         # Admin topbar (search, user info)
        │       ├── Login/          # StaffLogin.jsx (Office Manager, TL, Agent login)
        │       ├── SuperAdminPanel/
        │       ├── CryptoAddresses/ # QR code display
        │       ├── Balances/
        │       ├── CardManagement/
        │       ├── Transactions/
        │       ├── Settings/
        │       ├── AuditLogs/
        │       ├── Notifications/
        │       └── UserManagement/
        ├── components/             # Shared client components (Modals, etc.)
        ├── contexts/               # DataContext (client app)
        ├── pages/                  # Client pages (Cards, CryptoAssets, Support, etc.)
        ├── App.js                  # Client app router
        ├── api.js                  # API communication (relative URLs → PHP proxy)
        └── index.js                # Entry point
```

## Routes

- `/` — Landing page
- `/login` — Client login
- `/dashboard/*` — Client crypto dashboard (cards, transactions, crypto, support)
- `/admin/staff-login` — Staff login (Office Managers, Team Leaders, Agents)
- `/admin/super-admin/super1` — Super Admin panel
- `/admin/office-manager/:id` — Office Manager panel
- `/admin/team-leader/:id` — Team Leader panel
- `/admin/agent/:id` — Agent panel

## Key Design Decisions

### Data Architecture (Admin CRM)
- `initialData` in `admin/App.jsx` generates a rich demo hierarchy: 4 offices, 20 teams, 160 agents, 16,000 leads
- PHP/SQLite is used for **persistence** (mutations via create/update/delete)
- PHP data overrides `initialData` only if the database has ≥ 4 offices, ≥ 20 teams, ≥ 100 users, ≥ 1,000 leads — otherwise `initialData` is kept intact
- This ensures the admin panel always shows full demo data unless properly seeded

### PHP Backend Proxy
- `"proxy": "http://127.0.0.1:8000"` in `chain-iq-frontend/package.json`
- `API_URL = ''` in `src/api.js` (relative URLs), so dev server proxies all `/api.php/*` calls to PHP

### Color Palette (Admin)
```
--bg:      #0B0E11
--panel:   #161A1E
--surface: #1E2026
--border:  #2B3139
--text:    #EAECEF
--muted:   #848E9C
--accent:  #F0B90B
```

### Staff Passwords
- Stored in `localStorage` under key `chainiq_staff_passwords`
- Passwords set via Super Admin override the default password from `initialData`

## Development

```bash
bash start.sh   # starts PHP on port 8000 + React on port 5000
```

Or start separately:
```bash
php -S 127.0.0.1:8000 -t backend backend/api.php &
cd chain-iq-frontend && npm start
```

## Production / Deployment

Build the frontend and serve with Express:

```bash
npm run build   # builds frontend
npm start       # starts Express server on port 5000
```
