# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Semántica básica del documento HTML
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-20 |
| **¿De qué es la prueba?** | Revisar atributos semánticos mínimos del documento servido. |
| **¿Qué tipo de prueba es?** | Prueba de accesibilidad / usabilidad (análisis estático) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

El idioma del documento, el título, el doctype y el viewport son señales básicas para lectores de pantalla, motores de búsqueda y dispositivos móviles.

## 3. Objetivo

Verificar `lang`, `<title>`, `<!doctype html>`, `div#root` y `viewport`.

## 4. Descripción de la funcionalidad seleccionada

Plantilla `index.html` de Vite.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Análisis del HTML recibido en la prueba 02.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Respuesta HTML disponible. |
| **Datos de entrada** | Cuerpo de `GET /login`. |
| **Procedimiento** | 1. Extraer cada atributo/etiqueta con expresiones regulares.<br>2. Registrar valores.<br>3. Evaluar contra la expectativa. |
| **Resultado esperado** | `lang` coherente con el idioma de la interfaz (español), título descriptivo, doctype y viewport. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/login -> análisis del HTML` |

## 7. Evidencias

```text
doctype=True
lang="en"
title="laika-gestor"
root_div=True
viewport=True
Nota: la interfaz de la aplicación está en español.
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| `lang` coherente con el idioma de la interfaz (español), título descriptivo, doctype y viewport. | Todos los elementos presentes, pero `lang="en"` no coincide con el idioma real de la UI. | **FALLA** |

## 9. Conclusiones

Corregir `<html lang="es">` y usar un título más descriptivo (por ejemplo 'LaikaGestor - Inicio de sesión') mejora accesibilidad y SEO. El resto de la semántica mínima es correcta.
