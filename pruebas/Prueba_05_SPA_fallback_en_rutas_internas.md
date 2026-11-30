# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** SPA fallback en rutas internas
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-05 |
| **¿De qué es la prueba?** | Verificar que las rutas del enrutador de React respondan al recargarse directamente. |
| **¿Qué tipo de prueba es?** | Prueba funcional (caja negra, nivel sistema) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

En una SPA, rutas como `/auth-sync` o `/events/manage` no existen como archivos. El servidor debe devolver `index.html` para que React resuelva la ruta en el cliente.

## 3. Objetivo

Confirmar HTTP 200 y el mismo HTML en dos rutas profundas.

## 4. Descripción de la funcionalidad seleccionada

Navegación interna: `/auth-sync` (sincronización de sesión) y `/events/manage` (gestión de eventos).

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel rewrite -> `index.html` -> React Router.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Prueba 02 aprobada. |
| **Datos de entrada** | `GET /auth-sync` y `GET /events/manage`. |
| **Procedimiento** | 1. Solicitar ambas rutas.<br>2. Comparar status y ETag con `/login`. |
| **Resultado esperado** | Ambas rutas devuelven 200 con el mismo documento que `/login`. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/auth-sync ; GET https://laikagestor.vercel.app/events/manage` |

## 7. Evidencias

```text
/auth-sync  -> status=200, body_len=1028, elapsed=73-80 ms
/events/manage -> status=200, body_len=1028
Etag compartido: W/"3cc03bdf8543435e81fe16a6291e0a6b"
Content-Disposition: inline; filename="index.html"
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| Ambas rutas devuelven 200 con el mismo documento que `/login`. | Ambas rutas devuelven 200 con el mismo ETag que `/login`. | **APROBADA** |

## 9. Conclusiones

La configuración de rewrite de Vercel es correcta: no se producen 404 al recargar rutas internas.
