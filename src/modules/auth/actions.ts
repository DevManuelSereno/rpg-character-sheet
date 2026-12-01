'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '../../lib/supabase/server'
import { loginErrorMessage, loginSchema } from './login'

export type LoginState = { email: string; error?: string; fields?: { email?: string; password?: string } }

export async function signIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '')
  const parsed = loginSchema.safeParse({ email, password: String(formData.get('password') ?? '') })

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error)
    return { email, fields: { email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] } }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return { email, error: loginErrorMessage(error) }

  redirect('/')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
