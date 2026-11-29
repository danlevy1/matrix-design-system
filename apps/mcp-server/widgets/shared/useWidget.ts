import { useApp } from '@modelcontextprotocol/ext-apps/react'
import { THEME_ATTRIBUTE } from '@matrix/preset'
import { useCallback, useEffect, useState } from 'react'

export interface WidgetHost<T> {
  /** The latest tool result's structuredContent; null until the host sends it. */
  data: T | null
  setData: (data: T) => void
  /** Call a tool on this server and return its structuredContent. Throws on tool errors. */
  callTool: <R = unknown>(name: string, args: Record<string, unknown>) => Promise<R>
  /** Post a user message into the chat. Undefined when the host doesn't accept messages. */
  sendMessage?: (text: string) => Promise<void>
  error: Error | null
}

/** Outside an iframe there is no host to talk to. */
const standalone = typeof window !== 'undefined' && window.parent === window

/**
 * Connects a widget to its MCP Apps host: receives the tool result, follows
 * the host's light/dark theme, and calls server tools. In `vite` dev, opened
 * directly, it answers from the local dataset instead (see devTools.ts).
 */
export function useWidget<T>(name: string, initial: { tool: string; args: Record<string, unknown> }): WidgetHost<T> {
  return standalone ? useDevHost<T>(initial) : useMcpHost<T>(name)
}

function setTheme(theme: unknown) {
  if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute(THEME_ATTRIBUTE, theme)
}

function structured<R>(result: { structuredContent?: unknown; isError?: boolean; content?: unknown[] }): R {
  if (result.isError) {
    const text = (result.content as { type: string; text?: string }[] | undefined)?.find((c) => c.type === 'text')?.text
    throw new Error(text ?? 'Tool call failed')
  }
  return result.structuredContent as R
}

function useMcpHost<T>(name: string): WidgetHost<T> {
  const [data, setData] = useState<T | null>(null)
  const { app, error } = useApp({
    appInfo: { name: `matrix-${name}`, version: '0.1.0' },
    capabilities: {},
    onAppCreated: (app) => {
      app.addEventListener('toolresult', (result) => {
        if (!result.isError && result.structuredContent) setData(result.structuredContent as T)
      })
      app.addEventListener('hostcontextchanged', (ctx) => setTheme(ctx.theme))
    },
  })

  useEffect(() => {
    if (app) setTheme(app.getHostContext()?.theme)
  }, [app])

  const callTool = useCallback(
    async <R,>(tool: string, args: Record<string, unknown>) => {
      if (!app) throw new Error('Not connected to the host yet')
      return structured<R>(await app.callServerTool({ name: tool, arguments: args }))
    },
    [app],
  )

  // Only offer chat actions when the host says it accepts text messages.
  const sendMessage = app?.getHostCapabilities()?.message?.text
    ? async (text: string) => {
        await app.sendMessage({ role: 'user', content: [{ type: 'text', text }] })
      }
    : undefined

  return { data, setData, callTool, sendMessage, error }
}

function useDevHost<T>(initial: { tool: string; args: Record<string, unknown> }): WidgetHost<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)

  const callTool = useCallback(async <R,>(tool: string, args: Record<string, unknown>) => {
    if (!import.meta.env.DEV) throw new Error('Open this widget from an MCP Apps host.')
    const { devTools } = await import('./devTools')
    await new Promise((r) => setTimeout(r, 250)) // let loading states show
    return devTools[tool]!(args) as R
  }, [])

  useEffect(() => {
    const theme = new URLSearchParams(location.search).get('theme')
    setTheme(theme)
    callTool<T>(initial.tool, initial.args).then(setData, setError)
  }, [callTool, initial.tool])

  const sendMessage = async (text: string) => {
    console.info('[dev host] sendMessage:', text)
  }

  return { data, setData, callTool, sendMessage, error }
}
