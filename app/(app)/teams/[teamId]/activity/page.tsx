import { createClient } from '@/lib/supabase/server'

export default async function ActivityPage(
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('audit_logs')
    .select('*, profiles!audit_logs_actor_id_fkey(full_name)')
    .eq('team_id', teamId)
    .order('created_at', { ascending: false })
    .limit(200)

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold">Activity log</h1>
      <ul className="divide-y border rounded">
        {logs?.map(l => (
          <li key={l.id} className="p-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-medium">{l.profiles?.full_name ?? 'Someone'}</span>
              <span className="text-xs text-gray-500">
                {new Date(l.created_at).toLocaleString()}
              </span>
            </div>
            <div className="text-gray-700">
              {l.action}
              {l.metadata && (
                <span className="text-gray-500 text-xs ml-2">{JSON.stringify(l.metadata)}</span>
              )}
            </div>
          </li>
        ))}
        {(!logs || logs.length === 0) && (
          <li className="p-3 text-sm text-gray-600">No activity yet.</li>
        )}
      </ul>
    </div>
  )
}