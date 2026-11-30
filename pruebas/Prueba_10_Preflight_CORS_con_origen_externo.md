# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Preflight CORS con origen externo
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-10 |
| **¿De qué es la prueba?** | Evaluar la respuesta a una solicitud OPTIONS con un origen no confiable. |
| **¿Qué tipo de prueba es?** | Prueba de seguridad (CORS, caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Una política CORS permisiva permite que cualquier sitio consume la API con el token de la víctima. Se simula un origen malicioso.

## 3. Objetivo

Confirmar que el preflight desde `https://evil.example.com` no autorice el acceso.

## 4. Descripción de la funcionalidad seleccionada

Middleware CORS del backend desplegado detrás de `/api`.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente con Origin falso -> OPTIONS /login -> respuesta del edge/API.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | `Origin: https://evil.example.com`, `Access-Control-Request-Method: POST`, `Access-Control-Request-Headers: authorization,content-type`. |
| **Procedimiento** | 1. Enviar `OPTIONS /login` con esas cabeceras.<br>2. Leer `Access-Control-Allow-*`.<br>3. Repetir sobre `/api/auth/login` si aplica. |
| **Resultado esperado** | Sin `Access-Control-Allow-Origin` para el origen malicioso (o 403). |
| **Petición ejecutada** | `OPTIONS https://laikagestor.vercel.app/login -H 'Origin: https://evil.example.com' -H 'Access-Control-Request-Method: POST'` |

## 7. Evidencias

```text
status=204
Access-Control-Allow-Origin: (ausente)
Access-Control-Allow-Methods: (ausente)
Access-Control-Allow-Headers: (ausente)
Nota: la respuesta GET sobre / y /login si incluye Access-Control-Allow-Origin: * (ver prueba 11).
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| Sin `Access-Control-Allow-Origin` para el origen malicioso (o 403). | Preflight 204 sin cabeceras CORS de autorización para el origen externo. | **APROBADA** |

## 9. Conclusiones

El preflight no abre acceso crossorigin desde el origen simulado. Queda pendiente revisar el `Access-Control-Allow-Origin: *` observado en respuestas GET (prueba 11).
