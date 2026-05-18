---
description: Reglas de Supabase para Recipia Chef — RLS obligatorio, clientes, políticas de seguridad, migraciones
---

# Supabase Rules

## Clientes

### Server (Server Components / Server Actions)
```typescript
import { createClient } from '@/lib/supabase/server'

export async function getRecipes() {
  const supabase = await createClient()
  const { data } = await supabase.from('recipes').select('*')
  return data
}
```

### Client (Client Components)
```typescript
'use client'
import { createClient } from '@/lib/supabase/client'

function MyComponent() {
  const supabase = createClient()
  // ...
}
```

## RLS (Row Level Security) — CRÍTICO

### Regla #1: NUNCA crear tabla sin RLS
```sql
-- ✅ SIEMPRE después de CREATE TABLE:
ALTER TABLE nueva_tabla ENABLE ROW LEVEL SECURITY;

-- ✅ Crear policies inmediatamente:
CREATE POLICY "descriptive_name" ON nueva_tabla
  FOR SELECT USING (condicion);
```

### Políticas Estándar del Proyecto

| Tabla | SELECT | INSERT/UPDATE/DELETE |
|-------|--------|---------------------|
| profiles | Todos | Solo propietario |
| recipes | Públicas + propias | Solo autor |
| ingredients/steps | Via receta padre | Solo autor receta |
| collections | Públicas + propias | Solo propietario |

### Ejemplo de Política
```sql
-- Recetas públicas o propias
CREATE POLICY "View public recipes" ON recipes
  FOR SELECT
  USING (is_private = false OR author_id = auth.uid());

-- Solo el autor puede modificar
CREATE POLICY "Manage own recipes" ON recipes
  FOR ALL
  USING (author_id = auth.uid());
```

## Tablas del Proyecto

| Tabla | Campos Clave |
|-------|--------------|
| `profiles` | id (FK auth.users), full_name, avatar_url, bio, points, level |
| `recipes` | author_id, title, description, category, servings, prep_time, cook_time, difficulty, image_url, video_url, is_private, is_ai_generated, parent_recipe_id |
| `ingredients` | recipe_id, name, amount, unit, order_index |
| `steps` | recipe_id, instruction, image_url, order_index |
| `collections` | owner_id, name, description, cover_image_url, is_public |
| `collection_recipes` | collection_id, recipe_id |
| `ai_generations` | user_id, prompt, result, created_at |

## Migraciones

- Toda migración debe ser reproducible desde cero
- Nombrar: `<timestamp>_description.sql`
- Incluir siempre: CREATE TABLE + ALTER ENABLE RLS + CREATE POLICY
- Usar `npx supabase migration new <name>` para crear nuevas migraciones
- Las migraciones se aplican con `npx supabase db push`

## Storage

### Buckets
- `recipe-photos`: fotos de recetas y pasos (público: SELECT, autor: INSERT/UPDATE/DELETE)
- `avatars`: fotos de perfil (público: SELECT, propietario: INSERT/UPDATE/DELETE)

### Políticas Storage
```sql
-- Lectura pública
CREATE POLICY "Public read access" ON storage.objects
  FOR SELECT USING (bucket_id = 'recipe-photos');

-- Escritura solo autenticados
CREATE POLICY "Authenticated insert" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'recipe-photos' AND auth.role() = 'authenticated');
```

## Transacciones
- Supabase JS client NO soporta transacciones multi-tabla
- Para operaciones atómicas: crear RPC functions en PostgreSQL
- Alternativa: inserts secuenciales con cleanup en caso de error

## Generar Tipos TypeScript
```bash
npx supabase gen types typescript --project-id <PROJECT_ID> > src/types/supabase.ts
```

Regenerar tipos tras cada migración que modifique el schema.
