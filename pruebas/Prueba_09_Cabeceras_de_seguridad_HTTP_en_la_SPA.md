# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Cabeceras de seguridad HTTP en la SPA
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-09 |
| **¿De qué es la prueba?** | Revisar las cabeceras de seguridad devueltas por el documento HTML. |
| **¿Qué tipo de prueba es?** | Prueba de seguridad (configuración, caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Las cabeceras HSTS, CSP, X-Frame-Options y X-Content-Type-Options reducen riesgos como clickjacking, MIME sniffing y XSS. Se comprueban en la respuesta real de producción.

## 3. Objetivo

Verificar presencia de HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy y Permissions-Policy.

## 4. Descripción de la funcionalidad seleccionada

Configuración de `vercel.json` / cabeceras por defecto de la plataforma.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel -> respuesta HTML con cabeceras.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | Cabeceras de `GET https://laikagestor.vercel.app/login`. |
| **Procedimiento** | 1. Enviar `GET /login`.<br>2. Extraer las seis cabeceras de interés.<br>3. Marcar ausencias. |
| **Resultado esperado** | Las seis cabeceras presentes con valores restrictivos. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/login (inspección de headers)` |

## 7. Evidencias

```text
strict-transport-security: max-age=63072000; includeSubDomains; preload
content-security-policy: (ausente)
x-frame-options: (ausente)
x-content-type-options: (ausente)
referrer-policy: (ausente)
permissions-policy: (ausente)
server: Vercel
x-powered-by: (ausente)
cache-control: public, max-age=0, must-revalidate
content-type: text/html; charset=utf-8
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| Las seis cabeceras presentes con valores restrictivos. | Solo HSTS presente. CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy y Permissions-Policy ausentes. | **FALLA** |

## 9. Conclusiones

La base TLS es correcta, pero faltan cinco cabeceras de defensa en profundidad. Se recomienda configurarlas en `vercel.json` (por ejemplo `Content-Security-Policy` con `script-src 'self'`, `frame-ancestors 'none'`, `nosniff` y `strict-origin-when-cross-origin`).
