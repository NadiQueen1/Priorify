import { getLists, createList, renameList, deleteList } from '../lib/api'

export const all = () => getLists()
export const create = name => createList(name)
export const rename = (id, name) => renameList(id, name)
export const remove = id => deleteList(id)
