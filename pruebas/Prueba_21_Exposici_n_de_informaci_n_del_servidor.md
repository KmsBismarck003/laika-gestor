# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Exposición de información del servidor
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-21 |
| **¿De qué es la prueba?** | Comprobar qué datos de infraestructura revelan las cabeceras de la respuesta. |
| **¿Qué tipo de prueba es?** | Prueba de seguridad (information disclosure, caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Cabeceras como `Server`, `X-Powered-By` o `X-Vercel-Id` ayudan a un atacante a identificar la plataforma y versiones.

## 3. Objetivo

Determinar si se exponen identificadores de infraestructura.

## 4. Descripción de la funcionalidad seleccionada

Cabeceras añadidas por Vercel.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel -> cabeceras `Server` y `X-Vercel-Id`.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | Cabeceras de `GET /login`. |
| **Procedimiento** | 1. Enviar la petición.<br>2. Leer `Date`, `Server`, `X-Vercel-Id` y `X-Powered-By`.<br>3. Clasificar el riesgo. |
| **Resultado esperado** | No exponer `X-Powered-By`; `Server` y `X-Vercel-Id` son aceptables en Vercel pero se registran. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/login (inspección de headers)` |

## 7. Evidencias

```text
Date: Mon, 30 Nov 2026 03:31:00 GMT
Server: Vercel
X-Vercel-Id: sfo1::6t4fm-1796009460425-53adda4312ad
X-Powered-By: (ausente)
X-Vercel-Cache: HIT
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| No exponer `X-Powered-By`; `Server` y `X-Vercel-Id` son aceptables en Vercel pero se registran. | `Server: Vercel` y `X-Vercel-Id` presentes; `X-Powered-By` ausente. | **APROBADA** |

## 9. Conclusiones

No se revela framework ni versión. Los identificadores de Vercel son inherentes a la plataforma y no representan un riesgo relevante para esta práctica.
