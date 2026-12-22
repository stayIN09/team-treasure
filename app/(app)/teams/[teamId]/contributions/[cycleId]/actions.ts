'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function setPaymentStatus(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const cycleId = formData.get('cycleId') as string
  const teamId = formData.get('teamId') as string
  const memberId = formData.get('memberId') as string
  const status = formData.get('status') as 'paid' | 'pending' | 'not_paid'

  const { data: cycle } = await supabase
    .from('contribution_cycles')
    .select('amount_expected_per_member')
    .eq('id', cycleId)
    .single()
  if (!cycle) throw new Error('Cycle not found')

  const amount = status === 'paid' ? cycle.amount_expected_per_member : 0

  const { data: existing } = await supabase
    .from('payments')
    .select('id')
    .eq('cycle_id', cycleId)
    .eq('member_id', memberId)
    .maybeSingle()

  if (existing) {
    const { error } = await supabase
      .from('payments')
      .update({ status, amount, updated_by: user.id, updated_at: new Date().toISOString() })
      .eq('id', existing.id)
    if (error) throw error
  } else {
    const { error } = await supabase
      .from('payments')
      .insert({
        cycle_id: cycleId, team_id: teamId, member_id: memberId,
        status, amount, recorded_by: user.id,
      })
    if (error) throw error
  }

  revalidatePath(`/teams/${teamId}/contributions/${cycleId}`)
  revalidatePath(`/teams/${teamId}`)
}