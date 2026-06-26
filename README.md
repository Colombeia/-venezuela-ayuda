# Centros de Ayuda - Terremoto Venezuela 2026

Web informativa de emergencia para localizar centros de acopio, instituciones y servicios de ayuda para damnificados del terremoto en Venezuela, Colombia y Panamá.

## 🚀 Deploy rápido en Vercel + Supabase (gratis)

### 1. Crear proyecto en Supabase
1. Ve a [supabase.com](https://supabase.com) → New Project
2. Copia **Project URL** y **anon public key** (Settings → API)
3. En **SQL Editor**, ejecuta el contenido de `supabase-schema.sql`
4. En **Authentication → Providers**, habilita **GitHub** (para login admin)

### 2. Configurar variables de entorno
```bash
cp .env.example .env.local
```
Edita `.env.local` con tus claves de Supabase.

### 3. Desarrollo local
```bash
npm install
npm run dev
```
Abre http://localhost:3000

### 4. Deploy en Vercel
```bash
# Opción A: CLI
npm i -g vercel
vercel --prod

# Opción B: GitHub
# 1. Push a GitHub
# 2. Importa en vercel.com → New Project
# 3. Añade env vars en Settings → Environment Variables
```

### 5. Crear usuario admin
1. Entra a la web y haz login con GitHub
2. En Supabase Dashboard → **Table Editor** → `auth.users`
3. Busca tu usuario → edita `raw_user_meta_data` → añade `"role": "admin"`
4. Ve a `/admin` → verás el panel

## 📁 Estructura del proyecto

```
src/
├── app/
│   ├── page.tsx              # Home: buscador + mapa + lista
│   ├── agregar/page.tsx      # Formulario público para añadir centros
│   ├── admin/page.tsx        # Panel admin (solo role=admin)
│   └── api/auth/             # Auth callbacks (GitHub OAuth)
├── components/
│   ├── MapaCentros.tsx       # Mapa interactivo (Leaflet)
│   ├── CentroCard.tsx        # Tarjeta de centro
│   ├── CountryFilter.tsx     # Filtro por país
│   ├── SearchForm.tsx        # Buscador con filtros
│   ├── AddCentroForm.tsx     # Formulario 3 pasos (datos → mapa → envío)
│   └── AdminPanel.tsx        # Tabla admin con verificación/eliminación
├── lib/
│   ├── supabase.ts           # Cliente Supabase (browser + server)
│   └── types.ts              # Tipos TypeScript + datos semilla
├── middleware.ts             # Protege /admin (requiere role=admin)
└── globals.css               # Estilos globales + Tailwind
```

## 🗄️ Base de datos (Supabase/PostgreSQL + PostGIS)

Tabla principal `centros` con:
- **Geografía**: `ubicacion geography(Point, 4326)` + índice GIST
- **Búsqueda cercana**: Función `buscar_centros_cercanos(lat, lng, radio_metros, pais, tipo)`
- **RLS**: Lectura pública solo `verificado=true`, inserción autenticados, admin total

## ✨ Características

- **Buscador**: Texto + tipo + geolocalización "usar mi ubicación"
- **Mapa**: Leaflet + OpenStreetMap, marcadores por tipo, popups
- **Filtros**: País (VE/CO/PA), tipo (acopio/institución/servicio/otro)
- **Formulario público**: 3 pasos (datos → mapa → envío), validación, moderación
- **Panel admin**: Tiempo real, verificación 1-click, eliminar, exportar CSV
- **Tiempo real**: Supabase Realtime actualiza lista sin recargar
- **PWA-ready**: Meta tags, manifest, offline-first ready

## 🌍 Datos de ejemplo incluidos

3 países × 3 organizaciones base:
- **Venezuela**: Cruz Roja (Caracas), MSF (Maracaibo), Rotary (Los Teques)
- **Colombia**: Cruz Roja (Bogotá), MSF (Medellín), Rotary (Bogotá)
- **Panamá**: Cruz Roja (Ciudad de Panamá), MSF (Ciudad de Panamá), Rotary (Ciudad de Panamá)

## 🔧 Scripts útiles

```bash
npm run dev         # Desarrollo
npm run build       # Build producción
npm run lint        # ESLint
npm run typecheck   # TypeScript check
npm run vercel:deploy  # Deploy a Vercel
```

## 📊 Límites gratis (más que suficientes)

| Servicio | Límite gratis |
|----------|---------------|
| Vercel Hobby | 100 GB bandwidth/mes, builds ilimitados |
| Supabase Free | 500 MB DB, 2M req API/mes, 1 GB storage, 2 GB egress |
| GitHub OAuth | Ilimitado |

## 🆘 Emergencia: deploy en 5 min

1. Fork este repo
2. Crea proyecto Supabase → ejecuta `supabase-schema.sql`
3. Vercel → Import → añade `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy → ¡live en <https://tu-proyecto.vercel.app>!

## 🤝 Contribuir

PRs bienvenidos. Para añadir países/organizaciones: edita `src/lib/types.ts` y `supabase-schema.sql`.

---

**Hecho con ❤️ para ayudar en emergencias**  
*Datos verificados por comunidad • Actualización tiempo real*