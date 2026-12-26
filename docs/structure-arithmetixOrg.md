# Roadmap de Aplicaciones: De Dinamáticas a Arithmetix

Este documento define el catálogo de aplicaciones que formarán parte de arithmetix.org. Detalla la clasificación, procedencia (migración de Dinamáticas o nuevo desarrollo) y unas notas de implementación.

1. Juegos Contra el Reloj (Con Clasificacion)

Enfocados en la agilidad mental y la resolución rápida. Cada juego tendrá modo contra reloj y modo aprendizaje sin tiempo. Utilizarán Supabase para el registro de puntuaciones y clasificacion (Hall of Fame) mediante una estructura relacional única.

🚀 Operaciones con Enteros (Cálculo Mental)

Origen: Migración de Dinamáticas.

Concepto: Retos rápidos de operaciones aritméticas básicas (sumas, restas, multiplicaciones y divisiones) con números enteros (positivos y negativos) para mejorar la velocidad y la soltura mental de los alumnos de secundaria.

Implementación: Componente React conectado con Supabase para guardar puntuaciones.

🚀 Resolución de Ecuaciones Simples (Cálculo Mental)

Origen: Migración de Dinamáticas.

Concepto: Rondas rápidas de ecuaciones de primer grado sencillas ($ax + b = c$) que el alumno debe resolver de cabeza para "afilar" la lógica algebraica sin usar lápiz y papel.

Implementación: Componente React.

🚀 Operaciones Combinadas (Orden de Prioridad)

Origen: Nuevo Desarrollo.

Concepto: El juego muestra una expresión aritmética larga. El alumno no escribe el resultado, sino que debe hacer clic sobre el operador matemático que se debe resolver en primer lugar según la jerarquía de operaciones (paréntesis, potencias, multiplicación/división, suma/resta). Ayuda a mecanizar la prioridad de operaciones de forma visual y lúdica.

Implementación: Componente React que maneja eventos de click rápidos en elementos de texto formateados.

🚀 Multer (Tablas de Multiplicar)

Origen: Migración de Dinamáticas.

Concepto: Miniretos gamificados para dominar las tablas de multiplicar de forma intuitiva, huyendo de la memorización plana e introduciendo velocidad de reacción.

Implementación: Componente React ligero.

2. Juegos en Solitario (Logica y Estrategia)

Juegos pausados que desafian la capacidad analitica del alumno. No requieren necesariamente clasificacion por tiempo, sino logica deductiva pura.

🧩 Muertos y Heridos (Picas y Fijas / Bulls and Cows)

Origen: Migración de Dinamáticas.

Concepto: Clásico juego de deducción numérica donde el alumno debe adivinar un número de 4 cifras oculto. Tras cada intento, el sistema le indica cuántos números ha colocado en la posición correcta ("muertos" o "fijas") y cuántos están en el número pero en posición incorrecta ("heridos" o "picas").

Implementación: Componente interactivo React con historial de intentos.

🧩 Arrow Code

Origen: Nuevo Desarrollo.

Concepto: Una evolución sofisticada y matemática de "Muertos y Heridos". Utiliza lógica de vectores o direcciones espaciales (flechas u orientaciones) en lugar de números planos para descifrar un patrón espacial oculto mediante pistas directas de posición y sentido.

Implementación: Componente React con elementos visuales en formato SVG nativo para evitar consumo de imágenes externas.

🧩 Soul Struggle

Origen: Nuevo Desarrollo.

Ruta Arithmetix propuesta: /juegos/soul-struggle

Concepto: Juego de tablero de reglas minimalistas diseñado por ti. Requiere lógica posicional y anticipación de movimientos sobre una cuadrícula con mecánicas abstractas de captura o bloqueo.

Implementación: Este juego ya está publicado y lo puedes ver aquí en https://santiagopozo.github.io/SoulStruggle/, ahora lo quiero incluir como parte de mi nueva web. Ya veremos cómo lo integramos (no forma parte de la primera fase)

3. Paso a paso Interactivo

Secciones didácticas destinadas al aprendizaje paso a paso de conceptos tradicionalmente "árgidos".

📖 La Tabla del 7

Origen: Migración de Dinamáticas.

