# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Análisis estático del bundle JavaScript
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-08 |
| **¿De qué es la prueba?** | Inspeccionar el bundle publicado en producción en busca de configuraciones y datos sensibles. |
| **¿Qué tipo de prueba es?** | Prueba de seguridad / caja blanca sobre artefacto desplegado |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

El código compilado es público. Revisar qué contiene permite detectar URLs internas, credenciales o mecanismos de almacenamiento de tokens expuestos a cualquier visitante.

## 3. Objetivo

Identificar si el bundle revela la API por defecto `localhost:8000` y si gestiona tokens en `localStorage`.

## 4. Descripción de la funcionalidad seleccionada

Bundle principal `index-DNKFwNBA.js` que contiene la lógica de login y los servicios API.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

HTML -> descarga del bundle -> inspección de cadenas literales.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Obtener la ruta del bundle desde el HTML de `/login` (prueba 02). |
| **Datos de entrada** | `/assets/index-DNKFwNBA.js`. |
| **Procedimiento** | 1. Descargar el bundle.<br>2. Buscar cadenas `http://localhost:8000`, `localStorage`, `token` y textos de login.<br>3. Registrar tamaño y cabeceras. |
| **Resultado esperado** | No exponer URLs de desarrollo (`localhost`) ni alternativas de almacenamiento inseguro en el artefacto público. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/assets/index-DNKFwNBA.js` |

## 7. Evidencias

```text
status=200
bytes=4,854,823 (approx. 4.85 MB)
Content-Type: application/javascript; charset=utf-8
Cache-Control: public, max-age=0, must-revalidate
contains_localhost_8000 = True
contains_login_text = True
contains_token_storage = True
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| No exponer URLs de desarrollo (`localhost`) ni alternativas de almacenamiento inseguro en el artefacto público. | El bundle incluye `http://localhost:8000` y referencias a `localStorage` + `token`. | **FALLA** |

## 9. Conclusiones

Se revela configuración de desarrollo y se confirma que el token se maneja con `localStorage`, vector de robo de sesión si se inyecta script (XSS). Recomendación: fijar la URL de API por variable de entorno de Vercel en build y migrar el token a `sessionStorage`/cookie `HttpOnly` o `SecureStore` en móvil.
