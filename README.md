# Modulo Gestor de Eventos - LAIKA Club (laika-gestor)

Aplicacion web SPA desacoplada para organizadores y promotores de LAIKA Club, enfocada en la gestion operativa y comercial de eventos, metricas, transacciones, asistentes, publicidad, diseno de salas y mercancia.

---

## 1. Descripcion General

`laika-gestor` permite a usuarios con rol `gestor` o `admin` crear y administrar eventos, consultar historiales y estadisticas, revisar transacciones y asistentes, configurar publicidad, disenar mapas de salas y gestionar propuestas de mercancia.

El repositorio incluye ademas un backend local opcional en `laika-gestor/backend/` (FastAPI + SQLite) documentado en [laika-gestor/backend/README.md](backend/README.md) para ejecutar el modulo de manera autonoma sin levantar todo el ecosistema de microservicios.

---

## 2. Stack Tecnologico

Versiones exactas declaradas en `laika-gestor/package.json`:

- **Framework Web**: `react` `^19.2.8`, `react-dom` `^19.2.8`
- **Empaquetador y Servidor**: `vite` `^8.2.2`, `@vitejs/plugin-react` `^6.1.0`
- **Enrutamiento**: `react-router-dom` `^7.18.3`
- **Visualizacion de Datos**: `recharts` `^3.10.1`, `plotly.js` `^4.0.0`, `react-plotly.js` `^4.1.0`
- **Tiempo Real**: `socket.io-client` `^4.8.3`
- **Estilos**: `styled-components` `^6.5.3`
- **Autenticacion OAuth**: `@react-oauth/google` `^0.13.5`
- **Cliente HTTP**: `axios` `^1.20.0`
- **Iconografia**: `lucide-react` `^1.41.0`
- **Linter**: `oxlint` `^1.79.0`

---

## 3. Arquitectura, Puerto y Rutas

- **Puerto Local**: `3020` (`vite --port 3020 --host`).
- **Gateway**: `http://localhost:8000` (Pilgrim API Gateway o backend local en `laika-gestor/backend/`).
- **Control de Acceso**: `ProtectedRoute` restringe el dashboard a roles `['gestor', 'admin']` dentro de `DashboardLayout` (`src/App.jsx`).

### Mapa Real de Rutas (`src/routes/index.js`)

| Ruta | Vista / Componente | Descripcion |
| :--- | :--- | :--- |
| `/login` | `Login` | Inicio de sesion del gestor |
| `/auth-sync` | `AuthSync` | Sincronizacion de sesion entre aplicaciones |
| `/events/manage` | `EventManagerDashboard` | Panel principal de gestion de eventos |
| `/events/manage/:id` | `EventDetail` | Detalle y edicion de evento |
| `/events/create` | `CreateEventPage` | Alta de nuevos eventos |
| `/events/history` | `EventHistory` | Historial de eventos |
| `/events/statistics` | `ManagerStatsPage` | Estadisticas de eventos |
| `/manager/analytics` | `ManagerAnalytics` | Analiticas comerciales |
| `/manager/transactions` | `ManagerTransactions` | Listado y auditoria de transacciones |
| `/manager/attendees` | `ManagerAttendees` | Gestion de asistentes |
| `/manager/ads` | `ManagerAds` | Administracion de publicidad |
| `/manager/venues/:venueId/rooms/:roomId/map` | `AdminVenueMap` | Diseno de mapa de sala |
| `/manager/merchandise` | `ManagerMerchandise` | Constructor de mercancia |

---

## 4. Estructura del Proyecto

```text
laika-gestor/
├── backend/                        # Backend local opcional en FastAPI + SQLite (ver backend/README.md)
├── src/
│   ├── assets/                     # Recursos estaticos
│   ├── components/                 # Componentes UI, Guards (ProtectedRoute, SessionManager), ErrorBoundary, notificaciones
│   ├── context/                    # AuthProvider, ThemeProvider, NotificationProvider, SystemProvider, SkeletonProvider
│   ├── core/                       # Nucleo y utilidades transversales
│   ├── features/                   # Modulos por dominio
│   ├── hooks/                      # Custom hooks
│   ├── layouts/                    # DashboardLayout
│   ├── pages/
│   │   ├── AuthSync.jsx            # Sincronizacion de autenticacion
│   │   ├── EventManagerDashboard/  # Dashboard principal de eventos
│   │   ├── Login/                  # Vista de acceso
│   │   ├── admin/                  # Vistas compartidas (EventHistory, VenueMap)
│   │   └── manager/                # EventDetail, ManagerAds, ManagerMerchandise, ManagerStatsPage y views/ (CreateEventPage, ManagerAnalytics, ManagerAttendees, ManagerTransactions)
│   ├── routes/
│   │   └── index.js                # Configuracion de rutas del gestor
│   ├── services/                   # Clientes HTTP
│   ├── specialFun/                 # Utilidades especificas
│   ├── styles/                     # Hojas de estilo y tokens
│   ├── utils/                      # Helpers
│   ├── App.jsx                     # Composicion principal y rutas
│   └── main.jsx                    # Punto de entrada
├── package.json
└── vite.config.js
```

---

## 5. Instalacion y Ejecucion

### Prerrequisitos
- Node.js 18 o superior.
- Pilgrim API Gateway activo en el puerto `8000` (o el backend local de `laika-gestor/backend/`).

### Comandos Disponibles (`package.json`)
```bash
cd laika-gestor
npm install

# Servidor de desarrollo en http://localhost:3020
npm run dev

# Analisis estatico con Oxlint
npm run lint

# Compilacion de produccion (salida en dist/)
npm run build

# Previsualizacion del build
npm run preview
```
