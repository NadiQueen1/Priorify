import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'
import { createDataApi } from './dataApi.js'

// Use the real Supabase SDK against a simulated database response. No live credentials needed.
function setup() {
  let nextId = 0
  const tables = { lists: [], tasks: [] }
  const calls = []
  const respond = (value, status = 200) => new Response(JSON.stringify(value), {
    status, headers: { 'Content-Type': 'application/json' },
  })
  const client = createClient('https://example.supabase.co', 'sb_publishable_example', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async (input, options) => {
      const url = new URL(typeof input === 'string' ? input : input.url)
      const method = options?.method || 'GET'
      const headers = new Headers(options?.headers)
      const body = options?.body ? JSON.parse(options.body) : undefined
      const table = url.pathname.split('/').pop()
      const rows = tables[table]
      if (!rows) return respond({ message: 'Unknown endpoint' }, 404)
      calls.push({ table, method, body, filters: Object.fromEntries(url.searchParams) })
      const matching = rows.filter(row => ['id', 'list_id', 'is_done'].every(field => {
        const filter = url.searchParams.get(field)
        return !filter || filter === 'eq.' + row[field]
      }))
      let result = matching
      if (method === 'POST') {
        if (table === 'tasks' && !tables.lists.some(list => list.id === body.list_id))
          return respond({ message: 'List not found', code: '23503' }, 409)
        const row = { ...(table === 'tasks' ? { is_done: false } : {}), ...body, id: String(++nextId), created_at: '2026-12-29T00:00:00Z' }
        rows.push(row)
        result = [row]
      } else if (method === 'PATCH') matching.forEach(row => Object.assign(row, body))
      else if (method === 'DELETE') {
        tables[table] = rows.filter(row => !matching.includes(row))
        if (table === 'lists') tables.tasks = tables.tasks.filter(task => !matching.some(list => list.id === task.list_id))
      }
      if (headers.get('Accept') === 'application/vnd.pgrst.object+json') {
        if (result.length !== 1) return respond({ message: 'No matching row', code: 'PGRST116' }, 406)
        return respond(result[0])
      }
      return respond(result)
    } },
  })
  return { api: createDataApi(client), calls }
}

test('list creation, retrieval, renaming and deletion use the Supabase SDK', async () => {
  const { api, calls } = setup()
  assert.deepEqual(await api.getLists(), [])
  const list = await api.createList('  School  ')
  assert.deepEqual(list, { id: '1', name: 'School' })
  assert.deepEqual(await api.getLists(), [list])
  assert.equal((await api.renameList(list.id, 'Assignments')).name, 'Assignments')
  await api.deleteList(list.id)
  assert.deepEqual(await api.getLists(), [])
  assert.equal(calls[1].body.name, 'School')
})

test('task CRUD preserves completed status, priority and due date in the React format', async () => {
  const { api, calls } = setup()
  const list = await api.createList('School')
  const task = await api.addTask(list.id, { title: 'Report', dueDate: '2026-12-30', priority: 'high' })
  assert.deepEqual(task, { id: '2', listId: list.id, title: 'Report', completed: false, dueDate: '2026-12-30', priority: 'high' })
  assert.equal(Object.hasOwn(calls[1].body, 'is_done'), false)
  assert.equal(calls[1].body.due_date, '2026-12-30')
  assert.equal(calls[1].body.priority, 'high')
  assert.deepEqual(await api.getTasks(list.id), [task])
  const updated = await api.updateTask(task.id, { completed: true, dueDate: null, priority: 'low', title: 'Final report' })
  assert.equal(updated.completed, true)
  assert.equal(updated.dueDate, null)
  assert.equal(updated.priority, 'low')
  assert.equal(updated.title, 'Final report')
  await api.deleteTask(task.id)
  assert.deepEqual(await api.getTasks(list.id), [])
})

test('required fields and invalid task values are rejected before querying the database', async () => {
  const { api, calls } = setup()
  await assert.rejects(api.createList('   '), /List name/)
  await assert.rejects(api.addTask('1', { title: '', priority: 'high' }), /Task title/)
  await assert.rejects(api.addTask('1', { title: 'Report', dueDate: '2026-02-30' }), /valid due date/)
  await assert.rejects(api.addTask('1', { title: 'Report', priority: 'urgent' }), /valid priority/)
  await assert.rejects(api.updateTask('1', { completed: 'true' }), /Invalid task status/)
  assert.equal(calls.length, 0)
})

test('missing records are not reported as successful edits or deletes', async () => {
  const { api } = setup()
  await assert.rejects(api.renameList('123', 'New name'), /No matching row/)
  await assert.rejects(api.deleteTask('123'), /No matching row/)
})

test('list deletion removes its related tasks in the simulated database', async () => {
  const { api } = setup()
  const list = await api.createList('Temporary list')
  await api.addTask(list.id, { title: 'One task' })
  await api.deleteList(list.id)
  assert.deepEqual(await api.getTasks(list.id), [])
})
