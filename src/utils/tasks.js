export const priorities = ['low', 'medium', 'high']

export function normalizePriority(value) {
  if (value == null || value === '') return 'medium'
  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase()
  return priorities.includes(normalized) ? normalized : null
}

export function mergeCreatedTask(requested, response) {
  if (!response || typeof response !== 'object' || response.id == null) {
    throw new Error('The backend did not return the created task.')
  }
  const task = { ...requested, ...response }
  if (response.dueDate == null && requested.dueDate != null) task.dueDate = requested.dueDate
  if (response.priority == null || (typeof response.priority === 'string' && !response.priority.trim())) {
    task.priority = requested.priority
  }
  if (response.recurrence == null) task.recurrence = requested.recurrence ?? 'none'
  if (response.subtasks == null) task.subtasks = requested.subtasks ?? []
  if (response.status == null) task.status = requested.status ?? (task.completed ? 'done' : 'todo')
  return task
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function dueStatus(dueDate, today = localDateKey()) {
  if (!isDateKey(dueDate)) return null
  if (dueDate < today) return 'overdue'
  if (dueDate === today) return 'today'
  return 'upcoming'
}

export function formatDueDate(dueDate) {
  if (!isDateKey(dueDate)) return ''
  const [year, month, day] = dueDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: year === new Date().getFullYear() ? undefined : 'numeric',
  })
}

export function dueReminders(items, today = localDateKey()) {
  return items.filter(task => !task.completed && isDateKey(task.dueDate) && task.dueDate <= today)
}

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase()
}

export function filterAndSortTasks(items, {
  status = 'All',
  priority = 'All',
  due = 'All',
  query = '',
  sort = 'due',
  today = localDateKey(),
} = {}) {
  const priorityRank = { high: 0, medium: 1, low: 2 }
  const terms = normalizeSearchText(query).trim().split(/\s+/).filter(Boolean)
  return items
    .filter(task => {
      const state = dueStatus(task.dueDate, today)
      const statusMatches = status === 'All'
        || (status === 'Open' && !task.completed)
        || (status === 'Done' && !!task.completed)
        || (status === 'Focus' && !task.completed && (normalizePriority(task.priority) === 'high' || state === 'today' || state === 'overdue'))
      const dueMatches = due === 'All' || due === state || (due === 'none' && state === null)
      const priorityMatches = priority === 'All' || normalizePriority(task.priority) === priority
      const title = normalizeSearchText(task.title)
      return statusMatches && dueMatches && priorityMatches && terms.every(term => title.includes(term))
    })
    .map((task, index) => ({ task, index }))
    .sort((a, b) => {
      if (sort === 'priority') {
        const rank = (priorityRank[normalizePriority(a.task.priority)] ?? 1) - (priorityRank[normalizePriority(b.task.priority)] ?? 1)
        if (rank) return rank
      }
      const aDue = isDateKey(a.task.dueDate) ? a.task.dueDate : null
      const bDue = isDateKey(b.task.dueDate) ? b.task.dueDate : null
      if (aDue && bDue && aDue !== bDue) return aDue.localeCompare(bDue)
      if (aDue && !bDue) return -1
      if (!aDue && bDue) return 1
      return a.index - b.index
    })
    .map(({ task }) => task)
}
