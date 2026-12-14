// Contenido de la web. El agente `storytelling-coach` mantiene este archivo.
// Formato: mantener las mismas claves en cada objeto.

const FRAMEWORKS = [
  {
    id: "bluf",
    name: "BLUF — Bottom Line Up Front",
    when: "Correos y status a ejecutivos, escalamientos, cualquier mensaje donde el tiempo del lector es escaso.",
    steps: ["Conclusión o pedido en la primera línea", "2–3 razones o datos que lo sostienen", "Detalle / anexos para quien quiera profundizar", "Próximo paso con dueño y fecha"],
    bad: "Hola equipo, como saben desde hace semanas venimos revisando la plataforma de pagos, hicimos varias pruebas de carga y encontramos algunos temas con la base de datos que…",
    good: "Necesitamos aprobar 2 semanas extra antes de liberar Pagos v2. Las pruebas de carga muestran que a 3x el volumen de diciembre la base de datos se satura. Con el ajuste propuesto el riesgo baja a nivel aceptable. Pido decisión antes del viernes.",
  },
  {
    id: "scqa",
    name: "Pirámide de Minto (SCQA)",
    when: "Propuestas, documentos de decisión, presentaciones a comités. Cuando hay que razonar, no solo informar.",
    steps: ["Situación: lo que la audiencia ya acepta", "Complicación: lo que cambió o el problema", "Pregunta: la que surge naturalmente", "Respuesta: tu recomendación (y luego los argumentos agrupados)"],
    bad: "Quiero hablar de la deuda técnica del core. Tiene muchos módulos legados, el código es difícil, y además…",
    good: "S: El onboarding digital es nuestro canal de mayor crecimiento. C: Cada cambio regulatorio nos toma 6 semanas porque el módulo de validación es legado. Q: ¿Cómo respondemos más rápido sin frenar el roadmap? R: Invertir 1 sprint de cada 4 en reemplazar ese módulo; en 2 trimestres bajamos a 2 semanas.",
  },
  {
    id: "abt",
    name: "ABT — And, But, Therefore (Y, Pero, Por lo tanto)",
    when: "Abrir una reunión, un pitch de 30 segundos, el resumen de un documento.",
    steps: ["Y: contexto compartido (acuerdo)", "Pero: el conflicto o tensión", "Por lo tanto: la acción o propuesta"],
    bad: "Tenemos el sistema A y el sistema B y el C, y los tres hacen cosas parecidas y queremos ver qué hacer.",
    good: "Tenemos tres sistemas que calculan límites de crédito Y todos funcionan, PERO dan resultados distintos y auditoría ya lo observó, POR LO TANTO propongo unificar el cálculo en un solo servicio este trimestre.",
  },
  {
    id: "duarte",
    name: "Lo que es vs. lo que podría ser (Duarte)",
    when: "Vender una visión, una transformación, un cambio de arquitectura o de forma de trabajo.",
    steps: ["Muestra 'lo que es' (el dolor actual, concreto)", "Contrasta con 'lo que podría ser'", "Alterna varias veces para crear tensión", "Cierra con la 'nueva dicha': cómo se ve el éxito y el llamado a la acción"],
    bad: "Vamos a adoptar CI/CD porque es una buena práctica de la industria.",
    good: "Hoy un despliegue toma una ventana nocturna, 6 personas y una oración. Imaginen desplegar un martes a las 11 am sin que nadie lo note. Hoy un rollback toma horas; podría tomar un clic…",
  },
  {
    id: "star",
    name: "STAR — Situación, Tarea, Acción, Resultado",
    when: "Evaluación de desempeño, entrevistas, contar un logro a tu jefe, casos de éxito.",
    steps: ["Situación: contexto breve", "Tarea: tu responsabilidad", "Acción: lo que TÚ hiciste (verbos en primera persona)", "Resultado: impacto medible + aprendizaje"],
    bad: "El equipo migró los servicios a la nube y salió bien.",
    good: "S: 40 servicios en servidores fuera de soporte. T: Lideré técnicamente la migración sin afectar a clientes. A: Diseñé un plan por olas, automaticé pruebas de regresión y negocié ventanas con operaciones. R: 0 incidentes P1, 30% menos costo de infraestructura, y el método se adoptó en otros 2 equipos.",
  },
  {
    id: "spine",
    name: "Story Spine (columna narrativa)",
    when: "Historias para inspirar al equipo, kickoffs, retrospectivas, charlas internas.",
    steps: ["Había una vez…", "Todos los días…", "Hasta que un día…", "Por eso…", "Por eso…", "Hasta que finalmente…", "Y desde entonces…"],
    bad: "Hicimos una retro y salieron acciones de mejora.",
    good: "Todos los días el equipo apagaba incendios en producción. Hasta que un día un incidente nos tuvo 9 horas despiertos. Por eso empezamos a medir alertas útiles vs. ruido. Por eso eliminamos el 60% de las alertas. Hasta que finalmente pasamos un mes entero sin guardias nocturnas. Y desde entonces…",
  },
  {
    id: "golden",
    name: "Golden Circle — Por qué, Cómo, Qué (Sinek)",
    when: "Comunicar visión, propósito de un proyecto, motivar a un equipo ante un cambio.",
    steps: ["Por qué: el propósito o creencia", "Cómo: el enfoque distintivo", "Qué: el entregable concreto"],
    bad: "Este trimestre vamos a implementar observabilidad con trazas distribuidas.",
    good: "Creemos que un cliente nunca debería enterarse de un problema antes que nosotros. Por eso vamos a ver cada transacción de punta a punta. Este trimestre implementamos trazas distribuidas en los 5 servicios de pagos.",
  },
  {
    id: "data",
    name: "Storytelling con datos",
    when: "Dashboards, métricas de equipo, reportes de capacidad, KPIs a ejecutivos.",
    steps: ["Un mensaje por gráfico, escrito como título ('La latencia se duplicó tras el release 4.2')", "Contexto: comparado con qué (meta, mes anterior, industria)", "Quita ruido visual; resalta solo lo importante", "Termina con la implicación y la acción"],
    bad: "Gráfico titulado 'Latencia p95 (ms) – enero a junio' con 8 líneas de colores.",
    good: "Título: 'Desde el release 4.2, 1 de cada 10 pagos tarda más de 2 s'. Una línea resaltada, la meta marcada, y abajo: 'Propuesta: revertir el cambio de pool de conexiones esta semana'.",
  },
];

