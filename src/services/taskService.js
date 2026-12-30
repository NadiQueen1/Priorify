import {store} from './workspaceStore'
export async function all(listId){return store.read().tasks.filter(t=>t.listId===listId)}
export async function create(listId,task){const d=store.read();if(!d.lists.some(l=>l.id===listId))throw new Error('List not found.');const item={id:store.id(),listId,...task,completed:!!task.completed,status:task.status||'todo',subtasks:task.subtasks||[]};d.tasks.push(item);store.write(d);return item}
export async function update(id,body){const d=store.read(),t=d.tasks.find(x=>x.id===id);if(!t)throw new Error('Task not found.');Object.assign(t,body);if(body.completed!==undefined&&body.status===undefined)t.status=body.completed?'done':'todo';if(body.status!==undefined)t.completed=body.status==='done';store.write(d);return t}
export async function remove(id){const d=store.read();d.tasks=d.tasks.filter(t=>t.id!==id);store.write(d);return true}
