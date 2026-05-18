---
description: Reglas de Next.js 16 para Recipia Chef — App Router, Server Components, Server Actions
---

# Next.js Patterns

## Framework Version
- **Next.js 16.1.1** con App Router
- **Turbopack** para desarrollo (`npm run dev`)

## Reglas Obligatorias

### 1. Solo App Router
```
❌ /pages/*          # NUNCA
✅ /app/*            # SIEMPRE
```

### 2. Server Components por Defecto
- Todos los componentes son Server Components por defecto
- Solo añadir `'use client'` cuando sea necesario (interactividad)
- Mantener `'use client'` en las hojas del árbol de componentes

### 3. Server Actions para Mutaciones
```typescript
// ✅ Correcto
'use server'
export async function createRecipe(formData: FormData) {
  const supabase = await createClient()
  // ... mutación
}

// ❌ Incorrecto - NO usar API routes para mutaciones internas
export async function POST(request: Request) { ... }
```

### 4. API Routes solo para Webhooks
Solo crear `/app/api/*` para:
- Webhooks externos (Stripe, Supabase)
- Endpoints públicos para terceros

### 5. Imports con Alias
```typescript
// ✅ Usar alias
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'

// ❌ No usar rutas relativas largas
import { Button } from '../../../../components/ui/button'
```

### 6. Middleware es Obligatorio
- `src/middleware.ts` SIEMPRE debe existir para refresh de cookies de Supabase
- Usa el patrón `proxy()` del proyecto para refrescar sesiones
- La cookie de sesión debe refrescarse en cada request

## Estructura de Rutas

```
/app
├── (auth)/           # Grupo sin segmento URL (login, registro, recuperar, reset-password)
│   └── layout.tsx    # Layout compartido auth (gradient bg, centered card, sin BottomNav)
├── (dashboard)/      # Rutas protegidas (explorar, nueva-receta, receta/[id], perfil)
│   └── layout.tsx    # Con auth check + BottomNav
├── auth/callback/    # OAuth callback (con segmento)
├── page.tsx          # Landing pública / Feed condicional (sin BottomNav)
└── layout.tsx        # Root layout
```

**Importante**: `/` (root) NO va dentro de `(dashboard)` porque debe mostrar la landing a usuarios no autenticados y el feed a autenticados. La lógica condicional se maneja en `page.tsx`.

### 7. Patrón de Server Actions con Zod
```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { mySchema } from '@/lib/validations/my-feature'
import { revalidatePath } from 'next/cache'

export async function myAction(formData: FormData) {
  const supabase = await createClient()
  
  // 1. Validar entrada
  const parsed = mySchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten() }
  
  // 2. Verificar autenticación
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  
  // 3. Operación
  const { error } = await supabase.from('table').insert({ ...parsed.data, author_id: user.id })
  if (error) return { error: error.message }
  
  // 4. Revalidar
  revalidatePath('/path')
  return { success: true }
}
```

### 8. Data Fetching con Server Components
```typescript
// src/lib/data/recipes.ts
import { createClient } from '@/lib/supabase/server'

export async function getRecipes() {
  const supabase = await createClient()
  const { data } = await supabase.from('recipes').select('*, author:public_profiles(*)')
  return data ?? []
}
```

NUNCA hacer fetching en Client Components — delegar a Server Components padre.