// Escenarios para practicar. `fw` = id del marco sugerido; `time` = segundos sugeridos (0 = escrito).
// El escenario "real" sirve para registrar una comunicación real del trabajo (cuenta distinto en Progreso).
const SCENARIOS = [
  { id: "real", title: "Situación real de esta semana", fw: "bluf", time: 0, audience: "La audiencia real", prompt: "Registra una comunicación que hiciste de verdad (correo, reunión, presentación). Pega o resume lo que dijiste, elige el marco que usaste y evalúate con honestidad.", kind: "real" },
  { id: "s1", title: "Pedir headcount", fw: "scqa", time: 120, audience: "Tu jefe y su director", prompt: "Tu equipo lleva 3 trimestres con más demanda que capacidad. Necesitas 2 ingenieros más. Arma el argumento en 2 minutos." },
  { id: "s2", title: "Status a un ejecutivo", fw: "bluf", time: 0, audience: "VP de negocio (lee en el celular)", prompt: "El proyecto va 3 semanas atrasado por una dependencia de otro equipo. Escribe el correo de status (máx. 6 líneas)." },
  { id: "s3", title: "Explicar un incidente", fw: "bluf", time: 90, audience: "Comité de riesgo operacional", prompt: "Ayer la app móvil no permitió transferencias durante 40 minutos. Explica qué pasó, el impacto y qué cambia, sin culpar a nadie." },
  { id: "s4", title: "Defender deuda técnica", fw: "duarte", time: 120, audience: "Product owner que quiere solo features", prompt: "Convence de dedicar un 20% del próximo trimestre a deuda técnica, en lenguaje de negocio." },
  { id: "s5", title: "Elevator pitch del equipo", fw: "abt", time: 30, audience: "Un director que conoces en el ascensor", prompt: "¿Qué hace tu equipo y por qué importa al banco? 30 segundos." },
  { id: "s6", title: "Logro para la evaluación", fw: "star", time: 0, audience: "Tu jefe, para la evaluación de desempeño", prompt: "Escribe tu logro técnico más importante de este año en formato STAR, con resultado medible." },
  { id: "s7", title: "Anunciar un cambio al equipo", fw: "golden", time: 90, audience: "Tu equipo de ingeniería", prompt: "A partir del próximo mes se adopta un nuevo proceso de code review obligatorio por cumplimiento. Anúncialo de forma que el equipo entienda el porqué." },
  { id: "s8", title: "Decisión de arquitectura", fw: "scqa", time: 0, audience: "Arquitectura empresarial y seguridad", prompt: "Recomienda entre dos opciones (p. ej. evento asíncrono vs. API síncrona) para una integración. Escribe el resumen ejecutivo del documento (1 párrafo)." },
  { id: "s9", title: "Contar la historia de un dato", fw: "data", time: 60, audience: "Reunión mensual de gerencia", prompt: "La tasa de despliegues fallidos bajó de 18% a 5% en 6 meses. Cuenta esa historia con un título de gráfico y 3 frases." },
  { id: "s10", title: "Decir que no", fw: "abt", time: 60, audience: "Un gerente de otra área con un pedido urgente", prompt: "Te piden una funcionalidad para la próxima semana que pondría en riesgo un release regulatorio. Di que no, proponiendo una alternativa." },
  { id: "s11", title: "Kickoff de proyecto", fw: "spine", time: 120, audience: "Equipo y stakeholders, primer día", prompt: "Abre el kickoff de un proyecto de modernización contando por qué existe, como una historia." },
  { id: "s12", title: "Presentarte en una reunión", fw: "abt", time: 20, audience: "Una reunión con áreas que no te conocen", prompt: "Preséntate en 20 segundos: quién eres, qué aportas a esta reunión." },
];

