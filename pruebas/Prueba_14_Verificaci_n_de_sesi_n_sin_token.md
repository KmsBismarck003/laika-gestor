# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Verificación de sesión sin token
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-14 |
| **¿De qué es la prueba?** | Comprobar que el endpoint de verificación rechace peticiones sin credenciales. |
| **¿Qué tipo de prueba es?** | Prueba de seguridad / integración API (caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

`GET /api/auth/verify` se usa al cargar la app para recuperar la sesión. Sin token debe fallar de forma controlada.

## 3. Objetivo

Verificar HTTP 401 cuando no se envía cabecera `Authorization`.

## 4. Descripción de la funcionalidad seleccionada

Middleware `get_current_user` del backend.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> `/api/auth/verify` -> dependencia de autenticación -> 401.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Sin token en `localStorage`/`sessionStorage`. |
| **Datos de entrada** | `GET /api/auth/verify` sin headers de autorización. |
| **Procedimiento** | 1. Enviar `GET` sin token.<br>2. Registrar status y longitud del cuerpo. |
| **Resultado esperado** | HTTP 401, sin datos de usuario. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/api/auth/verify` |

## 7. Evidencias

```text
status=401
Content-Length: 0
elapsed_ms=160.37
Cache-Control: no-cache, no-store, max-age=0, must-revalidate
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 401, sin datos de usuario. | HTTP 401 con cuerpo vacío. | **APROBADA** |

## 9. Conclusiones

La verificación de sesión está protegida. A diferencia del HTML, esta respuesta API sí incluye `nosniff` y `X-Frame-Options: DENY`.
