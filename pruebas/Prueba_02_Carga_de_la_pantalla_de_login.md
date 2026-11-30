# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Carga de la pantalla de login
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-02 |
| **¿De qué es la prueba?** | Comprobar que la ruta `/login` entregue la aplicación y referencie el bundle principal. |
| **¿Qué tipo de prueba es?** | Prueba funcional (caja negra, nivel sistema) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

`/login` es el punto de entrada indicado por el usuario. La ruta debe responder con el mismo `index.html` y cargar el script `index-*.js` que monta el formulario.

## 3. Objetivo

Verificar HTTP 200 en `/login` y presencia del bundle en el HTML.

## 4. Descripción de la funcionalidad seleccionada

Ruta de autenticación de la SPA; el render del formulario ocurre en el navegador a partir del bundle.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel -> `index.html` -> `<script type=module src=/assets/index-*.js>`.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Prueba 01 aprobada. |
| **Datos de entrada** | `https://laikagestor.vercel.app/login`. |
| **Procedimiento** | 1. `GET /login`.<br>2. Extraer las etiquetas `<script>` y `<link>`.<br>3. Validar título y `div#root`. |
| **Resultado esperado** | HTTP 200, título `laika-gestor`, script `/assets/index-*.js`, `id="root"`. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/login` |

## 7. Evidencias

```text
status=200
<title>laika-gestor</title>
<script type="module" crossorigin src="/assets/index-DNKFwNBA.js"></script>
<div id="root"></div>
elapsed_ms=73.07
Last-Modified: Mon, 30 Nov 2026 03:05:44 GMT
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| HTTP 200, título `laika-gestor`, script `/assets/index-*.js`, `id="root"`. | HTTP 200; título `laika-gestor`; bundle `index-DNKFwNBA.js`; `root` presente; 73.07 ms. | **APROBADA** |

## 9. Conclusiones

La pantalla de login se entrega correctamente. El contenido real del formulario se verifica en la prueba 08 (análisis del bundle).