// Ejercicios rápidos de técnica (5–10 min) para hacer a diario.
const EXERCISES = [
  { id: "e1", title: "Una frase", desc: "Resume tu proyecto actual en una sola frase de menos de 20 palabras que tu abuela entendería." },
  { id: "e2", title: "¿Y eso qué?", desc: "Toma un dato técnico (ej. 'bajamos latencia p99 a 200 ms') y pregúntate '¿y eso qué?' 3 veces hasta llegar al impacto en cliente o negocio." },
  { id: "e3", title: "Quita el 30%", desc: "Toma el último correo largo que enviaste y reescríbelo con 30% menos palabras sin perder el mensaje." },
  { id: "e4", title: "Título que dice algo", desc: "Reescribe los títulos de tu última presentación como frases con conclusión ('X subió 20% por Y') en vez de temas ('Métricas Q3')." },
  { id: "e5", title: "Analogía", desc: "Explica un concepto técnico (API, caché, deuda técnica, microservicios) con una analogía cotidiana en 3 frases." },
  { id: "e6", title: "Grábate", desc: "Graba 60 s explicando tu semana. Escúchate: cuenta las muletillas ('eh', 'o sea', 'básicamente') y el primer momento en que se entiende tu punto." },
  { id: "e7", title: "Banco de historias", desc: "Anota una anécdota del día (un problema, una conversación, un error) en el diario. En 3 meses tendrás material para cualquier presentación." },
  { id: "e8", title: "La pregunta difícil", desc: "Piensa la peor pregunta que te podrían hacer en tu próxima reunión y escribe una respuesta de 3 frases: reconoce, responde, redirige." },
];

const RUBRIC = [
  { id: "claridad", label: "Claridad del mensaje", hint: "¿Se entiende el punto central en los primeros 10 segundos?" },
  { id: "audiencia", label: "Foco en la audiencia", hint: "¿Habla de lo que le importa a quien escucha, en su lenguaje?" },
  { id: "estructura", label: "Estructura", hint: "¿Sigue un marco claro, con inicio, tensión y cierre?" },
  { id: "evidencia", label: "Datos y evidencia", hint: "¿Hay números, ejemplos o historias concretas que lo sostengan?" },
  { id: "accion", label: "Llamado a la acción", hint: "¿Queda claro qué se pide, a quién y para cuándo?" },
  { id: "brevedad", label: "Brevedad", hint: "¿Sobra algo? ¿Cabe en el tiempo?" },
];

