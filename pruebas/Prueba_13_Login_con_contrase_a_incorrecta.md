# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Login con contraseña incorrecta
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-13 |
| **¿De qué es la prueba?** | Comprobar el rechazo de credenciales inválidas y el formato del mensaje de error. |
| **¿Qué tipo de prueba es?** | Prueba de integración API negativa (caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Un caso negativo confirma que el endpoint no acepta cualquier entrada y que no revela información del usuario.

## 3. Objetivo

Verificar HTTP 401 y mensaje genérico ante password erróneo.

## 4. Descripción de la funcionalidad seleccionada

Validación de credenciales en `/api/auth/login`.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> API -> bcrypt verify -> 401 con detalle genérico.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Sin token. |
| **Datos de entrada** | `{"email":"admin@laika.test","password":"incorrecta"}`. |
| **Procedimiento** | 1. Enviar `POST` con password erróneo.<br>2. Comparar con la respuesta de la prueba 12.<br>3. Verificar que no indique si el correo existe. |
| **Resultado esperado** | HTTP 401 con mensaje genérico que no distinga correo inexistente de password incorrecto. |
| **Petición ejecutada** | `POST https://laikagestor.vercel.app/api/auth/login -d '{"email":"admin@laika.test","password":"incorrecta"}'` |

## 7. Evidencias

```text
status=401
body={"detail":"Credenciales inválidas"}
elapsed_ms=287.38
Cache-Control: no-cache, no-store, max-age=0, must-revalidate
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 401 con mensaje genérico que no distinga correo inexistente de password incorrecto. | HTTP 401 con el mismo mensaje genérico que en la prueba 12. | **APROBADA** |

## 9. Conclusiones

El endpoint no filtra información del usuario y aplica cabeceras anti-caché a la respuesta de autenticación.
