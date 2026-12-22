'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createCycle(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const teamId = formData.get('teamId') as string
  const typeId = formData.get('typeId') as string
  const title = (formData.get('title') as string).trim()
  const amount = Number(formData.get('amount'))
  const dueDate = (formData.get('dueDate') as string) || null

  const { data, error } = await supabase
    .from('contribution_cycles')
    .insert({
      team_id: teamId,
      contribution_type_id: typeId,
      title,
      amount_expected_per_member: amount,
      due_date: dueDate,
      created_by: user.id,
    })
    .select('id')
    .single()

  if (error) throw error
  revalidatePath(`/teams/${teamId}/contributions`)
  redirect(`/teams/${teamId}/contributions/${data.id}`)
}