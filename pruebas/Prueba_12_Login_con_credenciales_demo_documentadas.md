# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Login con credenciales demo documentadas
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-12 |
| **¿De qué es la prueba?** | Intentar autenticarse en la API desplegada using las credenciales de seed documentadas en el repositorio. |
| **¿Qué tipo de prueba es?** | Prueba de integración API (caja negra, caso positivo) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

El README del backend documenta `admin@laika.test / admin123` para desarrollo. Se comprueba si esas cuentas existen en el entorno de producción.

## 3. Objetivo

Verificar que el endpoint `POST /api/auth/login` acepte las credenciales demo y devuelva un token.

## 4. Descripción de la funcionalidad seleccionada

Endpoint `POST /api/auth/login` y su base de usuarios en producción.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> `/api/auth/login` -> validación de hash -> JWT o error 401.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Acceso al endpoint público; sin token previo. |
| **Datos de entrada** | `{"email":"admin@laika.test","password":"admin123"}`. |
| **Procedimiento** | 1. Enviar `POST` JSON.<br>2. Registrar status y cuerpo.<br>3. Repetir con las otras cuentas demo si aplica. |
| **Resultado esperado** | HTTP 200 con token de acceso y datos del usuario. |
| **Petición ejecutada** | `POST https://laikagestor.vercel.app/api/auth/login -H 'Content-Type: application/json' -d '{"email":"admin@laika.test","password":"admin123"}'` |

## 7. Evidencias

```text
status=401
body={"detail":"Credenciales inválidas"}
Content-Length: 36
elapsed_ms=313.43
X-Vercel-Cache: MISS
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 200 con token de acceso y datos del usuario. | HTTP 401 'Credenciales inválidas'; no se emitió token. | **FALLA** |

## 9. Conclusiones

Las credenciales de seed no existen en producción (esperado, aunque bloquea pruebas E2E con esa cuenta). Para automatizar login se necesita una cuenta de prueba real en el ambiente desplegado o un ambiente de staging con el seed cargado.
