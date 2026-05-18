# Recipia Chef — Plan de Implementación (v2)

> **Stack**: Next.js 16 (App Router) + TypeScript + Tailwind v4 + Supabase + shadcn/ui
> **Idioma**: Español
> **Monetización**: Gratis (por ahora)
> **Prioridad actual**: Completar MVP Core (CRUD + Feed + Perfil)

---

## Estado Actual

| Capa | Estado | Observaciones |
|------|--------|---------------|
| Auth (login/registro/recuperar/reset/OAuth) | Completo | 5 Server Actions + Zod + proxy middleware |
| Design System (OKLCH tokens, 3 temas) | Completo | Light/Dark/Cook Mode |
| shadcn/ui | 21 componentes | new-york style |
| Feature components | 4 hechos | RecipeCard, LevelBadge, AIBadge, BottomNav |
| Supabase clientes + tipos | Completo | Server + Browser clients, DB types generados |
| DB Schema | 7 tablas | profiles, recipes, ingredients, steps, collections, collection_recipes, ai_generations |
| SQL Migrations | 1 archivo | Solo AI features + storage policies |
| **Recipe CRUD** | **No existe** | Sin Server Actions, sin formulario, sin validaciones |
| **Páginas de recetas** | **No existen** | /explorar, /receta/[id], /nueva-receta sin crear |
| **Upload imágenes** | **No existe** | Sin pipeline de subida ni compresión |
| **Seed data** | **No existe** | BD vacía de recetas |
| **Calculadora porciones** | **No existe** | Componente no implementado |
| **Perfil de usuario** | **No existe** | /perfil sin crear |
| **Error/404/Loading** | **No existen** | Solo hay layout raíz |

---

## Esquema de BD — Gaps detectados

La tabla `recipes` actual no tiene:

| Columna faltante | Tipo | Propósito |
|------------------|------|-----------|
| `image_url` | text | Foto principal de la receta |
| `difficulty` | text | `'facil'` / `'medio'` / `'dificil'` |
| `video_url` | text | Video YouTube embebido |

La tabla `steps` no tiene:

| Columna faltante | Tipo | Propósito |
|------------------|------|-----------|
| `image_url` | text | Foto por paso |

**Acción**: Crear migración SQL que añada estas columnas.

---

## Phase 0: Prerequisites (Bug Fixes + Foundation)

> **Objetivo**: Corregir bugs críticos y preparar la base antes de implementar features

### 0.0 — OpenCode Config ✅ DONE

**Estado**: Completado — `opencode.jsonc` ya configurado con `docs/rules/` y 3 archivos de reglas.

### 0.1 — Fix Auth Callback Cookie Bug 🐛

**Archivo**: `src/app/auth/callback/route.ts` (líneas ~22-28)

**Problema**: `setAll` solo escribe cookies en el objeto `request`, no en la respuesta. El `NextResponse.redirect()` no lleva las cookies, por lo que la sesión no se establece correctamente tras OAuth.

**Solución**: Usar el mismo patrón de `proxy.ts`:
```typescript
const supabaseResponse = NextResponse.redirect(requestUrl);
for (const { name, value, options } of cookiesToSet) {
  supabaseResponse.cookies.set(name, value, options);
}
return supabaseResponse;
```

**Validación**: Login con OAuth (Google/GitHub) → sesión persiste correctamente.

### 0.2 — Create Middleware (Wire Up proxy.ts) 🐛

**Archivo**: `src/middleware.ts` (nuevo)

**Problema**: `src/proxy.ts` exporta `proxy()` y `config` pero no hay middleware que lo llame. La sesión de Supabase no se refresca en cada request.

**Solución**: Crear `src/middleware.ts` que importe y ejecute el proxy:
```typescript
import { proxy, config } from "@/proxy";
export const middleware = proxy;
export const config_matcher = config;
```

Reglas de redirección incluidas en el middleware:
- Si usuario autenticado visita `/login` → redirect `/`
- Si usuario NO autenticado visita `/nueva-receta` o `/perfil` → redirect `/login`
- `/explorar` y `/receta/[id]` accesibles sin login

**Validación**: Refrescar página autenticado → sesión persiste. Visitar `/nueva-receta` sin login → redirect a `/login`.

