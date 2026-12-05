import type { H3Event } from "h3"
import { serverSupabaseClient } from "#supabase/server"

export async function getServerUser(event: H3Event) {
  const client = await serverSupabaseClient(event)
  const { data } = await client.auth.getClaims()
  return data?.claims?.sub ? { id: data.claims.sub } : null
}

export const getAuthedClient = serverSupabaseClient
