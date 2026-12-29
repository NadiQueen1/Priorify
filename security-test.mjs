import { createClient } from '@supabase/supabase-js'

const make = () => createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY
)
async function signIn(email, password) {
  const client = make()
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw error
  return client
}

const a = await signIn('a@example.com', 'PASSWORD-A')
const b = await signIn('b@example.com', 'PASSWORD-B')

const { data: list, error } = await a.from('lists').insert({ name: 'Private' }).select().single()
if (error) throw error

const read = await b.from('lists').select().eq('id', list.id)
const edit = await b.from('lists').update({ name: 'Hacked' }).eq('id', list.id).select()
const add = await b.from('tasks').insert({ list_id: list.id, title: 'Intruder' })
const del = await b.from('lists').delete().eq('id', list.id).select()
const anon = await make().from('lists').select()

console.log('B cannot read:  ', read.data?.length === 0)
console.log('B cannot rename:', edit.data?.length === 0)
console.log('B cannot add:   ', Boolean(add.error))
console.log('B cannot delete:', del.data?.length === 0)
console.log('Visitor blocked:', Boolean(anon.error))

await a.from('lists').delete().eq('id', list.id)
