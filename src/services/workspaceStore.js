const SESSION='priorify-demo-session'
const key=()=>`priorify-workspace-${localStorage.getItem(SESSION)||'guest'}`
const read=()=>{try{return JSON.parse(localStorage.getItem(key())||'{"lists":[],"tasks":[]}')}catch{return {lists:[],tasks:[]}}}
const write=data=>localStorage.setItem(key(),JSON.stringify(data))
export const store={read,write,id:()=>globalThis.crypto?.randomUUID?.()||`task-${Date.now()}-${Math.random().toString(16).slice(2)}`}
