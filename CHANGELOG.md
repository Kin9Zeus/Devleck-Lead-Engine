# Changelog

## v1.2.0 — 2026-11-30

### Nuevo producto: Claude × Revit Bridge
- **ClaudeRevitBridge** entra al catálogo (`claude-revit-bridge`): conecta Claude Code con Revit 2025/2026/2027 para modelar en lenguaje natural — viviendas y estructuras desde un prompt, planos y PDF a modelos 3D, familias paramétricas desde ficha técnica, foto o modelo 3D de Meshy AI, medidas exactas, texturas, informes BIM y auditorías. El mismo enfoque se ofrece para **AutoCAD y SketchUp**, con el alcance acordado con cada cliente.
- Se vende como **instalación + clases personalizadas de 5 días para todo el equipo**, a precio fijo por paquete: 1–3 personas USD 1.000, 4–10 USD 2.000 y 11–30 USD 3.000, con soporte mensual opcional (USD 250–900). Sin licencia del add-in; el software de diseño y la cuenta de Claude los paga el cliente.
- La guía de ventas incluye el plan día por día, demo gratis con el croquis o PDF del prospecto, ROI con fórmula, objeciones (calidad, confidencialidad, tiempo, riesgo de dañar el modelo) y banderas rojas: lo que está «en validación» (IFC/PDF, auditoría, choques) no se promete como listo.
- El prompt de prospección exige evidencia de que el negocio usa Revit, AutoCAD o SketchUp antes de recomendarlo.

### Nichos nuevos (31 en total)
- **Firmas de arquitectura y estudios de diseño** (61), **Estudios de diseño interior y exterior** (59), **Constructores y desarrolladores de vivienda** (58), **Fabricantes de producto de construcción y mobiliario** (57) y **Firmas de remodelación y diseño-construcción** (57), calibrados con la misma rúbrica y fuentes citadas (AIA/Deltek ABI, ASID, NAHB, Harvard JCHS, NBS).
- Ajustes sin perder datos: *Engineering firms* ahora apunta a ingeniería civil, estructural y MEP (la arquitectura tiene su propio nicho) y *Construction* y *Real estate* quedan con notas sobre cuándo encaja Revit Bridge (solo equipos BIM/VDC y desarrolladores, no agentes).
- Se quitaron las fechas de calibración de las fichas y del encabezado de Nichos: cada cifra conserva su fuente y periodo, pero la pantalla ya no muestra una fecha que pueda verse vieja.

### Prospectar en todos los nichos de un producto
- En **Prospectar**, al elegir un producto aparece la opción **★ Todos los nichos relacionados con el producto elegido**: una sola búsqueda reparte los leads entre los nichos donde encaja (más en los de mejor encaje, al menos 1 por nicho) y la vista previa muestra la cuota de cada uno. Funciona con cualquier producto del catálogo; los que aplican a todos los nichos usan los 12 de mayor potencial.
- Nuevo comando `node scripts/cli.mjs related <servicio> --count N` para el modo interactivo de Claude Code, y la API `GET /api/related-niches`.

### Interfaz y documentación
- Los chips con nombres largos de servicios se parten en varias líneas en vez de ensanchar la página.
- El modo demo incluye una firma de arquitectura de ejemplo (Northgate Architects).
- La guía PDF del equipo (22 páginas) explica ahora cómo eliminar leads, la búsqueda por nichos relacionados y el producto nuevo.

## v1.1.1 — 2026-11-07

### Eliminar leads
- Botón **Eliminar** (papelera) siempre visible en la ficha del lead, y **selección múltiple** en la lista de leads: marca filas o "Seleccionar los N de esta lista" y elimina de una vez (ideal para la pestaña "Cerrados sin venta").
- Confirmación clara, opción **Deshacer** tras eliminar y copia de seguridad previa en `workspace/backups/`.
- Por defecto el negocio eliminado **no vuelve a proponerse** en futuras búsquedas (se puede desmarcar en el diálogo). La IA recibe esos negocios en la lista de "ya conocidos".

