// Keeps database column names in one place. The React pages use camelCase.
export function createDataApi(supabase) {
  async function run(query) {
    const { data, error, status } = await query
    if (error) {
      const e = Object.assign(new Error(error.message || 'Could not save your changes.'), { status })
      if (status === 401 && typeof window !== 'undefined') window.dispatchEvent(new Event('session-expired'))
      throw e
    }
    return data
  }

  const listFields = 'id,name'
  const taskFields = 'id,list_id,title,is_done,due_date,priority'
  const listView = row => ({ id: row.id, name: row.name })
  const taskView = row => ({
    id: row.id,
    listId: row.list_id,
    title: row.title,
    completed: row.is_done,
    dueDate: row.due_date ?? null,
    priority: row.priority ?? 'medium',
  })

  function text(value, label) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 200)
      throw new Error(label + ' must contain between 1 and 200 characters.')
    return value.trim()
  }

  function date(value) {
    if (value === null || value === '') return null
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value)
      throw new Error('Enter a valid due date.')
    return value
  }

  function priority(value) {
    if (!['low', 'medium', 'high'].includes(value)) throw new Error('Choose a valid priority.')
    return value
  }

  function changes(body, creating = false) {
    const fields = {}
    if (creating || Object.hasOwn(body, 'title')) fields.title = text(body.title, 'Task title')
    if (!creating && Object.hasOwn(body, 'completed')) {
      if (typeof body.completed !== 'boolean') throw new Error('Invalid task status.')
      fields.is_done = body.completed
    }
    if (Object.hasOwn(body, 'dueDate')) fields.due_date = date(body.dueDate)
    if (Object.hasOwn(body, 'priority')) fields.priority = priority(body.priority)
    if (creating) {
      // New tasks use the database's default incomplete status.
      fields.due_date ??= null
      fields.priority ??= 'medium'
    }
    if (!Object.keys(fields).length) throw new Error('No changes were provided.')
    return fields
  }

  return {
    async getLists() {
      const rows = await run(supabase.from('lists').select(listFields).order('created_at'))
      return rows.map(listView)
    },
    async createList(name) {
      const row = await run(supabase.from('lists')
        .insert({ name: text(name, 'List name') }).select(listFields).single())
      return listView(row)
    },
    async renameList(id, name) {
      const row = await run(supabase.from('lists')
        .update({ name: text(name, 'List name') }).eq('id', id).select(listFields).single())
      return listView(row)
    },
    async deleteList(id) {
      // Asking for the deleted row means a missing or inaccessible list is not reported as success.
      const row = await run(supabase.from('lists').delete().eq('id', id).select(listFields).single())
      return listView(row)
    },
    async getTasks(listId) {
      const rows = await run(supabase.from('tasks')
        .select(taskFields).eq('list_id', listId).order('created_at'))
      return rows.map(taskView)
    },
    async addTask(listId, body) {
      const row = await run(supabase.from('tasks')
        .insert({ list_id: listId, ...changes(body, true) }).select(taskFields).single())
      return taskView(row)
    },
    async updateTask(id, body) {
      const row = await run(supabase.from('tasks')
        .update(changes(body)).eq('id', id).select(taskFields).single())
      return taskView(row)
    },
    async deleteTask(id) {
      const row = await run(supabase.from('tasks').delete().eq('id', id).select(taskFields).single())
      return taskView(row)
    },
    clearCompleted(listId) {
      return run(supabase.from('tasks').delete().eq('list_id', listId).eq('is_done', true))
    },
  }
}
