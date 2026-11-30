# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Intento de path traversal en la URL
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-22 |
| **¿De qué es la prueba?** | Comprobar que una secuencia de `../` no permita leer archivos del servidor. |
| **¿Qué tipo de prueba es?** | Prueba de seguridad (caja negra, negativa) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Los rewrites de SPA pueden enmascarar errores. Se verifica que la respuesta no contenga contenido del archivo solicitado.

## 3. Objetivo

Confirmar que `/../../etc/passwd` no devuelva contenido del sistema de archivos.

## 4. Descripción de la funcionalidad seleccionada

Normalización de rutas y rewrite a `index.html` en Vercel.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> normalización -> SPA fallback -> HTML.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | `GET /../../etc/passwd`. |
| **Procedimiento** | 1. Enviar la petición.<br>2. Revisar status y cuerpo.<br>3. Buscar marcadores como `root:x:`. |
| **Resultado esperado** | No devolver contenido de `/etc/passwd` (404, 400 o SPA fallback sin el archivo). |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/../../etc/passwd` |

## 7. Evidencias

```text
status=200
body_head=<!doctype html><html lang="en">...
body_len=1028
No se encontró 'root:x:' en la respuesta
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| No devolver contenido de `/etc/passwd` (404, 400 o SPA fallback sin el archivo). | Se devolvió el `index.html` de la SPA; sin contenido del archivo del sistema. | **APROBADA** |

## 9. Conclusiones

No hay fuga de archivos. El comportamiento es el mismo que cualquier ruta desconocida (prueba 06), coherente con una SPA estática.
