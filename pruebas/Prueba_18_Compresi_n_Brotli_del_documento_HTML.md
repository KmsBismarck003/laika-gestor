# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Compresión Brotli del documento HTML
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-18 |
| **¿De qué es la prueba?** | Comprobar que el servidor negocie compresión cuando el cliente la solicita. |
| **¿Qué tipo de prueba es?** | Prueba de rendimiento (caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

Brotli reduce el tamaño transferido del HTML y de los assets de texto, mejorando tiempos de carga en redes lentas.

## 3. Objetivo

Verificar `Content-Encoding: br` al enviar `Accept-Encoding: gzip, deflate, br`.

## 4. Descripción de la funcionalidad seleccionada

Negociación de compresión del edge de Vercel.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente con `Accept-Encoding` -> servidor -> respuesta comprimida.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | `Accept-Encoding: gzip, deflate, br`. |
| **Procedimiento** | 1. Enviar `GET /login` con la cabecera.<br>2. Leer `Content-Encoding`.<br>3. Registrar `Content-Length`. |
| **Resultado esperado** | Uno de `br` o `gzip`. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/login -H 'Accept-Encoding: gzip, deflate, br'` |

## 7. Evidencias

```text
status=200
Content-Encoding: br
Content-Length: (ausente; se usa Transfer-Encoding: chunked)
body_len tras descompresion=1028
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| Uno de `br` o `gzip`. | `Content-Encoding: br`. | **APROBADA** |

## 9. Conclusiones

La compresión está activa. El HTML original es pequeño; el mayor beneficio se obtendría al comprimir los 4.85 MB del bundle (la prueba solo midió el documento).
