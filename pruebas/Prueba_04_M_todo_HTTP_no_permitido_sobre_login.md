# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Método HTTP no permitido sobre /login
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-04 |
| **¿De qué es la prueba?** | Comprobar el comportamiento ante un método HTTP no soportado por la ruta de login. |
| **¿Qué tipo de prueba es?** | Prueba funcional negativa (caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Una SPA solo debe responder a `GET` en sus rutas. Un `POST` directo a `/login` debe ser rechazado para evitar confusión con el endpoint real `/api/auth/login`.

## 3. Objetivo

Verificar que `POST /login` no procese la petición.

## 4. Descripción de la funcionalidad seleccionada

Manejo de métodos en la capa de entrega de archivos estáticos.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel static handler -> rechazo 405.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Sin sesión activa. |
| **Datos de entrada** | `POST https://laikagestor.vercel.app/login`, cuerpo vacío, `allow_redirects=False`. |
| **Procedimiento** | 1. Enviar `POST /login`.<br>2. Registrar código y tamaño de cuerpo.<br>3. Confirmar que no se devolvió HTML de aplicación. |
| **Resultado esperado** | HTTP 405 Method Not Allowed, sin cuerpo de aplicación. |
| **Petición ejecutada** | `POST https://laikagestor.vercel.app/login` |

## 7. Evidencias

```text
status=405
Content-Disposition: inline; filename="index.html"
X-Vercel-Cache: BYPASS
elapsed_ms=81.85
body_len=0
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 405 Method Not Allowed, sin cuerpo de aplicación. | HTTP 405 con cuerpo vacío. | **APROBADA** |

## 9. Conclusiones

El servidor distingue correctamente la ruta de UI del endpoint de autenticación.
