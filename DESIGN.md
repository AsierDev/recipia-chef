---
version: alpha
name: Recipia Chef
description: Sistema visual para una app de recetas con IA, modo cocina manos libres, comunidad culinaria y gamificacion.
colors:
  primary: "#43C251"
  primary-hover: "#00AE2A"
  primary-foreground: "#FFFFFF"
  secondary: "#F98F3A"
  secondary-hover: "#E97300"
  secondary-foreground: "#FFFFFF"
  background: "#FAF8F5"
  foreground: "#11161F"
  surface: "#FCFCF9"
  surface-elevated: "#FFFFFF"
  card: "#FFFFFF"
  card-foreground: "#11161F"
  popover: "#FFFFFF"
  popover-foreground: "#11161F"
  muted: "#F1EEE7"
  muted-foreground: "#4F5661"
  accent: "#F1EEE7"
  accent-foreground: "#11161F"
  border: "#DAD7D0"
  input: "#F4F2EA"
  ring: "#43C251"
  destructive: "#D40924"
  destructive-foreground: "#FFFFFF"
  success: "#43C251"
  success-foreground: "#FFFFFF"
  warning: "#F98F3A"
  warning-foreground: "#FFFFFF"
  info: "#2784D5"
  info-foreground: "#FFFFFF"
  ai-badge: "#8D92F9"
  ai-badge-foreground: "#FFFFFF"
  level-pinche: "#BE7E51"
  level-cocinero: "#96A6BE"
  level-souschef: "#E0AF3B"
  level-chef: "#8CDEE2"
  dark-background: "#040609"
  dark-foreground: "#EBEFF5"
  cook-background: "#020202"
  cook-foreground: "#F8F8F8"
typography:
  display:
    fontFamily: Geist
    fontSize: 3rem
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: 0em
  h1:
    fontFamily: Geist
    fontSize: 2.25rem
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: 0em
  h2:
    fontFamily: Geist
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: 0em
  h3:
    fontFamily: Geist
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: 0em
  body:
    fontFamily: Geist
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  body-sm:
    fontFamily: Geist
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0em
  caption:
    fontFamily: Geist
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: 0em
  micro:
    fontFamily: Geist
    fontSize: 0.625rem
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0em
  mono:
    fontFamily: Geist Mono
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
rounded:
  sm: 6px
  md: 8px
  lg: 10px
  xl: 14px
  2xl: 18px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 16px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 16px
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 16px
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.destructive-foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 16px
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.xl}"
    padding: 24px
  recipe-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.xl}"
    padding: 12px
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 12px
  badge:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 8px
  ai-badge:
    backgroundColor: "{colors.ai-badge}"
    textColor: "{colors.ai-badge-foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 8px
  bottom-nav:
    backgroundColor: "{colors.card}"
    textColor: "{colors.muted-foreground}"
    height: 64px
---

## Overview

Recipia Chef es una aplicacion web de recetas con asistencia de IA, control por voz, comunidad culinaria y progresion tipo juego. La interfaz debe sentirse cercana, moderna y util en cocina: luminosa para explorar recetas, precisa para crear contenido y de alto contraste cuando el usuario esta cocinando con las manos ocupadas.

La identidad combina un verde fresco como accion principal, un naranja calido como apoyo culinario, superficies crema suaves y acentos especificos para IA y niveles. La experiencia prioriza legibilidad, tactilidad y controles previsibles sobre composiciones decorativas.

El runtime usa Tailwind CSS v4 con tokens OKLCH en `src/styles/tokens.css` y exposicion via `@theme inline` en `src/app/globals.css`. Los HEX del front matter son equivalentes sRGB aproximados para interoperabilidad con herramientas de `DESIGN.md`; los valores de implementacion siguen viviendo en los CSS tokens.

## Colors

La paleta base es clara y gastronomica:

