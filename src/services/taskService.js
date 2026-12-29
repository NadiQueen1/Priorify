import { getTasks, addTask, updateTask, deleteTask } from '../lib/api'

export const all = listId => getTasks(listId)
export const create = (listId, task) => addTask(listId, task)
export const update = (id, body) => updateTask(id, body)
export const remove = id => deleteTask(id)