// Referencias. type: libro | charla | artículo | podcast | sitio. fresh: publicado en los últimos 12 meses.
const REFERENCES = [
  { title: "Resonate", author: "Nancy Duarte", year: 2010, type: "libro", tags: ["presentaciones", "visión"], note: "El origen de 'lo que es vs. lo que podría ser'. Base para presentaciones que convencen.", url: "https://www.duarte.com/resources/books/resonate/" },
  { title: "DataStory", author: "Nancy Duarte", year: 2019, type: "libro", tags: ["datos"], note: "Cómo convertir métricas en historias que llevan a la acción. Muy útil para reportes a gerencia.", url: "" },
  { title: "Storytelling with Data", author: "Cole Nussbaumer Knaflic", year: 2015, type: "libro", tags: ["datos", "visualización"], note: "El manual práctico para gráficos claros. El sitio tiene retos mensuales gratuitos.", url: "https://www.storytellingwithdata.com" },
  { title: "The Pyramid Principle", author: "Barbara Minto", year: 1987, type: "libro", tags: ["ejecutivos", "escritura"], note: "SCQA y la pirámide: el estándar de consultoras para comunicar a ejecutivos.", url: "" },
  { title: "Smart Brevity", author: "Jim VandeHei, Mike Allen, Roy Schwartz", year: 2022, type: "libro", tags: ["escritura", "ejecutivos"], note: "Escribir corto y con jerarquía. Ideal para correos y status.", url: "" },
  { title: "Writing for Busy Readers", author: "Todd Rogers, Jessica Lasky-Fink", year: 2023, type: "libro", tags: ["escritura"], note: "Seis principios basados en investigación para que te lean y respondan.", url: "" },
  { title: "Made to Stick", author: "Chip Heath, Dan Heath", year: 2007, type: "libro", tags: ["mensajes"], note: "Por qué algunas ideas se recuerdan: modelo SUCCESs (simple, inesperado, concreto, creíble, emocional, historias).", url: "" },
  { title: "Houston, We Have a Narrative", author: "Randy Olson", year: 2015, type: "libro", tags: ["estructura"], note: "El marco ABT explicado por un científico convertido en cineasta.", url: "" },
  { title: "Storyworthy", author: "Matthew Dicks", year: 2018, type: "libro", tags: ["historias personales"], note: "Cómo encontrar y contar historias personales. Origen del ejercicio 'Homework for Life' (banco de historias).", url: "" },
  { title: "Think Faster, Talk Smarter", author: "Matt Abrahams", year: 2023, type: "libro", tags: ["improvisación", "reuniones"], note: "Hablar bien sin preparación: preguntas difíciles, reuniones, small talk.", url: "" },
  { title: "The Staff Engineer's Path", author: "Tanya Reilly", year: 2022, type: "libro", tags: ["liderazgo técnico"], note: "Liderazgo técnico sin ser manager; incluye cómo influir, escribir y alinear a la organización.", url: "" },
  { title: "Staff Engineer: Leadership beyond the management track", author: "Will Larson", year: 2021, type: "libro", tags: ["liderazgo técnico"], note: "Cómo los líderes técnicos ganan influencia; mucho sobre escribir estrategia.", url: "https://staffeng.com" },
  { title: "Working Backwards", author: "Colin Bryar, Bill Carr", year: 2021, type: "libro", tags: ["escritura", "decisiones"], note: "Los memos narrativos de 6 páginas y el PR/FAQ de Amazon.", url: "" },
  { title: "The secret structure of great talks", author: "Nancy Duarte (TEDx)", year: 2011, type: "charla", tags: ["presentaciones"], note: "18 minutos que explican la estructura de los grandes discursos.", url: "https://www.ted.com/talks/nancy_duarte_the_secret_structure_of_great_talks" },
  { title: "How great leaders inspire action", author: "Simon Sinek (TEDx)", year: 2009, type: "charla", tags: ["visión", "liderazgo"], note: "El Golden Circle: empezar por el porqué.", url: "https://www.ted.com/talks/simon_sinek_how_great_leaders_inspire_action" },
  { title: "How to speak so that people want to listen", author: "Julian Treasure (TED)", year: 2013, type: "charla", tags: ["voz", "oratoria"], note: "Voz, ritmo y hábitos que restan credibilidad.", url: "https://www.ted.com/talks/julian_treasure_how_to_speak_so_that_people_want_to_listen" },
  { title: "TED's secret to great public speaking", author: "Chris Anderson (TED)", year: 2016, type: "charla", tags: ["presentaciones"], note: "Una sola idea, bien construida, regalada a la audiencia.", url: "https://www.ted.com/talks/chris_anderson_ted_s_secret_to_great_public_speaking" },
  { title: "Storytelling That Moves People", author: "Robert McKee (Harvard Business Review)", year: 2003, type: "artículo", tags: ["liderazgo"], note: "Por qué los líderes deben persuadir con historias y no solo con diapositivas.", url: "https://hbr.org/2003/06/storytelling-that-moves-people" },
  { title: "Design Docs at Google", author: "Malte Ubl", year: 2020, type: "artículo", tags: ["escritura técnica", "decisiones"], note: "Cómo escribir documentos de diseño que generan alineación.", url: "https://www.industrialempathy.com/posts/design-docs-at-google/" },
  { title: "Postmortem Culture: Learning from Failure", author: "Google SRE Book", year: 2016, type: "artículo", tags: ["incidentes"], note: "Comunicar incidentes sin culpables. Referencia directa para comités de riesgo.", url: "https://sre.google/sre-book/postmortem-culture/" },
  { title: "Irrational Exuberance (blog)", author: "Will Larson", year: 2026, type: "sitio", tags: ["liderazgo técnico", "escritura"], note: "Blog activo sobre estrategia de ingeniería y cómo escribirla.", url: "https://lethain.com" },
  { title: "Think Fast, Talk Smart (podcast)", author: "Matt Abrahams, Stanford GSB", year: 2026, type: "podcast", tags: ["comunicación", "reuniones"], note: "Episodios cortos semanales sobre comunicación en el trabajo.", url: "https://www.gsb.stanford.edu/business-podcasts/think-fast-talk-smart" },
  { title: "The Moth", author: "The Moth", year: 2026, type: "podcast", tags: ["historias personales"], note: "Historias reales contadas en vivo, sin notas. Escúchalo para el ritmo y la estructura.", url: "https://themoth.org" },
];

