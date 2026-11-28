import skill from '../../../node_modules/@matrix/artifacts/dist/skill/matrix-design-system/SKILL.md?raw'

export const GET = () => new Response(skill, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