Concepto: Guia paso a paso y reto especifico para asimilar una de las tablas de multiplicar con mayor tasa de error en primaria, usando refuerzo visual y trucos memoristicos espaciales.

Implementación: Flujo interactivo paso a paso guiado con transiciones fluidas.

4. Utilidades y Otras Aplicaciones

Herramientas interactivas auxiliares ideales para proyectar en el aula o utilizar como recursos de apoyo en juegos de rol/mesa educativos.

🛠️ Dados Virtuales

Origen: Migración de Dinamáticas.

Concepto: Generador aleatorio de dados personalizables. Permite al profesor elegir el número de dados y la cantidad de caras de los mismos ($D6, D8, D10, D12, D20, D100$) para usar en dinámicas de clase.

Implementación: Animación CSS pura con reactividad básica para el cálculo de sumas rápidas.

🛠️ Magia (Adivina el Número)

Origen: Migración de Dinamáticas.

Concepto: Truco matemático interactivo basado en álgebra y aritmética binaria donde la plataforma adivina el número pensado por el alumno tras realizar una serie de preguntas simples. Es una herramienta introductoria fantástica para romper el hielo en clases de secundaria y explicar el álgebra que sostiene el "truco".

Implementación: Componente React con condicionales simples.

🛠️ Mapa Interactivo de Números Primos

Origen: Migración de Dinamáticas.

Concepto: Visualización matemática de la distribución de los números primos. Permite explorar de forma gráfica y dinámica patrones sorprendentes en la recta numérica o en espirales de números (como la espiral de Ulam).

Implementación: Canvas dinámico interactivo en React o vanilla JS optimizado para el cálculo ágil de criba de Eratóstenes en memoria del cliente.

---

## Propuesta SEO de URLs (Bilingüe ES/EN)

Objetivo: mejorar indexación, CTR y comprensión semántica por parte de Google y otros motores, manteniendo una arquitectura clara para contenidos educativos interactivos.

### 1. Arquitectura de idioma recomendada

Se recomienda estrategia por subruta de idioma:

- Español (default): `/es/...`
- Inglés: `/en/...`

Ventajas:

- Señal geolingüística clara para SEO internacional.
- Gestión simple de `hreflang` y `canonical`.
- Escalable para futuros idiomas (`/fr`, `/pt`, etc.).

Regla operativa:

- Redirigir `/` a idioma preferido del navegador con fallback a `/es/`.
- Mantener slugs consistentes dentro de cada idioma y evitar mezclar idiomas en la misma ruta.

### 2. Estructura base de rutas públicas

Español:

- `/es/` (home)
- `/es/juegos/`
- `/es/paso-a-paso/`
- `/es/utilidades/`
- `/es/clasificacion/` (tabla general: todos los juegos)

Inglés:

- `/en/` (home)
- `/en/games/`
- `/en/step-by-step/`
- `/en/tools/`
- `/en/leaderboard/` (global leaderboard: all games)

### 3. Slugs propuestos por aplicación (ES/EN)

Juegos contra reloj (con modo aprendizaje):

- Operaciones con Enteros:
  - ES: `/es/juegos/operaciones-enteros`
  - EN: `/en/games/integer-operations`
- Resolución de Ecuaciones Simples:
  - ES: `/es/juegos/ecuaciones-simples`
  - EN: `/en/games/simple-equations`
- Operaciones Combinadas:
  - ES: `/es/juegos/orden-prioridad-operaciones`
  - EN: `/en/games/order-of-operations`
- Multer (Tablas de Multiplicar):
  - ES: `/es/juegos/tablas-multiplicar`
  - EN: `/en/games/multiplication-tables`

Juegos en solitario:

- Muertos y Heridos (Picas y Fijas / Bulls and Cows):
  - ES: `/es/juegos/muertos-heridos`
  - EN: `/en/games/bulls-and-cows`
- Arrow Code:
  - ES: `/es/juegos/arrow-code`
  - EN: `/en/games/arrow-code`

Juegos de tablero

- Soul Struggle:
  - ES: `/es/juegos/soul-struggle`
  - EN: `/en/games/soul-struggle`

Paso-a-paso / Step-by-step:

