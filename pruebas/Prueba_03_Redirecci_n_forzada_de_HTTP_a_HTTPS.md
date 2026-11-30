# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Redirección forzada de HTTP a HTTPS
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-03 |
| **¿De qué es la prueba?** | Verificar que una petición HTTP sea redirigida al esquema seguro. |
| **¿Qué tipo de prueba es?** | Prueba de seguridad (transporte, caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

El envío de credenciales por HTTP expondría el password en texto plano. La redirección permanente 308 asegura que el navegador use TLS antes de enviar datos.

## 3. Objetivo

Confirmar que `http://.../login` redirija a `https://.../login`.

## 4. Descripción de la funcionalidad seleccionada

Política de TLS de Vercel aplicada a todo el dominio.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente HTTP -> Vercel edge -> 308 + `Location: https://...`.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Permitir redirecciones desactivadas para observar la respuesta intermedia. |
| **Datos de entrada** | `http://laikagestor.vercel.app/login`, `allow_redirects=False`. |
| **Procedimiento** | 1. Enviar `GET` HTTP sin seguir redirecciones.<br>2. Leer `Location`.<br>3. Repetir siguiendo redirecciones. |
| **Resultado esperado** | HTTP 308 con `Location: https://laikagestor.vercel.app/login`. |
| **Petición ejecutada** | `GET http://laikagestor.vercel.app/login (allow_redirects=False)` |

## 7. Evidencias

```text
status=308
Location: https://laikagestor.vercel.app/login
Refresh: 0;url=https://laikagestor.vercel.app/login
Server: Vercel
body=Redirecting... (14 bytes)
elapsed_ms=149.47
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 308 con `Location: https://laikagestor.vercel.app/login`. | HTTP 308 a HTTPS; cabecera `Location` correcta. | **APROBADA** |

## 9. Conclusiones

El transporte está protegido. Cumple la expectativa de no aceptar credenciales sobre HTTP.
