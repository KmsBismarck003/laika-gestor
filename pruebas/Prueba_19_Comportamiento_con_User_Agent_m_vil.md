# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Comportamiento con User-Agent móvil
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-19 |
| **¿De qué es la prueba?** | Verificar que un dispositivo móvil reciba la misma aplicación y el viewport declarado. |
| **¿Qué tipo de prueba es?** | Prueba de compatibilidad (caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

La SPA debe servir el mismo HTML independientemente del User-Agent; la adaptación visual depende de CSS y de la meta etiqueta viewport.

## 3. Objetivo

Confirmar respuesta 200, HTML equivalente y presencia de `viewport`.

## 4. Descripción de la funcionalidad seleccionada

Entrega de la SPA sin discriminación por User-Agent.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente móvil -> Vercel -> mismo `index.html`.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Ninguna. |
| **Datos de entrada** | User-Agent de iPhone (iOS 18, Safari). |
| **Procedimiento** | 1. Enviar `GET /login` con UA móvil.<br>2. Comparar con la respuesta de escritorio.<br>3. Verificar `name="viewport"`. |
| **Resultado esperado** | Mismo HTML y `viewport` presente. |
| **Petición ejecutada** | `GET https://laikagestor.vercel.app/login -H 'User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 ...)'` |

## 7. Evidencias

```text
status=200
same_html=True
viewport_present=True
meta viewport: content="width=device-width, initial-scale=1.0"
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| Mismo HTML y `viewport` presente. | HTML idéntico al de escritorio y meta viewport presente. | **APROBADA** |

## 9. Conclusiones

No hay divergencia de contenido por User-Agent. La correcta visualización en móvil depende del CSS, no verificado en esta prueba por ausencia de navegador automatizado.
