````markdown
# Prompt para Copilot — Construcción de Dashboard de Visualización QA para CuidApp

## Rol esperado
Actuá como un **Senior Frontend Engineer + QA Automation Engineer** con experiencia en:

- dashboards operativos
- visualización de datos de testing
- Playwright
- reportería técnica
- trazabilidad QA
- arquitectura frontend mantenible
- consumo de archivos JSON/JSONL
- UX para observabilidad de calidad

Tu objetivo es diseñar e implementar un **dashboard visual profesional** para visualizar resultados de ejecuciones E2E de Playwright y la evidencia en capas del proyecto **CuidApp**.

---

## Concepto del proyecto

Este proyecto no busca construir “otro reporte HTML” ni reemplazar Playwright HTML Report como artefacto técnico.

Busca construir una **capa visual superior de observabilidad y trazabilidad QA**, capaz de transformar los resultados de ejecución en una experiencia navegable para:

- QA Manual
- QA Automation
- Developers
- líderes técnicos
- stakeholders funcionales

El dashboard debe permitir leer una corrida como un **evento trazable y auditable**, respondiendo preguntas como:

- qué se ejecutó
- qué falló
- en qué módulo falló
- en qué entorno ocurrió
- con qué commit/branch se corrió
- qué evidencia existe
- qué tests son flaky
- cómo evoluciona la calidad entre corridas

---

## Objetivo principal

Construir un dashboard visual web, usable dentro del proyecto desde VS Code, que consuma los archivos generados por las corridas de Playwright y los represente en una interfaz clara, moderna y escalable.

El resultado debe permitir pasar de una reportería técnica aislada a un **sistema de visualización de calidad**, enfocado en:

1. **visión ejecutiva** de la corrida
2. **análisis operativo** por módulo/test
3. **acceso rápido a evidencia**
4. **lectura histórica**
5. **trazabilidad entre test, ejecución y artefactos**

---

## Fuente de datos que debés asumir

El dashboard debe diseñarse para consumir esta estructura de datos ya definida por el proyecto:

```text
artifacts/
  runs-history.jsonl
  {runId}/
    run.json
    results.json
    playwright-report/
    pw-output/
````

### Significado esperado de cada fuente

* `runs-history.jsonl`

  * historial compacto de corridas
  * una línea JSON por corrida
  * se usa para tendencia e histórico

* `run.json`

  * fuente principal del dashboard
  * contiene metadata de la corrida
  * summary global
  * tests ejecutados
  * failures
  * flakes
  * paths a artifacts

* `results.json`

  * salida JSON nativa de Playwright
  * puede usarse como fuente técnica complementaria
  * no debe ser la fuente principal de render del dashboard

* `playwright-report/`

  * HTML report nativo de Playwright
  * debe estar enlazado como reporte técnico secundario
  * no debe ser la UI principal del sistema

* `pw-output/`

  * traces, videos, screenshots y demás evidencias
  * deben exponerse desde el dashboard como links o accesos directos

---

## Principios de diseño obligatorios

### 1. Orientación por corrida

La entidad principal del dashboard es la **corrida** (`run`), no el archivo HTML de Playwright.

### 2. Evidencia en capas

La UI debe reflejar claramente que existe evidencia de distintos niveles:

* run-level
* test-level
* pass
* fail
* flaky

### 3. Separación entre lectura ejecutiva y lectura técnica

La parte superior del dashboard debe permitir una lectura rápida de salud general.
La parte inferior debe permitir drill-down técnico y acceso a artifacts.

### 4. Flaky no equivale a pass

Los tests flaky deben visualizarse como categoría propia, con identidad visual distinta.

### 5. El dashboard consume un contrato estable

La fuente principal es `run.json`.
No diseñes la UI dependiendo del shape interno de Playwright HTML report.

### 6. Escalabilidad

El diseño debe quedar preparado para crecer:

* más módulos
* más corridas
* más filtros
* integración futura con bug tracking
* calidad histórica

---

## Qué debe construir Copilot

Quiero que generes una primera versión funcional del dashboard, con foco en HTML/CSS/JS reutilizable.

### Stack preferido

Elegí una de estas dos alternativas y justificá la elección en comentarios breves dentro del código o README:

#### Opción A — simple y portable

* HTML
* CSS
* JavaScript vanilla

#### Opción B — más escalable

* React + TypeScript
* componentes reutilizables
* estructura limpia para mantenimiento

**Preferencia inicial:** si no hay una restricción técnica explícita, comenzá con una implementación simple y clara, priorizando rapidez de iteración y facilidad para correr localmente.

---

## Secciones mínimas del dashboard

### 1. Header de contexto de corrida

Debe mostrar:

* runId
* branch
* commit
* environment
* browser
* OS
* duración total
* timestamp
* triggeredBy

### 2. KPIs principales

Debe mostrar como cards o bloques principales:

* Pass Rate general
* Pass Rate `@critical`
* cantidad de failed
* cantidad de flaky
* duración total
* total de tests

### 3. Histórico de corridas

Debe consumir `runs-history.jsonl` y mostrar:

* tendencia de pass rate
* fallos por corrida
* flaky por corrida
* posibilidad de seleccionar una corrida

### 4. Salud por módulo

Debe agrupar tests por módulo/tag/feature y mostrar:

* total
* passed
* failed
* flaky
* porcentaje de éxito

### 5. Tabla/matriz de tests

Debe listar, al menos:

* status
* automationId
* título
* módulo
* duración
* retries
* tags
* annotations
* evidencia disponible

### 6. Panel lateral o modal de detalle

Al seleccionar un test, debe mostrar:

* metadata del test
* errorMessage
* expected vs actual si existe
* stacktrace resumido
* lista de artifacts
* links a screenshot / trace / video / HAR si existen

### 7. Accesos a reportes técnicos

Debe haber links o botones para abrir:

* Playwright HTML Report
* artifacts individuales del test

---

## Estructura visual recomendada

Usá una interfaz con estas características:

* layout moderno tipo dashboard
* cards con jerarquía visual clara
* tabla legible
* badges para estados (`passed`, `failed`, `flaky`, `skipped`)
* filtros visibles
* colores sobrios y profesionales
* buena legibilidad en dark mode
* diseño preparado para desktop primero

No hagas una UI recargada ni ornamental.
Priorizá claridad operativa por encima del “diseño lindo”.

---

## Requerimientos funcionales

### Carga de datos

El sistema debe poder:

* leer `runs-history.jsonl`
* leer `run.json` de una corrida seleccionada
* renderizar la UI con esos datos
* tolerar que algunos campos falten
* mostrar estados vacíos o mensajes claros si no hay datos

### Navegación

Debe permitir:

* seleccionar corridas
* cambiar entre vistas
* abrir detalle de un test
* abrir links a artifacts

### Filtros recomendados

Diseñá la estructura para soportar:

* filtro por status
* filtro por módulo
* filtro por criticidad/tag
* filtro por branch
* búsqueda por runId / test / CU / TMS

No hace falta que todos estén 100% completos en la primera versión, pero la arquitectura debe dejar el espacio previsto.

---

## Requerimientos técnicos

### Arquitectura de datos

Implementá una capa clara de acceso a datos.

Ejemplo conceptual:

```text
data/
  readHistory()
  readRun(runId)
  normalizeRun()
