'use client'
import {Page,Card} from '@/components/ui'
import {useData} from '@/services/workspace'
export default function Dashboard(){const data=useData();return <Page title="Mission Control"><Card title="Today's priorities">{data.tasks.filter(t=>!t.done&&t.important).map(t=><p key={t.id}>{t.title}</p>)}</Card></Page>}