- **Primary (`--primary`)**: verde fresco para llamadas a la accion, estados activos, foco y confirmacion.
- **Secondary (`--secondary`)**: naranja calido para acciones secundarias, advertencias suaves y apoyo visual.
- **Background / Surface / Card**: crema muy claro y blancos para una app limpia, amable y con buena lectura.
- **Foreground / Muted foreground**: tinta azulada profunda para texto principal y gris azulado para metadatos.
- **AI badge**: violeta azulado reservado para funciones generativas o contenido producido por IA.
- **Level colors**: bronce, plata, oro y platino azulado para niveles `pinche`, `cocinero`, `souschef` y `chef`.

Usa siempre tokens semanticos (`bg-primary`, `text-muted-foreground`, `border-border`) en vez de colores Tailwind hardcodeados. El color no debe ser la unica senal de estado: acompana estados criticos con texto, icono o estructura.

El proyecto tiene tres contextos cromaticos:

- **Light mode**: experiencia principal, fondo crema y tarjetas blancas.
- **Dark mode (`.dark`)**: superficies azuladas oscuras para uso general nocturno.
- **Cook mode (`.cook-mode`)**: tema oscuro de alto contraste para cocinar; fondo casi negro, texto casi blanco y verde primario mas brillante.

## Typography

La familia principal es **Geist**, cargada desde `next/font/google` en `src/app/layout.tsx`; **Geist Mono** queda reservada para datos tecnicos, IDs o contenido monoespaciado. No introducir familias nuevas sin una razon de producto clara.

Jerarquia recomendada:

- `display`: solo para primeras pantallas o nombre de producto; no usar dentro de cards compactas.
- `h1` y `h2`: titulos de pagina y secciones funcionales.
- `h3`: titulos de cards, bloques de formulario y subsecciones.
- `body`: texto descriptivo y campos de contenido.
- `body-sm`, `caption` y `micro`: metadatos de receta, etiquetas, badges y navegacion inferior.

Mantener `letter-spacing: 0` y line-height generoso. En cards de receta, usar titulos de una o dos lineas con `line-clamp` y metadatos compactos; evitar textos largos que rompan la densidad de exploracion.

## Layout

La app es mobile-first. El patron dominante es una columna central con ancho contenido, grids responsivos y navegacion inferior fija para flujos principales.

Principios de layout:

- Usa la escala `xs` a `3xl` de los tokens CSS (`4px`, `8px`, `16px`, `24px`, `32px`, `48px`, `64px`).
- Mantener areas tactiles minimas de `44px`; para acciones principales en cocina o navegacion inferior usar `60px`.
- Las pantallas de autenticacion usan un contenedor centrado `max-w-md` y una card unica.
- La galeria y pantallas de sistema usan `container mx-auto`, `max-w-5xl`, `p-6` y separadores claros.
- Las cards de receta usan medidas estables: vertical `w-40`, `w-56`, `w-72`; compacta `w-32`, `w-40`, `w-48`; horizontal `h-24`, `h-32`, `h-40`.
- Las imagenes de recetas deben conservar formatos previsibles: `aspect-[4/3]` en vertical, `aspect-square` en compactas y horizontales.
- Respetar safe areas con `.safe-area-pb` en navegacion fija o controles cercanos al borde inferior.

Evita paginas de marketing cuando el usuario espera una herramienta. La primera pantalla debe llevar al uso real: explorar, crear, cocinar o gestionar recetas.

## Elevation & Depth

La profundidad debe ser sobria. El sistema usa bordes suaves, sombras pequenas y cambios de sombra solo en elementos interactivos.

- `shadow-sm`: cards, swatches, contenedores ligeros.
- `shadow-md`: hover de cards interactivas o elementos que suben en jerarquia.
- `shadow-lg`: navegacion flotante principal o accion de creacion destacada.
- Focus visible: `ring-ring/50` con ring de `3px` en componentes interactivos.
- Hover de receta: `hover:shadow-md`, `hover:border-primary/20` y escala de imagen, no levantar toda la pagina.

No construir profundidad con fondos decorativos pesados. Si una superficie no contiene una unidad repetible, modal o formulario, no la trates como card.

## Shapes

La forma base viene de `--radius: 0.625rem`.