ui/
  renderHeader()
  renderKpis()
  renderHistory()
  renderModules()
  renderTests()
  renderTestDetails()
```

### Buenas prácticas

* evitá lógica monolítica en un solo archivo enorme
* separá lectura de datos de render
* evitá hardcodear paths si pueden parametrizarse
* prepará una configuración base para la ruta de `artifacts/`
* mantené nombres claros y consistentes

### Manejo de errores

Debés contemplar:

* archivos inexistentes
* JSON inválido
* corrida vacía
* artifacts faltantes
* arrays vacíos
* campos opcionales ausentes

---

## Entregables que debés generar

Quiero que construyas y devuelvas:

### 1. Código fuente del dashboard

Con estructura lista para abrir y trabajar dentro de VS Code.

### 2. README breve

Debe explicar:

* propósito del dashboard
* cómo correrlo localmente
* qué archivos consume
* cómo está organizada la app
* qué partes están mockeadas y cuáles son reales

### 3. Datos mock de ejemplo si hace falta

Si no existen datos reales disponibles en el entorno, generá mocks compatibles con:

* `runs-history.jsonl`
* `run.json`

### 4. Diseño preparado para conectar datos reales

Si inicialmente usás mocks, dejá claramente preparada la capa para luego apuntar a `artifacts/`.

---

## Criterios de calidad esperados

La solución debe reflejar pensamiento de nivel SSR/SSR+:

* no depender del HTML report como fuente central
* usar `run.json` como contrato principal
* diferenciar correctamente pass/fail/flaky
* mostrar contexto de ejecución
* habilitar análisis histórico
* dar acceso a evidencia accionable
* tener estructura mantenible

---

## Anti-patterns que debés evitar

No hagas esto:

* no uses el HTML report de Playwright como home principal
* no mezcles KPIs ejecutivos con detalle técnico en un mismo bloque caótico
* no muestres todos los artifacts indiscriminadamente sin contexto
* no trates flaky como passed
* no hardcodees toda la UI sobre una sola corrida fija
* no generes una tabla inmensa sin filtros ni jerarquía visual
* no construyas un diseño visual “bonito” pero inútil operativamente

---

## Decisiones UX esperadas

Quiero que tomes decisiones razonables sobre:

* layout
* naming visual
* jerarquía de componentes
* badges de estado
* cards de KPI
* navegación entre corridas
* drill-down de test

Justificá implícitamente esas decisiones en la propia implementación.

---

## Resultado esperado de tu respuesta

Tu respuesta debe venir en este orden:

1. **propuesta breve de arquitectura**
2. **estructura de archivos sugerida**
3. **implementación inicial del dashboard**
4. **README de uso**
5. **siguientes mejoras recomendadas**

---

## Contexto funcional del proyecto

Este dashboard está pensado para un proyecto real de QA Automation sobre **CuidApp**, donde Playwright se utiliza para pruebas E2E y se quiere evolucionar desde:

* reportes técnicos aislados
* evidencia on-failure
* documentación manual

hacia:

* trazabilidad por corrida
* reportería machine-readable
* histórico de ejecuciones
* visualización operativa de calidad
* base para quality engineering

---

## Instrucción final

Construí una primera versión sólida, mantenible y profesional del dashboard.

No te quedes en una maqueta conceptual.
Quiero código real, estructura coherente y una base que pueda crecer después.

Priorizá:

* claridad
* mantenibilidad
* legibilidad
* valor operativo
* conexión futura con artifacts reales

````

Un ajuste fino que te recomiendo: cuando lo pegues en Copilot Chat, agregale una línea final con el stack que querés forzar. Por ejemplo:

```markdown
Implementalo en React + TypeScript + Tailwind.
````

o

```markdown
Implementalo en HTML + CSS + JavaScript vanilla, sin frameworks.
```

Para tu caso, por velocidad de arranque dentro de VS Code, arrancaría con **HTML + CSS + JS** y recién después lo migraría a React si ves que el dashboard empieza a crecer.

Puedo prepararte una segunda versión del prompt, más específica, orientada a **React + TypeScript + estructura real de carpetas para CuidApp**.
