# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Comportamiento ante una ruta inexistente
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-06 |
| **¿De qué es la prueba?** | Analizar la respuesta del servidor para una URL que no corresponde a ninguna ruta declarada. |
| **¿Qué tipo de prueba es?** | Prueba funcional negativa (caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

El comportamiento deseable en una SPA es ambiguo: el servidor puede devolver 404 o delegar al enrutador para que muestre una vista 'Not Found'. Se documenta lo observado.

## 3. Objetivo

Determinar el código HTTP devuelto para una ruta aleatoria.

## 4. Descripción de la funcionalidad seleccionada

Mecanismo de fallback global de Vercel.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel -> rewrite a `index.html` -> React Router decide.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | `GET /ruta-inexistente-qa-98765`. |
| **Procedimiento** | 1. Enviar la petición.<br>2. Registrar status, ETag y cuerpo. |
| **Resultado esperado** | Se acepta 200 con `index.html` siempre que el enrutador muestre una vista de error; se marca FALLA si no hay distinción observable. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/ruta-inexistente-qa-98765` |

## 7. Evidencias

```text
status=200
Etag: W/"3cc03bdf8543435e81fe16a6291e0a6b"
body_len=1028
X-Vercel-Cache: HIT
elapsed_ms=73.57
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| Se acepta 200 con `index.html` siempre que el enrutador muestre una vista de error; se marca FALLA si no hay distinción observable. | HTTP 200 con el mismo HTML que `/login`; sin señal de 404 en la respuesta HTTP. | **FALLA** |

## 9. Conclusiones

El servidor no distingue rutas inválidas. La responsabilidad recae en React Router; conviene verificar que exista una ruta comodín que muestre 'Página no encontrada' y considerar un 404 real para SEO y auditoría.
