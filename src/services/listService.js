import {store} from './workspaceStore'
export async function all(){return store.read().lists}
export async function create(name){const d=store.read(),list={id:store.id(),name};d.lists.push(list);store.write(d);return list}
export async function rename(id,name){const d=store.read(),l=d.lists.find(x=>x.id===id);if(!l)throw new Error('List not found.');l.name=name;store.write(d);return l}
export async function remove(id){const d=store.read();d.lists=d.lists.filter(x=>x.id!==id);d.tasks=d.tasks.filter(x=>x.listId!==id);store.write(d);return true}
