# PORTADA

**Universidad:** Universidad Tecnológica del Valle de Toluca
**Carrera:** Ingeniería en Desarrollo y Gestión de Software
**Proyecto:** LaikaGestor
**Nombre de la práctica:** Tiempo de respuesta de la pantalla de login
**Integrantes:** [Espacio para nombre de integrantes]
**Asignatura:** Pruebas de Software
**Docente:** [Espacio para nombre de docente]
**Fecha:** 29 de Noviembre de 2026

---

## 1. Identificación de la prueba

| Campo | Dato |
|---|---|
| **ID** | PRB-16 |
| **¿De qué es la prueba?** | Medir la latencia de entrega del documento de login en condiciones normales. |
| **¿Qué tipo de prueba es?** | Prueba de rendimiento (carga, caja negra) |
| **¿Cuándo la hicieron?** | 29 de Noviembre de 2026, 21:30 h (UTC-6); equivalente al 30 de Noviembre de 2026, 03:30 UTC |
| **Sistema bajo prueba (SUT)** | `https://laikagestor.vercel.app` |
| **Ambiente** | Producción desplegada en Vercel, región `sfo1`. Cliente: Python 3.10.10 + `requests` 2.32.5 + `pytest` 9.2.0 |

## 2. Introducción

El tiempo de respuesta del edge influye en la percepción inicial. Se toman cinco muestras para evitar conclusiones basadas en un solo valor.

## 3. Objetivo

Obtener el promedio, mínimo y máximo de cinco peticiones a `/login`.

## 4. Descripción de la funcionalidad seleccionada

Entrega cacheada de `index.html`.

## 5. Identificación del flujo de información

`Cliente HTTP (Python requests) -> Red HTTPS -> Vercel Edge -> (SPA estatica en /assets) -> API /api -> respuesta JSON`

Cliente -> Vercel edge -> HTML.

## 6. Diseño y ejecución de la prueba

| Campo | Contenido |
|---|---|
| **Precondiciones** | Sin cambios en el despliegue durante la medición. |
| **Datos de entrada** | Cinco peticiones secuenciales `GET /login`. |
| **Procedimiento** | 1. Ejecutar cinco `GET` consecutivos.<br>2. Registrar `elapsed` de cada uno.<br>3. Calcular promedio, mínimo y máximo. |
| **Resultado esperado** | Promedio inferior a 200 ms y sin valores atípicos > 500 ms (criterio académico). |
| **Petición ejecutada** | `for i in 1..5: GET https://laikagestor.vercel.app/login` |

## 7. Evidencias

```text
samples_ms = [77.19, 76.55, 75.62, 75.46, 73.27]
avg_ms = 75.62
min_ms = 73.27
max_ms = 77.19
```

## 8. Resultados

| Resultado esperado | Resultado obtenido | Estado |
|---|---|---|
| Promedio inferior a 200 ms y sin valores atípicos > 500 ms (criterio académico). | Promedio 75.62 ms; rango 73.27-77.19 ms. | **APROBADA** |

## 9. Conclusiones

La latencia de red es estable y está muy por debajo del umbral definido. El costo real de carga está dominado por el bundle de 4.85 MB (prueba 08), no por el HTML.
