import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function TeamDashboard(
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params
  const supabase = await createClient()

  const { data: cycles } = await supabase
    .from('contribution_cycles')
    .select('id, title, due_date, amount_expected_per_member, contribution_types(name)')
    .eq('team_id', teamId)
    .eq('status', 'open')
    .order('due_date', { ascending: true })

  const { data: payments } = await supabase
    .from('payments')
    .select('cycle_id, member_id, status, amount')
    .eq('team_id', teamId)
    .eq('voided', false)

  const agg = new Map<string, { paid: number; pending: number; not_paid: number; total: number }>()
  payments?.forEach(p => {
    const a = agg.get(p.cycle_id) ?? { paid: 0, pending: 0, not_paid: 0, total: 0 }
    if (p.status === 'paid') a.paid += 1
    else if (p.status === 'pending') a.pending += 1
    else if (p.status === 'not_paid') a.not_paid += 1
    if (p.status === 'paid') a.total += Number(p.amount)
    agg.set(p.cycle_id, a)
  })

  const currentCycle = cycles?.[0]
  const { data: members } = currentCycle
    ? await supabase
      .from('memberships')
      .select('user_id, role, profiles(full_name)')
      .eq('team_id', teamId)
      .eq('status', 'active')
      .order('created_at')
    : { data: [] }

  const currentPayments = new Map(
    (payments ?? [])
      .filter(payment => payment.cycle_id === currentCycle?.id)
      .map(payment => [payment.member_id, payment])
  )
  const currentCounts = currentCycle
    ? agg.get(currentCycle.id) ?? { paid: 0, pending: 0, not_paid: 0, total: 0 }
    : null
  const target = Number(currentCycle?.amount_expected_per_member ?? 0) * (members?.length ?? 0)
  const progress = target > 0
    ? Math.min(100, Math.round(((currentCounts?.total ?? 0) / target) * 100))
    : 0

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Team overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Sunday collection</h1>
          <p className="mt-1 text-sm text-slate-500">A clear view of what came in and who still needs to pay.</p>
        </div>
        <Link
          href={`/teams/${teamId}/contributions`}
          className="inline-flex items-center justify-center rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          View all contributions
        </Link>
      </header>

      {currentCycle && currentCounts ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-emerald-50/70 px-5 py-5 sm:px-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
(Array.isArray(SOMETHING.contribution_types)
  ? SOMETHING.contribution_types[0]?.name
  : SOMETHING.contribution_types?.name)
                  </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-950">{currentCycle.title}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {currentCycle.amount_expected_per_member} per member
                  {currentCycle.due_date ? ` · due ${currentCycle.due_date}` : ''}
                </p>
              </div>
              <Link
                href={`/teams/${teamId}/contributions/${currentCycle.id}`}
                className="inline-flex items-center justify-center rounded-lg border border-emerald-800/20 bg-white px-4 py-2.5 text-sm font-medium text-emerald-900 transition hover:bg-emerald-100"
              >
                Manage payments
              </Link>
            </div>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">Collected</span>
                <span className="font-semibold tabular-nums text-slate-950">
                  {currentCounts.total} <span className="font-normal text-slate-500">of {target}</span>
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-emerald-100"
                role="progressbar"
                aria-label="Collection progress"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                <span><b className="text-emerald-800">{currentCounts.paid}</b> paid</span>
                <span><b className="text-amber-700">{currentCounts.pending}</b> pending</span>
                <span><b className="text-rose-700">{Math.max(0, (members?.length ?? 0) - currentCounts.paid - currentCounts.pending)}</b> not paid</span>
              </div>
            </div>
          </div>

          <div className="px-5 py-5 sm:px-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Member payments</h3>
              <span className="text-xs text-slate-500">{members?.length ?? 0} members</span>
            </div>
            {members && members.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {members.map(member => {
                  const payment = currentPayments.get(member.user_id)
                  const status = payment?.status ?? 'not_paid'
                  const statusLabel = status === 'paid' ? 'Paid' : status === 'pending' ? 'Pending' : 'Not paid'
                  const statusStyle = status === 'paid'
                    ? 'bg-emerald-50 text-emerald-800'
                    : status === 'pending'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-slate-100 text-slate-600'
                  const name = Array.isArray(member.profiles)
                    ? member.profiles[0]?.full_name
: (member.profiles as { full_name?: string } | null)?.full_name
                  return (
                    <li key={member.user_id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                          {(name || '?').trim().slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">{name || 'Unnamed member'}</p>
                          <p className="text-xs capitalize text-slate-500">{member.role}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle}`}>
                        {statusLabel}
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                Add members to this team to start tracking payments.
              </p>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <p className="text-sm font-semibold text-slate-900">No open collections yet</p>
          <p className="mt-1 text-sm text-slate-500">Create a contribution to start tracking who has paid.</p>
          <Link
            href={`/teams/${teamId}/contributions`}
            className="mt-4 inline-flex rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Create a contribution
          </Link>
        </section>
      )}

      {cycles && cycles.length > 1 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Other open collections</h2>
            <Link href={`/teams/${teamId}/contributions`} className="text-sm font-medium text-emerald-800 hover:text-emerald-950">
              See all
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {cycles.slice(1).map(cycle => {
              const counts = agg.get(cycle.id) ?? { paid: 0, pending: 0, not_paid: 0, total: 0 }
              return (
                <li key={cycle.id}>
                  <Link
                    href={`/teams/${teamId}/contributions/${cycle.id}`}
                    className="flex h-full items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{cycle.title}</p>
<p className="mt-1 text-xs text-slate-500">
  {(Array.isArray(cycle.contribution_types)
    ? cycle.contribution_types[0]?.name
    : (cycle.contribution_types as { name?: string } | null)?.name) || 'Unnamed contribution'}
</p>                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums text-slate-900">{counts.total} collected</p>
                      <p className="mt-1 text-xs text-slate-500">{counts.paid} of {members?.length ?? 0} paid</p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}