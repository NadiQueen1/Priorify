import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

const live = process.argv.includes('--live')
const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
const make = () => createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

async function signIn(email, password) {
  const client = make()
  const { data, error } = await client.auth.signInWithPassword({ email, password })
  assert.ifError(error)
  return { client, id: data.user.id }
}

function allowed(result) {
  assert.ifError(result.error)
  return result.data
}

function blocked(result) {
  // RLS may return no visible rows rather than an error.
  if (result.error) {
    assert.ok(['42501', '23503', 'PGRST301', 'PGRST116'].includes(result.error.code), 'Unexpected failure: ' + result.error.message)
  } else {
    assert.deepEqual(result.data, [])
  }
}

test('live Supabase: two separate test users cannot access each other’s data', { skip: !live }, async () => {
  for (const name of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'TEST_A_EMAIL', 'TEST_A_PASSWORD', 'TEST_B_EMAIL', 'TEST_B_PASSWORD'])
    assert.ok(process.env[name], 'Set ' + name + ' in your local .env file first.')
  assert.ok(key.startsWith('sb_publishable_') || (() => {
    try { return JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role === 'anon' } catch { return false }
  })(), 'Use only a publishable or legacy anon key.')

  const a = await signIn(process.env.TEST_A_EMAIL, process.env.TEST_A_PASSWORD)
  const b = await signIn(process.env.TEST_B_EMAIL, process.env.TEST_B_PASSWORD)
  assert.notEqual(a.id, b.id, 'Use two different confirmed test accounts.')
  const tag = 'Security test ' + Date.now()
  let listId, bListId, rogueTaskId

  try {
    const list = allowed(await a.client.from('lists').insert({ name: tag }).select().single())
    listId = list.id
    const task = allowed(await a.client.from('tasks').insert({ list_id: listId, title: tag, priority: 'high' }).select().single())
    bListId = allowed(await b.client.from('lists').insert({ name: tag + ' B' }).select().single()).id

    assert.equal(allowed(await a.client.from('lists').select().eq('id', listId)).length, 1)
    assert.equal(allowed(await b.client.from('lists').select().eq('id', bListId)).length, 1)
    blocked(await b.client.from('lists').select().eq('id', listId))
    blocked(await a.client.from('lists').select().eq('id', bListId))
    blocked(await b.client.from('lists').update({ name: tag + ' changed' }).eq('id', listId).select())
    blocked(await b.client.from('lists').delete().eq('id', listId).select())
    blocked(await b.client.from('tasks').select().eq('id', task.id))
    blocked(await b.client.from('tasks').update({ is_done: true }).eq('id', task.id).select())
    blocked(await b.client.from('tasks').delete().eq('id', task.id).select())
    const crossList = await b.client.from('tasks').insert({ list_id: listId, title: tag + ' cross-list' }).select()
    rogueTaskId = crossList.data?.[0]?.id
    assert.ok(crossList.error, 'User B was able to add a task to user A’s list.')
    assert.ok(['42501', '23503'].includes(crossList.error.code), 'Unexpected insert error: ' + crossList.error.message)
    blocked(await make().from('lists').select().eq('id', listId))
    blocked(await make().from('tasks').select().eq('id', task.id))
    assert.equal(allowed(await a.client.from('tasks').select().eq('id', task.id))[0].priority, 'high')
  } finally {
    if (rogueTaskId) await b.client.from('tasks').delete().eq('id', rogueTaskId)
    if (listId) await a.client.from('lists').delete().eq('id', listId)
    if (bListId) await b.client.from('lists').delete().eq('id', bListId)
    await a.client.auth.signOut({ scope: 'local' })
    await b.client.auth.signOut({ scope: 'local' })
  }
})
