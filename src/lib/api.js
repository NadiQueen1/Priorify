import { supabase } from './supabase'
import { createDataApi } from './dataApi'

// Uses Developer 1's Supabase client, with the existing frontend's data shapes.
export const {
  getLists, createList, renameList, deleteList,
  getTasks, addTask, updateTask, deleteTask, clearCompleted,
} = createDataApi(supabase)
