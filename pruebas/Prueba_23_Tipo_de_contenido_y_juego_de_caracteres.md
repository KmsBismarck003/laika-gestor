# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Tipo de contenido y juego de caracteres
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-23 |
| **¿De qué es la prueba?** | Verificar que las respuestas declaren correctamente el tipo MIME y la codificación. |
| **¿Qué tipo de prueba es?** | Prueba de compatibilidad (caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Una cabecera `Content-Type` incorrecta puede hacer que el navegador no ejecute el script o interprete mal los acentos de la interfaz en español.

## 3. Objetivo

Confirmar `text/html; charset=utf-8` en HTML y `application/javascript; charset=utf-8` en el bundle.

## 4. Descripción de la funcionalidad seleccionada

Configuración de MIME types del servidor estático.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel -> cabeceras `Content-Type`.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Pruebas 02 y 08 completadas. |
| **Datos de entrada** | Respuestas de `/login` y `/assets/index-DNKFwNBA.js`. |
| **Procedimiento** | 1. Leer `Content-Type` de ambas respuestas.<br>2. Verificar el sufijo `charset=utf-8`. |
| **Resultado esperado** | MIME correcto y `charset=utf-8` en ambos recursos. |
| **Petición ejecutada** | `GET /login ; GET /assets/index-DNKFwNBA.js (inspección de headers)` |

## 7. Evidencias

```text
/login -> Content-Type: text/html; charset=utf-8
/assets/index-DNKFwNBA.js -> Content-Type: application/javascript; charset=utf-8
/favicon.svg -> Content-Type: image/svg+xml
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| MIME correcto y `charset=utf-8` en ambos recursos. | Ambos recursos declaran MIME correcto y codificación UTF-8. | **APROBADA** |

## 9. Conclusiones

La codificación es adecuada para una interfaz en español y el navegador puede ejecutar el módulo JavaScript sin problemas de MIME.
