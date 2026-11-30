# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Política de caché del bundle JavaScript
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-17 |
| **¿De qué es la prueba?** | Revisar las cabeceras de caché aplicadas al archivo JavaScript principal. |
| **¿Qué tipo de prueba es?** | Prueba de rendimiento / configuración (caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Los assets con hash de contenido deberían cachearse de forma inmutable. Una directiva `max-age=0` obliga a revalidar en cada visita.

## 3. Objetivo

Verificar si el bundle tiene caché de larga duración.

## 4. Descripción de la funcionalidad seleccionada

Configuración de cabeceras para `/assets/*` en Vercel.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Navegador -> bundle -> cabecera `Cache-Control`.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ruta del bundle obtenida en la prueba 02. |
| **Datos de entrada** | `GET /assets/index-DNKFwNBA.js`. |
| **Procedimiento** | 1. Descargar el bundle.<br>2. Leer `Cache-Control` y `Etag`.<br>3. Comparar con la práctica recomendada para archivos con hash. |
| **Resultado esperado** | `Cache-Control: public, max-age=31536000, immutable`. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/assets/index-DNKFwNBA.js (inspección de headers)` |

## 7. Evidencias

```text
Cache-Control: public, max-age=0, must-revalidate
Content-Type: application/javascript; charset=utf-8
bytes=4,854,823
Etag no presente en la respuesta registrada
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| `Cache-Control: public, max-age=31536000, immutable`. | `max-age=0, must-revalidate` sobre un archivo con hash en el nombre. | **FALLA** |

## 9. Conclusiones

Se desaprovecha el hash del nombre de archivo. Configurar caché inmutable reduciría transferencias repetidas de ~4.85 MB.
