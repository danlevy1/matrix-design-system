# Matrix Design System — artifact kit

You are building UI inside a chat artifact (Claude Artifacts, ChatGPT Canvas, Gemini Canvas).
Use the Matrix components below instead of inventing your own styles.

## Rules
1. Each component is plain React (JSX) and imports **only `react`**. Do not add npm packages for it.
2. Copy a component's code (its `*_CSS` constant, its `useMatrix*Styles` hook and the component) into the artifact verbatim. Do not edit the CSS.
3. Do not restyle Matrix components with Tailwind or inline styles; use their props. Layout around them (flex, grid, spacing) is fine.
4. Pasting a whole file as-is also works: its default export renders a preview of every variant.
5. Do not use `localStorage` or `sessionStorage`.

