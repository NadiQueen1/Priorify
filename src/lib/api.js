import { supabase } from './supabase'

async function run(query) {
  const { data, error } = await query
  if (error) throw error
  return data
}

// Lists, each with its outstanding-task count
export async function getLists() {
  const lists = await run(
    supabase.from('lists').select('*, tasks(is_done)').order('created_at')
  )
  return lists.map(({ tasks, ...list }) => ({
    ...list,
    openCount: tasks.filter((t) => !t.is_done).length,
  }))
}

export const createList = (name) =>
  run(supabase.from('lists').insert({ name: name.trim() }).select().single())

export const renameList = (id, name) =>
  run(supabase.from('lists').update({ name: name.trim() }).eq('id', id).select().single())

export const deleteList = (id) =>
  run(supabase.from('lists').delete().eq('id', id).select().single())

export const getTasks = (listId) =>
  run(supabase.from('tasks').select('*').eq('list_id', listId).order('created_at'))

export const addTask = (listId, title, dueDate = null) =>
  run(supabase.from('tasks')
    .insert({ list_id: listId, title: title.trim(), due_date: dueDate || null })
    .select().single())

// changes: any of { title, is_done, due_date }
export const updateTask = (id, changes) =>
  run(supabase.from('tasks').update(changes).eq('id', id).select().single())

export const deleteTask = (id) =>
  run(supabase.from('tasks').delete().eq('id', id).select().single())

export const clearCompleted = (listId) =>
  run(supabase.from('tasks').delete().eq('list_id', listId).eq('is_done', true))
