import { useState } from 'react'
import type { ProjectDetail } from '../../src/data/schema'
import { mount } from '../shared/mount'
import { ErrorNote, Loading } from '../shared/ui'
import { useWidget } from '../shared/useWidget'
import { ProjectView } from './ProjectView'

const INITIAL = { tool: 'get_project', args: { projectId: 'prj_002' } }

function ProjectApp() {
  const { data, sendMessage, error } = useWidget<ProjectDetail>('project', INITIAL)
  const [asking, setAsking] = useState(false)
  if (error) return <ErrorNote error={error} />
  if (!data) return <Loading />
  const send = sendMessage
  return (
    <ProjectView
      data={data}
      asking={asking}
      onAskForUpdate={
        send &&
        (async () => {
          setAsking(true)
          try {
            await send(`Draft a short status update for the “${data.project.name}” project (${data.project.id}) for its team.`)
          } finally {
            setAsking(false)
          }
        })
      }
    />
  )
}

mount(ProjectApp)
