import assert from 'node:assert/strict'
import test from 'node:test'
import { dueReminders, dueStatus, filterAndSortTasks, localDateKey, mergeCreatedTask } from './tasks.js'

test('localDateKey uses the local calendar date', () => {
  assert.equal(localDateKey(new Date(2026, 0, 2, 23, 30)), '2026-01-02')
})

test('dueStatus distinguishes overdue, due today, upcoming, and invalid dates', () => {
  assert.equal(dueStatus('2026-02-28', '2026-03-01'), 'overdue')
  assert.equal(dueStatus('2026-03-01', '2026-03-01'), 'today')
  assert.equal(dueStatus('2026-03-02', '2026-03-01'), 'upcoming')
  assert.equal(dueStatus('2026-02-30', '2026-03-01'), null)
})

test('dueReminders excludes completed tasks and future or invalid due dates', () => {
  const tasks = [
    { id: 'overdue', dueDate: '2026-02-28' },
    { id: 'today', dueDate: '2026-03-01' },
    { id: 'done', dueDate: '2026-02-28', completed: true },
    { id: 'future', dueDate: '2026-03-02' },
    { id: 'invalid', dueDate: '2026-02-30' },
  ]
  assert.deepEqual(dueReminders(tasks, '2026-03-01').map(task => task.id), ['overdue', 'today'])
})

test('filterAndSortTasks applies status and priority filters and sorts undated tasks last', () => {
  const tasks = [
    { id: 'undated', priority: 'high' },
    { id: 'later', dueDate: '2026-03-03', priority: 'high' },
    { id: 'sooner', dueDate: '2026-03-02', priority: 'low' },
    { id: 'done', dueDate: '2026-03-01', priority: 'high', completed: true },
  ]
  assert.deepEqual(
    filterAndSortTasks(tasks, { status: 'Open', priority: 'high' }).map(task => task.id),
    ['later', 'undated'],
  )
  assert.deepEqual(
    filterAndSortTasks(tasks, { status: 'All', sort: 'priority' }).map(task => task.id),
    ['done', 'later', 'undated', 'sooner'],
  )
})

test('filterAndSortTasks combines deadline filters with accent-insensitive, token-order-independent search', () => {
  const tasks = [
    { id: 'match', title: 'Résumé design review', dueDate: '2026-03-03', priority: 'high' },
    { id: 'overdue', title: 'Résumé design review', dueDate: '2026-02-28', priority: 'high' },
    { id: 'done', title: 'Résumé design review', dueDate: '2026-03-03', priority: 'high', completed: true },
    { id: 'other', title: 'Prepare launch', dueDate: '2026-03-03', priority: 'high' },
  ]
  assert.deepEqual(
    filterAndSortTasks(tasks, {
      status: 'Open',
      priority: 'high',
      due: 'upcoming',
      query: 'REVIEW resume',
      today: '2026-03-01',
    }).map(task => task.id),
    ['match'],
  )
})

test('filterAndSortTasks treats undated tasks separately from tasks due today', () => {
  const tasks = [
    { id: 'none', title: 'No date' },
    { id: 'today', title: 'Due today', dueDate: '2026-03-01' },
    { id: 'overdue', title: 'Overdue', dueDate: '2026-02-28' },
  ]
  assert.deepEqual(
    filterAndSortTasks(tasks, { due: 'none', today: '2026-03-01' }).map(task => task.id),
    ['none'],
  )
  assert.deepEqual(
    filterAndSortTasks(tasks, { due: 'today', today: '2026-03-01' }).map(task => task.id),
    ['today'],
  )
})

test('priority filtering accepts case and whitespace differences from API values', () => {
  const tasks = [
    { id: 'high', priority: 'HIGH' },
    { id: 'low', priority: ' Low ' },
    { id: 'default', priority: null },
    { id: 'unknown', priority: 'urgent' },
  ]
  assert.deepEqual(filterAndSortTasks(tasks, { priority: 'high' }).map(task => task.id), ['high'])
  assert.deepEqual(filterAndSortTasks(tasks, { priority: 'low' }).map(task => task.id), ['low'])
  assert.deepEqual(filterAndSortTasks(tasks, { priority: 'medium' }).map(task => task.id), ['default'])
})

test('mergeCreatedTask preserves requested priority when the API omits it', () => {
  const created = mergeCreatedTask(
    { title: 'Ship feature', dueDate: '2026-03-03', priority: 'high' },
    { id: 'task-1', title: 'Ship feature', completed: false },
  )
  assert.deepEqual(created, {
    id: 'task-1',
    title: 'Ship feature',
    completed: false,
    dueDate: '2026-03-03',
    priority: 'high',
    recurrence: 'none',
    subtasks: [],
    status: 'todo',
  })
})

test('mergeCreatedTask preserves recurrence, checklist, and workflow fields', () => {
  const requested = { title: 'Prepare report', priority: 'medium', recurrence: 'weekly', subtasks: [{ id: 's1', title: 'Research', completed: false }], status: 'in-progress' }
  const created = mergeCreatedTask(requested, { id: 'task-2', title: 'Prepare report', completed: false })
  assert.equal(created.recurrence, 'weekly')
  assert.deepEqual(created.subtasks, requested.subtasks)
  assert.equal(created.status, 'in-progress')
})

test('mergeCreatedTask reports an invalid create response', () => {
  assert.throws(
    () => mergeCreatedTask({ title: 'Ship feature', priority: 'low' }, { title: 'Ship feature' }),
    /backend did not return the created task/,
  )
})

test('Focus status surfaces open high-priority and due-now tasks only', () => {
  const tasks = [
    { id: 'urgent', priority: 'high' },
    { id: 'today', priority: 'low', dueDate: '2026-03-01' },
    { id: 'late', priority: 'medium', dueDate: '2026-02-28' },
    { id: 'later', priority: 'high', dueDate: '2026-03-05' },
    { id: 'finished', priority: 'high', completed: true },
  ]
  assert.deepEqual(
    filterAndSortTasks(tasks, { status: 'Focus', today: '2026-03-01' }).map(task => task.id),
    ['late', 'today', 'later', 'urgent'],
  )
})