- La Tabla del 7:
  - ES: `/es/paso-a-paso/tabla-del-7`
  - EN: `/en/step-by-step/times-table-7`

Utilidades:

- Dados Virtuales:
  - ES: `/es/utilidades/dados-virtuales`
  - EN: `/en/tools/virtual-dice`
- Magia (Adivina el Numero):
  - ES: `/es/utilidades/adivina-numero`
  - EN: `/en/tools/guess-the-number`
- Mapa Interactivo de Numeros Primos:
  - ES: `/es/utilidades/mapa-numeros-primos`
  - EN: `/en/tools/prime-number-map`

Clasificacion por juego (colgando de cada juego):

- Operaciones con Enteros:
  - ES: `/es/juegos/operaciones-enteros/clasificacion`
  - EN: `/en/games/integer-operations/leaderboard`
- Resolución de Ecuaciones Simples:
  - ES: `/es/juegos/ecuaciones-simples/clasificacion`
  - EN: `/en/games/simple-equations/leaderboard`
- Operaciones Combinadas:
  - ES: `/es/juegos/orden-prioridad-operaciones/clasificacion`
  - EN: `/en/games/order-of-operations/leaderboard`
- Multer (Tablas de Multiplicar):
  - ES: `/es/juegos/tablas-multiplicar/clasificacion`
  - EN: `/en/games/multiplication-tables/leaderboard`
- Muertos y Heridos (Picas y Fijas / Bulls and Cows):
  - ES: `/es/juegos/muertos-heridos/clasificacion`
  - EN: `/en/games/bulls-and-cows/leaderboard`
- Arrow Code:
  - ES: `/es/juegos/arrow-code/clasificacion`
  - EN: `/en/games/arrow-code/leaderboard`
- Soul Struggle:
  - ES: `/es/juegos/soul-struggle/clasificacion`
  - EN: `/en/games/soul-struggle/leaderboard`

### 4. Reglas SEO on-page y de indexacion

Por cada URL indexable:

- `title` unico con keyword principal + marca (ejemplo: `Operaciones con enteros | Arithmetix`).
- `meta description` unica orientada a intencion educativa.
- `h1` alineado con la query principal de la ruta.
- `canonical` apuntando a la URL final de idioma actual.
- `hreflang` cruzado ES/EN y `x-default` para home.

Recomendacion de cobertura:

- Indexar landing, listados por categoria y fichas de juego.
- Evitar indexar pantallas transitorias (auth callback, estados de partida efimeros).

### 5. Canonical, hreflang y sitemap

Implementacion recomendada:

- Sitemap principal con todas las rutas ES/EN estables.
- `lastmod` en sitemaps para detectar actualizaciones de juegos y secciones paso-a-paso.
- `robots.txt` con referencia explicita al sitemap.

Patron hreflang por ficha:

- `es`: `https://arithmetix.org/es/juegos/operaciones-enteros`
- `en`: `https://arithmetix.org/en/games/integer-operations`
- `x-default`: `https://arithmetix.org/es/`

### 6. Criterios de naming para rendimiento SEO y marketing

- Slugs cortos, descriptivos y sin fechas/versiones.
- Evitar stopwords innecesarias.
- Mantener una sola URL canonica por recurso.
- No traducir nombres de marca propia cuando aporten identidad (`Arrow Code`, `Soul Struggle`).
- Revisar periodicamante Search Console para ajustar slugs segun consultas reales.

### 7. URL strategy para conversion (sin bloquear acceso publico)

Como el login es opcional (solo para guardar puntuaciones y clasificacion/leaderboard):

- Mantener URLs de juego publicas y jugables sin autenticacion.
- Colocar CTA secundario para registro (`Guardar puntuacion en la nube`).
- Separar claramente rutas de juego y rutas de cuenta:
  - `/es/cuenta/...` y `/en/account/...`
  - `/es/clasificacion/...` y `/en/leaderboard/...`

Convencion final de tablas:

- Tabla global (todos los juegos): `/es/clasificacion/` y `/en/leaderboard/`.
- Tabla por juego: `/es/juegos/<slug>/clasificacion` y `/en/games/<slug>/leaderboard`.

Esto permite captar trafico organico por contenido jugable y convertir despues a registro sin friccion inicial.