// Plan de 12 semanas (20–30 min/día + 1 práctica real por semana).
const PLAN = [
  { week: 1, focus: "Diagnóstico", goal: "Grábate presentando tu proyecto 2 min. Pide a tu jefe: '¿qué es lo que más debo mejorar al comunicar?'. Anótalo." },
  { week: 2, focus: "BLUF", goal: "Todos tus correos de status de la semana empiezan con la conclusión o el pedido." },
  { week: 3, focus: "Audiencia", goal: "Antes de cada reunión escribe: ¿quién está?, ¿qué le importa?, ¿qué quiero que haga?" },
  { week: 4, focus: "Técnico → negocio", goal: "Ejercicio '¿Y eso qué?' diario. Presenta un tema técnico a alguien de negocio." },
  { week: 5, focus: "SCQA", goal: "Escribe una propuesta real (1 página) con SCQA y pide feedback." },
  { week: 6, focus: "Datos", goal: "Rehaz un gráfico o dashboard de tu equipo con título-conclusión y un solo mensaje." },
  { week: 7, focus: "Historias personales", goal: "Banco de historias diario. Abre una reunión de equipo con una anécdota breve." },
  { week: 8, focus: "Visión", goal: "Presenta la visión de tu equipo para el próximo trimestre con 'lo que es vs. lo que podría ser'." },
  { week: 9, focus: "Preguntas difíciles", goal: "Prepara las 3 peores preguntas para tu próxima presentación y practica las respuestas." },
  { week: 10, focus: "Voz y presencia", goal: "Grábate de nuevo. Compara con la semana 1: muletillas, ritmo, pausas." },
  { week: 11, focus: "Logros (STAR)", goal: "Escribe tus 3 logros del año en STAR para la evaluación de desempeño." },
  { week: 12, focus: "Cierre", goal: "Presentación real a tu jefe o a gerencia. Pide feedback y compara con el diagnóstico." },
];
