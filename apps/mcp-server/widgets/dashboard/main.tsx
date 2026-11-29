import { useState } from 'react'
import type { MetricsDashboard, MetricsRange } from '../../src/data/schema'
import { mount } from '../shared/mount'
import { ErrorNote, Loading } from '../shared/ui'
import { useWidget } from '../shared/useWidget'
import { DashboardView } from './DashboardView'

const INITIAL = { tool: 'get_metrics_dashboard', args: {} }

function DashboardApp() {
  const { data, setData, callTool, error } = useWidget<MetricsDashboard>('dashboard', INITIAL)
  const [pending, setPending] = useState<MetricsRange | null>(null)
  const [actionError, setActionError] = useState<Error | null>(null)
  if (error) return <ErrorNote error={error} />
  if (!data) return <Loading />
  return (
    <>
      <DashboardView
        data={data}
        pending={pending}
        onRange={async (range) => {
          setPending(range)
          setActionError(null)
          try {
            setData(await callTool<MetricsDashboard>('get_metrics_dashboard', { range }))
          } catch (e) {
            setActionError(e as Error)
          } finally {
            setPending(null)
          }
        }}
      />
      {actionError && <ErrorNote error={actionError} />}
    </>
  )
}

mount(DashboardApp)
