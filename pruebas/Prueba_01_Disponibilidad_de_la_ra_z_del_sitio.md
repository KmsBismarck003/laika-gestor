# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Disponibilidad de la raíz del sitio
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-01 |
| **¿De qué es la prueba?** | Verificar que la página raíz de la aplicación desplegada responda correctamente. |
| **¿Qué tipo de prueba es?** | Prueba de disponibilidad (caja negra, nivel sistema) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

La disponibilidad es la primera condición para cualquier prueba posterior. Si la raíz no responde, el resto de los casos no tienen sentido. Se mide el código HTTP, el tipo de contenido y el tiempo de respuesta.

## 3. Objetivo

Confirmar que `GET /` devuelve HTTP 200 con un documento HTML válido.

## 4. Descripción de la funcionalidad seleccionada

Entrega del documento `index.html` de la SPA de LaikaGestor desde la CDN de Vercel.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

El cliente solicita la raíz; el edge devuelve el HTML cacheado (`X-Vercel-Cache: HIT`) con código 200.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Acceso a Internet y disponibilidad del dominio `laikagestor.vercel.app`. |
| **Datos de entrada** | URL: `https://laikagestor.vercel.app/`; sin parámetros; `User-Agent` de Chrome 140. |
| **Procedimiento** | 1. Enviar `GET /` con timeout de 20 s.<br>2. Registrar status, headers, longitud y tiempo.<br>3. Comparar con el resultado esperado. |
| **Resultado esperado** | HTTP 200, `Content-Type: text/html`, cuerpo con `<!doctype html>`. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/` |

## 7. Evidencias

```text
status=200
Content-Type: text/html; charset=utf-8
X-Vercel-Cache: HIT
Age: 166408
Content-Length (descomprimido): 1028 bytes
elapsed_ms=254.14
Etag: W/"3cc03bdf8543435e81fe16a6291e0a6b"
cuerpo inicia: <!doctype html><html lang="en">...
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 200, `Content-Type: text/html`, cuerpo con `<!doctype html>`. | HTTP 200, HTML de 1028 bytes con doctype y `<div id="root">`; 254.14 ms. | **APROBADA** |

## 9. Conclusiones

La raíz está disponible y es coherente con una SPA de Vite. El tiempo de respuesta es aceptable y la respuesta fue servida desde caché del edge.
