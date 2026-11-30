# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Consulta de eventos públicos
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-15 |
| **¿De qué es la prueba?** | Validar que el endpoint público de eventos devuelva datos reales y correctamente formateados. |
| **¿Qué tipo de prueba es?** | Prueba de integración API (caja negra, caso positivo) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Es el principal endpoint sin autenticación; alimenta el catálogo visible por los usuarios.

## 3. Objetivo

Confirmar HTTP 200 con un arreglo JSON de eventos publicados.

## 4. Descripción de la funcionalidad seleccionada

`GET /api/events/public`, filtrado a eventos con `status=published`.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> API -> consulta a base de datos -> JSON gzip.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | `GET https://laikagestor.vercel.app/api/events/public`. |
| **Procedimiento** | 1. Enviar `GET`.<br>2. Validar status, `Content-Type` y que el cuerpo sea un array.<br>3. Revisar un registro de ejemplo. |
| **Resultado esperado** | HTTP 200, `application/json`, array con eventos publicados. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/api/events/public` |

## 7. Evidencias

```text
status=200
Content-Type: application/json
Content-Encoding: gzip
elapsed_ms=129.74
body_len=2441
Primer evento: id=21, name="Rammstein: Zeit Tour 2026", status="published", price=2200.0, event_date="2026-12-05"
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 200, `application/json`, array con eventos publicados. | HTTP 200 con JSON gzip de 2441 bytes; evento de ejemplo congruente. | **APROBADA** |

## 9. Conclusiones

El endpoint público funciona y entrega datos de producción. Sirve como base para pruebas de UI de catálogo.
