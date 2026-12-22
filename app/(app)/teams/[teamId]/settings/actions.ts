'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createType(formData: FormData) {
  const supabase = await createClient()
  const teamId = formData.get('teamId') as string
  const name = (formData.get('name') as string).trim()
  const amount = Number(formData.get('amount'))
  const frequency = formData.get('frequency') as 'one_time' | 'recurring'

  await supabase.from('contribution_types').insert({
    team_id: teamId, name, amount, frequency,
  })
  revalidatePath(`/teams/${teamId}/settings`)
}

export async function toggleType(formData: FormData) {
  const supabase = await createClient()
  const teamId = formData.get('teamId') as string
  const id = formData.get('id') as string
  const active = formData.get('active') === 'true'
  await supabase.from('contribution_types').update({ active }).eq('id', id)
  revalidatePath(`/teams/${teamId}/settings`)
}