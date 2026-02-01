# Order Tracking (Cliente + Admin) - Supabase

Proyecto simple para seguimiento de pedidos (tipo tracking) con:
- HTML + Tailwind (CDN)
- JavaScript Vanilla (módulos)
- Supabase (Postgres)

## Vistas
- `public/index.html` -> Cliente (buscar pedido por número)
- `public/admin-login.html` -> Login demo
- `public/admin.html` -> Admin CRUD + historial

## Configuración
1) Abre `src/js/config.js` y pega:
- SUPABASE_URL
- SUPABASE_ANON_KEY

2) Asegúrate que tus tablas existan:
- orders
- order_status_history

## Ejecutar local
Puedes usar cualquier servidor estático:
- VSCode Live Server
- Python: `python -m http.server`

Abre:
- http://localhost:8000/public/index.html
- http://localhost:8000/public/admin-login.html

## Nota de seguridad
El login admin aquí es solo DEMO. Lo ideal:
- Supabase Auth
- RLS (Row Level Security)
- Policies para separar permisos.