### Interfaz
- **Embudo**: las columnas ya no se cortan a la derecha; se reparten en filas (3 por fila, 2 en tablet, 1 en móvil) y todas las etapas, incluida "Ganados", son visibles.
- **Notas del equipo** (Agenda): ahora es un panel que se abre y se cierra con un botón (cerrado por defecto, recuerda tu elección) y la agenda usa todo el ancho; con muchas notas el panel se desplaza por dentro.
- Revisión de responsividad en todas las pantallas (panel, agenda, cola, listas, ficha): sin desbordes horizontales desde 375 px hasta pantallas anchas.

### Servidor
- Validación del cuerpo de las peticiones (JSON no objeto → 400), ruta de archivos estáticos más estricta y retención de copias de seguridad separada (30 diarias + 20 recientes de otro tipo).

## v1.1.0 — 2026-11-07

### Embudo de ventas
- Los leads se separan en listas por etapa: Por contactar · En intento · Interesados · Reunión · Propuesta · Ganados · Cerrados sin venta.
- Nueva vista **Embudo** (tablero) con arrastrar y soltar para cambiar de etapa.
- **Cercanía al sí** (0–100%): combina la etapa, el nivel de interés que asigna el vendedor y la calidad del lead. Todas las listas se pueden ordenar por cercanía.
- **Nivel de interés** del lead (1 Frío → 5 Listo para cerrar), que se asigna desde la ficha o al registrar el resultado de una llamada.
- Nuevos resultados de llamada: "Propuesta enviada" y "Cerró — ganado".

### Tareas, seguimientos y notas
- **Próximos pasos** por lead, ordenados por prioridad: tareas sugeridas según el estado del lead (desaparecen solas al cumplirse) y tareas manuales con prioridad y fecha.
- Nueva vista **Agenda**: seguimientos y tareas vencidos, de hoy y de los próximos 7 días. Incluye un feed de notas del equipo.
- **Recordatorios** dentro de la app y, si los activas, en el escritorio. Contador rojo en el menú y en la pestaña del navegador cuando hay seguimientos vencidos.
- Programación rápida de seguimientos (+1 h, mañana 9:00, +3 días, +1 semana).
- **Notas visibles**: la última nota aparece en todas las listas y tarjetas, se pueden fijar arriba y la búsqueda incluye su texto.

### Datos manuales
- Agregar teléfonos, correos y personas (con notas) a cualquier lead, y editar los datos del negocio.
- Lo editado a mano queda marcado como "manual" y la IA nunca lo sobrescribe al volver a investigar el lead.

### Sistema de colores
- Colores consistentes para etapa, interés, cercanía, prioridad, urgencia del seguimiento y tier, con una **Guía de colores** integrada.

### Nichos
- **Potencial calibrado** para los 26 nichos con una rúbrica fija de seis dimensiones (crecimiento, dolor, capacidad de pago, encaje, tamaño de mercado, contactabilidad) y datos de mercado de EE. UU. citados.
- La prioridad (★) ahora se deriva del potencial. `/nichos` usa la misma rúbrica y el puntaje se calcula a partir de las dimensiones.

### Catálogo
- Precios ajustados a la realidad de un equipo senior en Colombia que vende a EE. UU., con mensualidades donde aplica.
- **Guía de ventas** en español para cada servicio: qué es, cómo funciona, ejemplo real, preguntas para calificar, cómo hablar del precio y glosario.
- Nuevo servicio: **AI Adoption Training & Coaching** (capacitación en IA para equipos y personas), aplicable a todos los nichos.

### Seguridad de los datos
- Al arrancar, los leads de versiones anteriores se migran sin perder información, y se guarda una copia diaria en `workspace/backups/`. Antes de cada actualización se hace una copia adicional.

### Otros
- Nuevo logo.
- Modo demo actualizado (`npm run demo`).

## v1.0.0 — 2026-10-07
- Primera versión: prospección con Claude Code, validación y puntaje de leads, cola de llamadas, inteligencia de nichos, catálogo y actualizaciones desde la app.