### 0.3 — Remove /ia Dead Link from BottomNav 🐛

**Archivo**: `src/components/features/bottom-nav/index.tsx` (línea 26)

**Problema**: `{ href: "/ia", label: "IA", icon: Sparkles }` apunta a una ruta que no existe (es trabajo de Phase 3).

**Solución**: Comentar o eliminar el enlace. Añadir comentario `// TODO: Phase 3 — Descomentar cuando /ia esté implementado`.

**Validación**: BottomNav renderiza sin el enlace IA. No hay link roto visible.

### 0.4 — Install Sharp Dependency

**Acción**: `npm install sharp`

**Problema**: `sharp` es necesario para comprimir imágenes en el servidor (upload de fotos de recetas). Sin esta dependencia, la compresión fallará en runtime.

**Validación**: `node -e "require('sharp')"` no lanza error.

### 0.5 — Install Project-Level Skills

**Acción**: `npx skills add https://github.com/anthropics/skills --skill frontend-design`

**Propósito**: Añadir `frontend-design` como skill de proyecto para diseño de interfaces, layouts, y componentes visuales. Las skills `vercel-react-best-practices`, `vercel-composition-patterns`, y `web-design-guidelines` ya están instaladas globalmente y no necesitan reinstalación.

**Validación**: Verificar que la skill aparece en la lista de skills disponibles del proyecto.

### 0.6 — Configure Supabase MCP

**Acción**: Añadir MCP de Supabase en `opencode.jsonc` para permitir al agente interactuar directamente con la base de datos, migraciones, y storage.

**Configuración** (añadir al `opencode.jsonc` del proyecto):
```jsonc
"mcp": {
  "supabase": {
    "type": "local",
    "command": ["npx", "-y", "@supabase/mcp-server-supabase"],
    "env": {
      "SUPABASE_ACCESS_TOKEN": "${SUPABASE_ACCESS_TOKEN}",
      "SUPABASE_PROJECT_REF": "${NEXT_PUBLIC_SUPABASE_PROJECT_REF}"
    }
  }
}
```

**Propósito**: Permitir a los agentes de opencode:
- Ejecutar queries SQL directamente contra la BD de Supabase
- Gestionar migraciones (`supabase migration new`, `supabase db push`)
- Inspeccionar el schema y los datos
- Gestionar buckets de Storage
- Ejecutar tests de RLS

