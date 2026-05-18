---
description: Reglas de estilos para Recipia Chef — Tailwind v4, CVA, tokens OKLCH
---

# Styling Rules

## Stack de Estilos

| Capa | Tecnología |
|------|------------|
| Tokens | CSS Variables en `src/styles/tokens.css` |
| Utilities | Tailwind CSS v4 |
| Variants | CVA (class-variance-authority) |
| Merge | `cn()` de `@/lib/utils` |

## Tailwind v4 (CSS-first)

### Configuración
- **NO existe** `tailwind.config.js`
- Theme en `src/app/globals.css` via `@theme inline`
- Tokens en `src/styles/tokens.css`

### Colores (OKLCH)
```css
/* tokens.css */
:root {
  --primary: oklch(72% 0.19 145);      /* Verde fresco */
  --secondary: oklch(75% 0.16 55);     /* Naranja cálido */
  --background: oklch(98% 0.005 90);   /* Crema */
}
```

### Uso Correcto
```tsx
// ✅ Usar tokens
<button className="bg-primary text-primary-foreground" />

// ❌ NO hardcodear colores
<button className="bg-green-500 text-white" />
```

## CVA (Class Variance Authority)

### Estructura de Componente Feature
```
components/features/<nombre>/
├── index.tsx           # Componente principal
└── <nombre>.variants.ts  # CVA + tipos
```

### Ejemplo Variants
```typescript
// recipe-card.variants.ts
import { cva, type VariantProps } from 'class-variance-authority'

export const recipeCardVariants = cva(
  'rounded-lg border bg-card', // Base
  {
    variants: {
      variant: {
        vertical: 'flex-col',
        horizontal: 'flex-row',
        compact: 'flex-row h-20',
      },
      size: {
        sm: 'p-2',
        md: 'p-4',
        lg: 'p-6',
      },
    },
    defaultVariants: {
      variant: 'vertical',
      size: 'md',
    },
  }
)

export type RecipeCardVariants = VariantProps<typeof recipeCardVariants>
```

### Uso en Componente
```tsx
// index.tsx
import { cn } from '@/lib/utils'
import { recipeCardVariants, type RecipeCardVariants } from './recipe-card.variants'

interface Props extends RecipeCardVariants {
  className?: string
}

export function RecipeCard({ variant, size, className }: Props) {
  return (
    <div className={cn(recipeCardVariants({ variant, size }), className)}>
      ...
    </div>
  )
}
```

## Función cn()

```typescript
// @/lib/utils
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### Uso
```tsx
cn('px-4 py-2', 'px-6')  // → 'py-2 px-6' (merge inteligente)
cn('base', isActive && 'active')  // Condicional
```

## Temas

| Clase | Descripción |
|-------|-------------|
| (default) | Light mode |
| `.dark` | Dark mode |
| `.cook-mode` | Alto contraste para cocina |

```tsx
// Cambiar tema
document.documentElement.classList.add('dark')
document.documentElement.classList.add('cook-mode')
```

## Anti-Patterns

| ❌ No | ✅ Sí |
|-------|-------|
| `@apply` extensivo | Clases directas en className |
| Colores hardcoded | Tokens del design system |
| Estilos inline | className con cn() |
| tailwind.config.js | CSS-first en globals.css |
