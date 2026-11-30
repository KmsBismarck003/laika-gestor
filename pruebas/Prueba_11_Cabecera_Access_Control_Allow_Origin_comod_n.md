# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Cabecera Access-Control-Allow-Origin comodín
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-11 |
| **¿De qué es la prueba?** | Verificar si las respuestas HTML públicas permiten cualquier origen. |
| **¿Qué tipo de prueba es?** | Prueba de seguridad (CORS, caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

`Access-Control-Allow-Origin: *` en recursos públicos no filtra secretos, pero amplía la superficie de lectura crossorigin y suele indicar una política CORS global sin restricciones.

## 3. Objetivo

Detectar la cabecera CORS en la respuesta de la SPA.

## 4. Descripción de la funcionalidad seleccionada

Configuración global de CORS en Vercel/hosting.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel -> HTML con `Access-Control-Allow-Origin: *`.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | `GET /` y `GET /login`. |
| **Procedimiento** | 1. Solicitar ambas rutas.<br>2. Leer `Access-Control-Allow-Origin`.<br>3. Comparar con una política de lista blanca. |
| **Resultado esperado** | Orígenes permitidos explícitamente, no comodín. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/ (inspección de headers)` |

## 7. Evidencias

```text
Access-Control-Allow-Origin: *
Presente también en /login y /favicon.svg
Age: 166408
X-Vercel-Cache: HIT
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| Orígenes permitidos explícitamente, no comodín. | `Access-Control-Allow-Origin: *` en respuestas estáticas. | **FALLA** |

## 9. Conclusiones

Es una configuración permisiva. Para el HTML estático el impacto es bajo, pero debe revisarse que la API (`/api`) no herede el comodín junto con credenciales.
