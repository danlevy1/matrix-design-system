---
name: matrix-design-system
description: Build artifact UIs with the Matrix design system. Use whenever an artifact needs buttons or other UI controls that should follow Matrix styling.
---

# Matrix Design System

Matrix components are single-file React components that import only `react`, so they run in any artifact.

## How to use
1. Read the component file under `components/` that you need (available: __COMPONENT_LIST__).
2. Copy its CSS constant, style hook and component function into the artifact verbatim. Do not edit the CSS.
3. Style through props (`variant`, `size`, …), not Tailwind or inline styles. Layout around components is fine.
4. Never use `localStorage` or `sessionStorage`.
5. Dark mode is built in: components follow the viewer's `prefers-color-scheme`. Use `var(--mx-colors-surface-default)`, `var(--mx-colors-fg-default)`, `var(--mx-colors-fg-muted)` and `var(--mx-colors-border-default)` for the artifact's own background, text and borders so they switch too. To force a scheme, set `data-theme="light"` or `"dark"` on a container. Don't hard-code white or black backgrounds.

## Components
__COMPONENT_TABLE__