- Controles e inputs: `rounded-md`.
- Cards y recipe cards: `rounded-xl`.
- Contenedores protagonistas o status blocks: `rounded-2xl` solo cuando hay espacio suficiente.
- Badges, avatares y accion central de bottom nav: `rounded-full`.
- Imagenes dentro de cards: recortadas por el contenedor, sin radios adicionales incoherentes.

No abusar de pill buttons. Las formas circulares o full radius deben indicar badges, avatares, filtros compactos o acciones tactiles claras.

## Components

### Buttons

Los botones viven en `src/components/ui/button.tsx` y usan CVA. Variantes actuales:

- `default`: accion principal verde.
- `secondary`: accion de apoyo naranja.
- `outline`: accion secundaria silenciosa.
- `ghost`: accion contextual o toolbar.
- `destructive`: accion irreversible.
- `link`: navegacion textual.

Tamanos: `sm`, `default`, `lg`, `icon`, `icon-sm`, `icon-lg`. Usar icon buttons para acciones conocidas cuando haya un icono Lucide claro; incluir texto cuando la accion no sea universal.

### Forms

Inputs, labels y mensajes de error siguen el estilo shadcn/Radix: altura `h-9`, borde `border-input`, foco con ring verde y errores en `destructive`. Agrupar campos con `space-y-2`; las acciones de submit en auth ocupan `w-full`.

### Cards

`Card` es una unidad de contenido con `bg-card`, `border`, `rounded-xl`, `py-6`, `px-6` interno y `shadow-sm`. Usar cards para formularios, previews de componentes, bloques de progreso y entidades repetidas. No meter cards dentro de cards salvo una necesidad funcional clara.

### RecipeCard

`RecipeCard` es el componente principal de descubrimiento. Debe comunicar imagen, titulo, descripcion breve, tiempo, raciones, autor, nivel e IA sin saturar.

- Vertical: exploracion en carruseles o grids.
- Horizontal: listas y resultados donde el texto importa mas.
- Compact: selecciones densas o recomendaciones pequenas.
- Interaccion: cursor, sombra en hover, borde primario tenue y `active:scale-[0.98]`.
- Si no hay imagen, usar placeholder neutro en `bg-muted`; cuando haya imagen, usar `object-cover`.

### Badges

Los badges son compactos y semanticos. `AIBadge` usa el token violeta; `LevelBadge` usa la escala de niveles. Mantener textos cortos y no usarlos como botones salvo que se implementen explicitamente como filtros accesibles.

### Bottom Navigation

La navegacion inferior es fija, con `bg-card/95`, blur, borde superior y altura `64px`. Tiene cinco destinos principales: Inicio, Explorar, Crear, IA y Perfil. La accion Crear se eleva como boton circular central de `56px` con sombra verde.

### Toasts, Dialogs, Sheets and Menus

Usar Radix/shadcn para overlays. Los overlays deben mantener contraste alto, foco accesible, cierre claro y copia breve. Los toasts con Sonner se muestran arriba y deben comunicar resultado, no instrucciones largas.

## Do's and Don'ts

Do:

- Usar tokens de `src/styles/tokens.css` y clases Tailwind semanticas.
- Crear variantes con CVA en `*.variants.ts` para componentes de negocio.
- Usar `cn()` para fusionar clases condicionales.
- Priorizar legibilidad, tactilidad y contraste en Cook Mode.
- Usar Lucide React para iconos de acciones y mantenerlos alineados con texto.
- Mantener textos de UI en espanol, directos y orientados a la accion.
- Validar responsive mobile primero, especialmente bottom nav, cards y formularios.

Don't:

- No hardcodear `green-*`, `orange-*`, `slate-*` u otros colores si existe un token.
- No crear `tailwind.config.js`; este proyecto usa Tailwind v4 CSS-first.
- No introducir estilos inline para resolver variantes visuales.
- No usar `@apply` extensivo para componentes; preferir clases en `className`.
- No llenar pantallas funcionales con heroes o decoracion que retrase la tarea principal.
- No usar gradientes, blobs u ornamentos como sustituto de imagenes reales de recetas.
- No ocultar estados interactivos: hover, active, disabled, invalid y focus-visible deben estar definidos.
- No depender solo del color para IA, nivel, exito, error o advertencia.
