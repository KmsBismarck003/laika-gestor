# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Disponibilidad del favicon
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-07 |
| **¿De qué es la prueba?** | Validar el recurso de icono referenciado en el `<head>` del HTML. |
| **¿Qué tipo de prueba es?** | Prueba funcional (recurso estático) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Un favicon ausente genera 404 en consola y afecta la percepción de calidad. Se verifica su tipo MIME y tamaño.

## 3. Objetivo

Confirmar que `/favicon.svg` responda 200 con `Content-Type: image/svg+xml`.

## 4. Descripción de la funcionalidad seleccionada

Recurso estático en `public/`, servido por la CDN.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Navegador -> `/favicon.svg` -> Vercel CDN -> SVG.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | `https://laikagestor.vercel.app/favicon.svg`. |
| **Procedimiento** | 1. `GET /favicon.svg`.<br>2. Validar status, MIME y contenido inicial. |
| **Resultado esperado** | HTTP 200, `image/svg+xml`, contenido `<svg ...>`. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/favicon.svg` |

## 7. Evidencias

```text
status=200
Content-Type: image/svg+xml
Content-Encoding: gzip
body_len=9522
Etag: W/"7e840862161341271697daa99a40d76b"
cuerpo: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="46" ...
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 200, `image/svg+xml`, contenido `<svg ...>`. | HTTP 200, SVG válido de 9522 bytes. | **APROBADA** |

## 9. Conclusiones

El recurso está correctamente publicado y con el tipo MIME adecuado.