**Requisito previo**: El usuario debe tener `SUPABASE_ACCESS_TOKEN` configurado (se obtiene en https://app.supabase.com/account/tokens) y `NEXT_PUBLIC_SUPABASE_PROJECT_REF` debe estar en `.env.local`.

**Validación**: El agente puede ejecutar queries de solo lectura contra la BD tras la configuración.

---

## Phase 1: MVP Core (CRUD + Feed + Perfil)

> **Duración estimada**: 2-3 semanas
> **Objetivo**: App funcional donde crear, ver y descubrir recetas

### 1.0 — Schema Fix + Base Migration (Creación Completa de BD)

**Problema**: La única migración existente asume que las tablas ya existen. Se necesita una migración base reproducible desde cero.

**Migración #1 — Base Schema (CREATE TABLE)**:
Crear las 7 tablas desde cero con RLS habilitado + políticas:

```sql
-- Tablas a crear con CREATE TABLE IF NOT EXISTS:
recipes          (id uuid PK, title text, description text, category text, servings int,
                  prep_time int, cook_time int, difficulty text, image_url text, video_url text,
                  is_private bool DEFAULT false, is_ai_generated bool DEFAULT false,
                  parent_recipe_id uuid FK→recipes, author_id uuid FK→profiles,
                  created_at timestamptz, updated_at timestamptz)
ingredients      (id uuid PK, recipe_id uuid FK→recipes CASCADE, name text, amount text,
                  unit text, order_index int)
steps            (id uuid PK, recipe_id uuid FK→recipes CASCADE, instruction text,
                  order_index int, image_url text)
profiles         (id uuid PK FK→auth.users, full_name text, avatar_url text, bio text,
                  points int DEFAULT 0, level text DEFAULT 'Pinche')
collections      (id uuid PK, name text, description text, cover_image_url text,
                  owner_id uuid FK→profiles, created_at timestamptz)
collection_recipes (collection_id uuid FK→collections CASCADE, recipe_id uuid FK→recipes CASCADE,
                  added_at timestamptz, PK(collection_id, recipe_id))
ai_generations   (id uuid PK, user_id uuid FK→profiles, prompt text, result jsonb,
                  tokens_used int, created_at timestamptz)
```

Políticas RLS mínimas:
- `recipes`: SELECT público para `is_private = false`, INSERT solo autenticado con `author_id = auth.uid()`, UPDATE/DELETE solo autor
- `ingredients`/`steps`: heredan visibilidad de recipe vía joins; INSERT/UPDATE/DELETE solo si eres autor de la receta padre
- `profiles`: SELECT público, UPDATE solo propio usuario
- `collections`/`collection_recipes`: visibilidad según configuración; INSERT solo owner
- `ai_generations`: visibilidad solo propio usuario

**Migración #2 — AI Features (existente, conservada)**:
El archivo `20251226190543_add_ai_features_and_storage_policies.sql` se mantiene tal cual. Solo se renombra con timestamp posterior a la migración base para asegurar orden correcto.

**Migración #3 — Columnas Faltantes**:
```sql
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS image_url text;
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS difficulty text;
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE steps ADD COLUMN IF NOT EXISTS image_url text;
```

**Archivo**: `supabase/migrations/<timestamp>_base_schema.sql` (único archivo con las 3 secciones)

**Bucket Storage**: Crear bucket `recipe-photos` con políticas públicas de lectura y escritura autenticada.

### 1.1 — Regenerate Database Types

**Acción**: `npx supabase gen types typescript --linked > src/types/supabase.ts`

**Propósito**: Tras aplicar la migración 1.0, regenerar los tipos TypeScript para que reflejen las nuevas columnas (`image_url`, `difficulty`, `video_url`). Esto es necesario para que las Server Actions y Data Fetching functions tengan tipos correctos.

**Validación**: `src/types/supabase.ts` contiene los campos `image_url`, `difficulty`, `video_url` en `Tables<"recipes">` y `image_url` en `Tables<"steps">`.

### 1.2 — Validaciones Zod de Recetas

**Archivo**: `src/lib/validations/recipes.ts`

```typescript
// Schemas necesarios:
- ingredientSchema: { name, amount, unit?, order_index }
- stepSchema: { instruction, order_index, image_url? }
- recipeSchema: { title, description?, category, servings, prep_time?, cook_time?, difficulty?, video_url?, is_private?, ingredients[], steps[] }
- recipeUpdateSchema (partial)
```

Categorías: `desayuno | comida | cena | postre | snack | bebida`
Dificultad: `facil | medio | dificil`

### 1.3 — Serving Calculator (Lógica)

**Archivo**: `src/lib/servings.ts`

```typescript
function scaleIngredientAmount(amount: string, fromServings: number, toServings: number): string
// "200g" para 4 personas → "100g" para 2 personas
// "2 huevos" → "1 huevo" (redondea a fracciones comunes: ½, ¼, ¾)
```

- Parsear número del string de cantidad (soporta decimales)
- Multiplicar por ratio `toServings / fromServings`
- Redondear a 0.5 más cercano para cantidades < 10
- Redondear a entero para contables (huevos, unidades)
- Devolver string formateado con unidad original

**Edge cases que deben manejarse**:
- **Zero servings**: `fromServings = 0` o `toServings = 0` → devolver el amount original sin escalar, o mostrar error «Número de comensales no puede ser 0».
- **Negative servings**: `fromServings < 0` o `toServings < 0` → tratar como valor inválido, devolver amount original.
- **Non-numeric amounts**: Strings sin número (ej: `"al gusto"`, `"c/n"`) → devolver el string original sin modificar.
- **Empty strings**: `amount = ""` → devolver `""`.
- **Extreme ratios**: `toServings = 100` cuando `fromServings = 1` → escalar correctamente, no truncar. El resultado debe ser legible (ej: `"20000g de harina"` es aceptable; el usuario ajustará).

### 1.4 — Data Fetching (Server Components)

**Archivo**: `src/lib/data/recipes.ts`

```typescript
// Funciones async que usan createServerClient()
getPublicFeed(page, limit)       → Recetas públicas paginadas con author (public_profiles)
getRecipeById(id)                 → Receta completa + ingredients + steps ordenados
getRecipesByAuthor(authorId)      → Recetas de un usuario
getRecipesByCategory(category)    → Filtro por categoría
searchRecipes(query)              → Búsqueda full-text por título
```

- Ordenar por `created_at DESC`
- Incluir join con `public_profiles` para datos del autor
- Usar índices existentes: `idx_recipes_public`, `idx_recipes_created_at`

### 1.5 — Server Actions de Recetas

**Archivo**: `src/lib/actions/recipes.ts`

```
createRecipe(formData)   → Insert recipe + ingredients + steps (transacción vía RPC)
updateRecipe(id, formData) → Update recipe, upsert ingredients/steps
deleteRecipe(id)          → Delete recipe + cascade ingredients/steps
```

- Validar con Zod antes de insertar
- Verificar `author_id = auth.uid()` para update/delete
- Upload de imágenes delegado a Server Action aparte
- Revalidar paths tras mutación

**Estrategia de transacción atómica**:

El cliente JS de Supabase **no soporta transacciones multi-tabla**. Para `createRecipe` (insert recipe + ingredients + steps atómicamente), usar una **función PostgreSQL RPC**:

```sql
-- Migración SQL a incluir en 1.0
CREATE OR REPLACE FUNCTION create_recipe_full(
  _title text, _description text, _category text, _servings int,
  _prep_time int, _cook_time int, _difficulty text, _video_url text,
  _is_private boolean, _image_url text,
  _ingredients jsonb,   -- [{name, amount, unit, order_index}]
  _steps jsonb           -- [{instruction, order_index, image_url}]
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
  _recipe_id uuid;
  _author_id uuid;
BEGIN
  _author_id := auth.uid();
  INSERT INTO recipes (title, description, category, servings, prep_time, cook_time,
    difficulty, video_url, is_private, image_url, author_id)
  VALUES (_title, _description, _category, _servings, _prep_time, _cook_time,
    _difficulty, _video_url, _is_private, _image_url, _author_id)
  RETURNING id INTO _recipe_id;

  INSERT INTO ingredients (recipe_id, name, amount, unit, order_index)
  SELECT _recipe_id, i->>'name', i->>'amount', i->>'unit', (i->>'order_index')::int
  FROM jsonb_array_elements(_ingredients) AS i;

  INSERT INTO steps (recipe_id, instruction, order_index, image_url)
  SELECT _recipe_id, s->>'instruction', (s->>'order_index')::int, s->>'image_url'
  FROM jsonb_array_elements(_steps) AS s;

  RETURN _recipe_id;
END;
$$;
```

La Server Action llamará: `await supabase.rpc('create_recipe_full', { _title: ..., _ingredients: JSON.stringify(ingredients), ... })`

**Archivo**: `src/lib/actions/images.ts`

```
uploadRecipeImage(file, recipeId)   → Subir a Supabase Storage, devolver URL
uploadStepImage(file, stepId)       → Subir a Supabase Storage, devolver URL
```

- Comprimir con Sharp en servidor (max 1200px, calidad 80%) — **requiere Phase 0.4 completado**
- Generar thumbnail 400x300 para RecipeCard
- Nombre de archivo: `{recipeId}/main.{ext}`, `{recipeId}/step-{n}.{ext}`

### 1.6 — Layout Dashboard

**Archivo**: `src/app/(dashboard)/layout.tsx`

- Incluye `<BottomNav />` en todas las páginas autenticadas
- Verifica sesión, redirige a `/login` si no hay
- Padding bottom para evitar solapamiento con nav

**Rutas bajo `(dashboard)/`** (SOLO páginas autenticadas con BottomNav):
```
src/app/(dashboard)/
├── explorar/page.tsx
├── nueva-receta/page.tsx
├── receta/[id]/page.tsx
├── perfil/page.tsx
└── layout.tsx            → Layout con BottomNav + auth check
```

> **Importante**: `/` (root) se mantiene en `src/app/page.tsx` **FUERA** del grupo `(dashboard)/`. El dashboard **NO** contiene una página `page.tsx` propia. La raíz condicional (Landing vs Feed) se renderiza en `src/app/page.tsx` sin BottomNav.

### 1.7 — Pantalla: Landing / Feed

**Ruta**: `/` (misma ruta, comportamiento condicional — FUERA del grupo dashboard)

- **No autenticado**: Landing page con Hero, features, CTA de registro
- **Autenticado**: Feed de recetas con RecipeCards, barra de búsqueda, greeting "Buenos días, [Nombre]!"

**Estructura**:
```
src/app/page.tsx
  ├── <LandingPage />      (server component, si no hay sesión)
  └── <HomeFeed />          (server component, si hay sesión)
```

Landing page:
- Hero con imagen de comida, título "Cocina Mejor, Come Mejor", botón "Empieza a Cocinar"
- 3 bloques de features: Control por Voz, Recetas con IA, Comparte en Familia
- Footer mínimo

HomeFeed:
- Header: "Buenos días/tardes, [Nombre]!"
- SearchBar con icono de micrófono (placeholder para voz futura)
- Grid de RecipeCards (2 columnas en tablet, 1 en móvil)
- Paginación o infinite scroll simple

### 1.8 — Pantalla: Explorar

**Ruta**: `/explorar`

- SearchBar persistente arriba
- Chips de filtro: categorías (Pasta, Vegano, Postre, Rápido...)
- Grid de RecipeCards con resultados
- Accesible sin login (solo recetas públicas)

**Componentes nuevos**:
- `CategoryFilter` — chips horizontales con scroll
- `RecipeGrid` — grid responsivo de RecipeCards
- `SearchBar` — input con debounce + icono lupa

### 1.9 — Pantalla: Crear Receta (Wizard Multi-step)

**Ruta**: `/nueva-receta` (requiere auth)

**Formulario dividido en 4 pasos visuales** (wizard secuencial, no pestañas):

```
Step 1: Info Básica
  - Upload foto principal (drag & drop o click)
  - Título, Descripción
  - Categoría (select), Dificultad (radio group)
  - Tiempos: prep_time, cook_time (inputs number)
  - Comensales (number input con +/-)
  - Video YouTube URL (input opcional)

Step 2: Ingredientes
  - Lista dinámica: cantidad + unidad + nombre
  - Botón "+ Añadir ingrediente"
  - Drag & drop para reordenar (opcional, solo visual)
  - Mínimo 1 ingrediente

Step 3: Instrucciones
  - Lista numerada de pasos
  - Cada paso: textarea + botón cámara (foto opcional)
  - Botón "+ Añadir paso"
  - Mínimo 1 paso

Step 4: Preview + Publicar
  - Vista previa de la receta completa
  - Toggle: "Receta privada" (solo yo)
  - Botón "Publicar Receta"
```

**Nuevos componentes**:
- `RecipeWizard` — contenedor del wizard con progress indicator
- `IngredientEditor` — editor de ingredientes inline
- `StepEditor` — editor de pasos numerados
- `ImageUploadZone` — zona de drop para imágenes
- `ServingSelector` — control +/- de comensales

**Estado**: Client component con `useActionState` para submit final.

### 1.10 — Pantalla: Detalle de Receta

**Ruta**: `/receta/[id]`

```
┌─────────────────────────────┐
│ Imagen principal (full width)│
│ Badges: ⏱ 20min | Medio | 👤 4 │
├─────────────────────────────┤
│ Título + Autor + Nivel      │
│ Descripción                 │
├─────────────────────────────┤
│ 🍽 Calculadora de Porciones │
│   [-]  4 comensales  [+]    │
│   Los ingredientes se       │
│   actualizan en proporción  │
├─────────────────────────────┤
│ 📋 Ingredientes             │
│   ☐ 200g de harina          │
│   ☐ 2 huevos                │
│   ... (checklist tappeable) │
├─────────────────────────────┤
│ 📝 Instrucciones            │
│   1. Primer paso...         │
│   2. Segundo paso...        │
│   (con fotos si las tiene)  │
├─────────────────────────────┤
│ 🎥 Video (si hay YouTube)   │
├─────────────────────────────┤
│ Acciones flotantes:         │
│ [🍳 Cocinar] [🍴 Mi Versión] │
└─────────────────────────────┘
```

**Nuevos componentes**:
- `ServingScaler` — control +/- que escala ingredientes
- `IngredientChecklist` — lista con checkboxes tappeables
- `RecipeActions` — botones flotantes sticky bottom
- `YouTubeEmbed` — iframe embebido responsivo
- `RecipeMetadata` — badges de tiempo, dificultad, comensales

**SEO**: Generar metadata dinámica (OpenGraph) por receta.

### 1.11 — Pantalla: Perfil de Usuario

**Ruta**: `/perfil` (requiere auth)

```
┌─────────────────────────────┐
│     Avatar (grande)         │
│     Nombre Completo         │
│     [Sous Chef ⭐]           │
│                             │
│  📊 12 recetas | 3 forks    │
│  ⭐ 540 puntos              │
│                             │
│  ████████░░ 540/1000        │
│  Próximo: Chef Ejecutivo    │
├─────────────────────────────┤
│  Tabs:                      │
│  [Mis Recetas] [Perfil]     │
├─────────────────────────────┤
│  Grid de RecipeCards        │
│  (recetas del usuario)      │
└─────────────────────────────┘
```

**Nuevos componentes**:
- `ProfileHeader` — avatar, nombre, nivel, estadísticas
- `LevelProgress` — barra de progreso hacia siguiente nivel
- `ProfileTabs` — tabs para Mis Recetas / Editar Perfil
- `StatsRow` — fila de 3 estadísticas

**Edición de perfil** (dentro de tab "Perfil"):
- Cambiar nombre, bio
- Subir avatar

### 1.12 — Seed Data (20 Recetas)

Crear script o Server Action para insertar 20 recetas variadas de platos típicos.

**author_id**: Usar un usuario seed creado vía Supabase Auth (`supabase.auth.admin.createUser()`) con email fijo (ej: `seed@recipia.app`). Si no es posible crear usuario programáticamente, usar `(SELECT id FROM profiles LIMIT 1)` para tomar el primer usuario existente. Documentar en el script qué estrategia se usa.

**Categorías a cubrir**:
- Desayunos (3): tortilla española, pancakes, chilaquiles
- Comidas (7): paella valenciana, pasta carbonara, curry de garbanzos, tacos al pastor, lasaña boloñesa, salmorejo, ramen casero
- Cenas (4): sopa de miso, ensalada César, tortilla francesa, crema de calabaza
- Postres (4): tiramisú, flan, brownies, arroz con leche
- Snacks (1): hummus
- Bebidas (1): limonada casera

Cada receta con 4-8 ingredientes, 3-7 pasos, tiempos y dificultad realistas.

### 1.13 — Páginas Globales

```
src/app/error.tsx        → Error boundary global
src/app/not-found.tsx    → 404 personalizada
src/app/loading.tsx      → Loading skeleton global
```

---

## Phase 2: Cook Mode (Control por Voz)

> **Duración estimada**: 2-3 semanas
> **Diferenciador**: Experiencia manos libres

### 2.1 — Interfaz Cook Mode

**Ruta**: `/cocinar/[id]`

- Pantalla completa, tema oscuro (`.cook-mode`)
- Un paso por pantalla con texto MUY grande
- Botones táctiles enormes (≥60px): ← Anterior | ▶ Siguiente
- Botón micrófono central con animación de pulso
- Indicador de progreso: "Paso 3 de 7"
- Timer corner button: configura y muestra temporizadores
- Ingradientes del paso actual colapsables (slide-up drawer)
- Keep screen awake (Wake Lock API)

### 2.2 — Web Speech API

- Reconocimiento de voz (SpeechRecognition API)
- Comandos: "siguiente", "anterior", "repetir", "pausa", "ingredientes"
- Text-to-Speech para leer pasos (SpeechSynthesis API)
- Feedback visual: 🎤 escuchando / 🧠 procesando / 🔇 silenciado

### 2.3 — Timers por Voz

- Detectar frases como "avísame en 10 minutos"
- Múltiples timers simultáneos
- Alarma sonora + vibración al completar

---

## Phase 3: IA Creativa

> **Duración estimada**: 3-4 semanas
> **Coste**: ≈ $10/mes (OpenAI)

### 3.1 — Generador por Ingredientes

**Ruta**: `/ia`

- Input de texto: lista de ingredientes separados por comas
- Llamada a OpenAI (gpt-4o-mini) con prompt estructurado
- Rate limiting: 5 generaciones/día/usuario (tabla `ai_generations`)
- Resultado: receta formateada (título, ingredientes, pasos, tiempos)
- Botón "Guardar en mis recetas" → inserta con `is_ai_generated = true`
- Badge "✨ IA" en recetas generadas

### 3.2 — Snap & Cook (Visión)

- Subir foto de nevera/ingredientes
- GPT-4o Vision identifica ingredientes
- Consulta pgvector para recetas compatibles
- Muestra recetas existentes + opción de generar nueva

### 3.3 — Búsqueda Semántica

- Generar embeddings de recetas (título + descripción)
- Almacenar en Supabase pgvector
- Búsqueda híbrida: semántica + filtros tradicionales

---

## Phase 4: Social & Gamificación

> **Duración estimada**: 3-4 semanas

### 4.1 — Forking de Recetas

- Botón "Crear mi versión" en detalle de receta
- Crea nueva receta con `parent_recipe_id = receta_original.id`
- Atribución: "Basado en receta de @autor_original"
- Vista de árbol: receta original → forks → forks de forks

### 4.2 — Colecciones (Manuscritos)

- CRUD de colecciones
- Añadir/quitar recetas de colecciones
- Compartir colección con otros usuarios (colaboradores)
- Vista de "libro" con portada

### 4.3 — Gamificación

- **Puntos**:
  - +50 crear receta pública
  - +30 fork de receta
  - +10 completar cocina (Cook Mode)
- **Niveles**: Pinche (0) → Cocinero (100) → Sous Chef (500) → Chef Ejecutivo (1000)
- **Insignias**: Primeras 5 recetas, 10 forks, 5 colecciones, 20 cocinados...
- Lógica en Server Actions: sumar puntos al crear/forkear/completar

### 4.4 — Leaderboard / Comunidad

- Página de chefs destacados por puntos
- Insignias mostradas en perfil

---

## Phase 5: Pulido & Optimización

> **Duración estimada**: 2-3 semanas

### 5.1 — Rendimiento
- ISR para recetas populares (`revalidate = 3600`)
- Optimización de imágenes con next/image + blur placeholder
- Lazy loading de RecipeCards en feed

### 5.2 — SEO
- Metadata dinámica por receta (OpenGraph, Twitter Cards)
- Sitemap dinámico
- Structured data (JSON-LD Recipe schema)

### 5.3 — Calidad
- Test unitarios con Vitest (validaciones, serving calculator)
- Test E2E con Playwright (flujo crear receta, login)
- Biome lint + typecheck en CI

### 5.4 — UX
- Onboarding para nuevos usuarios
- Toast notifications para acciones (receta creada, guardada...)
- Estados de carga (skeletons) en todas las páginas
- Estados vacíos (sin recetas todavía...)

---

## Orden de Ejecución Recomendado

| # | Tarea | Dependencias |
|---|-------|-------------|
| 1 | 0.1 Fix auth callback cookies | — |
| 2 | 0.2 Create middleware.ts | 0.1 |
| 3 | 0.3 Remove /ia dead link | — |
| 4 | 0.4 Install sharp | — |
| 5 | 0.5 Install project-level skills | — |
| 6 | 0.6 Configure Supabase MCP | — |
| 7 | 1.0 Schema Fix + Base Migration | Phase 0 |
| 8 | 1.1 Regenerate DB types | 1.0 |
| 9 | 1.2 Validaciones Zod | 1.1 |
| 10 | 1.3 Serving Calculator | — |
| 11 | 1.4 Data Fetching | 1.0 |
| 12 | 1.5 Server Actions recipes + images | 1.2, 1.3 |
| 13 | 1.6 Layout Dashboard | 0.2, 1.5 |
| 14 | 1.7 Landing / Feed | 1.4 |
| 15 | 1.8 Explorar | 1.4 |
| 16 | 1.9 Crear Receta (Wizard) | 1.5, 1.6 |
| 17 | 1.10 Detalle Receta | 1.4, 1.3 |
| 18 | 1.11 Perfil | 1.4, 1.6 |
| 19 | 1.12 Seed Data | 1.5, 1.0 |
| 20 | 1.13 Error/404/Loading pages | — |
| 21 | Phase 2: Cook Mode | Phase 1 completo |
| 22 | Phase 3: IA | Phase 1 completo |
| 23 | Phase 4: Social | Phase 1 + 3 |
| 24 | Phase 5: Polish | Todo anterior |

---

## Verification Checklist — Phase 0 + Phase 1

### Phase 0: Prerequisites
- [ ] Auth callback escribe cookies en la response (no en request) — sesión persiste tras OAuth
- [ ] `src/middleware.ts` existe y ejecuta `proxy()` de `src/proxy.ts` correctamente
- [ ] Middleware redirige `/login` → `/` si hay sesión activa
- [ ] Middleware redirige `/nueva-receta`, `/perfil` → `/login` si no hay sesión
- [ ] `/explorar` y `/receta/[id]` accesibles sin login
- [ ] Enlace `/ia` eliminado del BottomNav (sin link roto visible)
- [ ] `sharp` instalado en `package.json` — `node -e "require('sharp')"` no lanza error
- [ ] Skill `frontend-design` instalada a nivel de proyecto
- [ ] Supabase MCP configurado en `opencode.jsonc`

### Phase 1: MVP Core
- [ ] Schema migration aplicada (7 tablas creadas con RLS + políticas)
- [ ] Columnas nuevas (`image_url`, `difficulty`, `video_url`) existen en `recipes`
- [ ] Columna `image_url` existe en `steps`
- [ ] Tipos de DB regenerados (`npx supabase gen types`) reflejan nuevas columnas
- [ ] Zod rechaza recetas sin título, sin ingredientes, sin pasos
- [ ] `createRecipe` inserta receta + ingredientes + pasos en una operación (vía RPC)
- [ ] `deleteRecipe` solo funciona si eres el autor (RLS + Server Action check)
- [ ] Imagen se sube, comprime con Sharp y devuelve URL correcta
- [ ] Serving Calculator maneja edge cases: zero, negative, non-numeric, extreme ratios
- [ ] Feed público muestra recetas `is_private = false` paginadas
- [ ] `/receta/[id]` muestra ingredientes escalados al cambiar comensales
- [ ] Wizard de creación no pierde datos al navegar entre pasos
- [ ] YouTube embed se renderiza si hay `video_url`
- [ ] Landing page muestra CTA si no hay sesión, feed si hay sesión
- [ ] BottomNav solo aparece en rutas bajo `(dashboard)/`
- [ ] BottomNav NO aparece en `/` (raíz)
- [ ] Perfil muestra nivel correcto según puntos
- [ ] Seed data: 20 recetas insertadas correctamente con `author_id` válido
- [ ] `npm run lint` y `npm run typecheck` pasan sin errores
- [ ] `npm run build` completa sin errores

---

## Skills Recomendadas para el Desarrollo

Cargar estas skills en opencode durante el desarrollo:

| Fase | Skill | Por qué |
|------|-------|---------|
| **0.1 Callback** | `vercel-react-best-practices` | Regla `server-auth-actions` para verificar patrón cookies en ruta handler |
| **0.2 Middleware** | `vercel-react-best-practices` | Regla `server-auth-actions` para patrón de middleware + proxy |
| **1.4 Data Fetching** | `vercel-react-best-practices` | Reglas `async-parallel`, `server-parallel-fetching` para evitar waterfalls en Server Components |
| **1.5 Actions** | `vercel-react-best-practices` | Regla `server-auth-actions` para autenticar Server Actions |
| **1.6 Layout** | `web-design-guidelines` | Revisar accesibilidad de touch targets, navegación |
| **1.9 Wizard** | `vercel-composition-patterns` | Reglas `architecture-compound-components`, `state-lift-state` para diseño del RecipeWizard |
| **1.10 Detalle** | `vercel-react-best-practices` | Regla `rendering-conditional-render` para renderizado condicional seguro |
| **Tras cada pantalla** | `web-design-guidelines` | Auditar UI creada contra Web Interface Guidelines |
| **Tras cada feature** | `vercel-react-best-practices` | Auditar rendimiento y detectar malas prácticas |
