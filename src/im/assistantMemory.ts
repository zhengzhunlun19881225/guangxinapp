import {readLocal,saveLocal} from '../data';
import {assistantScope,personalAssistantId} from './assistantScope';

export const memoryCategories=['偏好','经验','事实'] as const;
export type MemoryCategory=typeof memoryCategories[number];
export type MemoryEntry={
  id:string;
  category:MemoryCategory;
  source:'你说的'|'任务复盘'|'网页';
  text:string;
  date:string;
  pinned?:boolean;
};
export type MemoryState={
  core:string;
  versions:{id:string;date:string;text:string}[];
  entries:MemoryEntry[];
  changes:{id:string;date:string;action:string;text:string}[];
};

const sampleEntries:MemoryEntry[]=[
  {id:'sample-1',category:'偏好',source:'你说的',date:'2026-11-25',text:'打开网页操作的时候在同一个网页不需要另外打开新的页签，直接在原页签上操作'},
  {id:'sample-2',category:'经验',source:'任务复盘',date:'2026-11-24',text:'没有新资讯时简报就该短：不硬凑内容，只把等待事项和流水线状态说清。'},
  {id:'sample-3',category:'经验',source:'任务复盘',date:'2026-11-23',text:'同类事项连续多日不变时，简报要压缩成一句「同前」，把篇幅让给当天真正的信息。'},
];

export function readAssistantMemory(id=personalAssistantId){
  return readLocal<MemoryState>(assistantScope(id)+'memory',{core:'',versions:[],entries:id===personalAssistantId?sampleEntries:[],changes:[]});
}

export function saveAssistantMemory(id:string,state:MemoryState){
  return saveLocal(assistantScope(id)+'memory',state);
}
