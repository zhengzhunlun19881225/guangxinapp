import {readLocal,type Message} from '../data';
import type {ChatMessage} from './data';
import {assistantPortrait,defaultAssistantProfile,readAssistantProfile,type AssistantProfile} from './assistantProfile';
import {assistantScope,personalAssistantId} from './assistantScope';
export {personalAssistantId} from './assistantScope';

export const messagingTabs={
  im:'会话',
  contacts:'通讯录',
  'im-assistant':'助理',
} as const;
export type MessagingTab=keyof typeof messagingTabs;
export function isMessagingTab(route:string):route is MessagingTab {
  return Object.hasOwn(messagingTabs,route);
}

export const assistantSections=['pinned','expert','group'] as const;
export const assistantEntriesKey='im-assistant-added';
export const personalDraftKey='im-assistant-composer-draft';

export function readAssistantDraft(scope=assistantScope()){
  return readLocal(scope+'composer-draft',{text:readLocal(scope+'composer-text',''),skillTitle:''});
}

export const personalPrompts=[
  {label:'PPT生成',text:'请根据我提供的材料制作一份六页的项目周报 PPT，包含进度、风险和下周计划。'},
  {label:'视频生成',text:'请生成一段约五秒的短视频：一只金毛犬在夕阳下的海滩奔跑，单个连续镜头。'},
  {label:'图片生成',text:'请生成一张简洁的办公桌插画，柔和自然光，不包含文字。'},
  {label:'资讯简报',text:'请用实际抓取的新闻整理今日科技简报，标明采集时间和原始来源，抓取失败时如实说明。'},
  {label:'文档创作',text:'请把我提供的项目材料整理为商务风格 Word 文档，保留事实并提供可下载的 docx 文件。'},
] as const;
type AssistantSection=typeof assistantSections[number];
export type AssistantEntry={
  id:string;
  title:string;
  section:AssistantSection;
  avatar:string;
  unread?:number;
  welcome?:string;
  welcomeTime?:string;
  department?:string;
  duties?:string;
  persona?:string;
  memberIds?:string[];
};
const defaultEntries:AssistantEntry[]=[
  {id:personalAssistantId,title:'私人助理',section:'pinned',avatar:defaultAssistantProfile.avatar,unread:1},
  {id:'browser-expert',title:'浏览器操作助手',section:'expert',avatar:assistantPortrait('developer'),unread:2,welcome:'你好，我是浏览器操作助手。你可以在这里记录网页相关的任务。'},
  {id:'browser-group',title:'浏览器操作',section:'group',avatar:'/assets/im/assistant-portraits/browser-group.webp'},
  {id:'research-group',title:'集团经营数据研究',section:'group',avatar:'/assets/im/assistant-portraits/research-group.webp'},
];

export function readAssistantEntries() {
  const entries=[...defaultEntries,...readLocal<AssistantEntry[]>(assistantEntriesKey,[])];
  return entries.map(entry=>{
    const {profile}=readAssistantProfile(entry.id,assistantProfileDefaults(entry));
    return {...entry,title:profile.name,avatar:profile.avatar};
  });
}

export function assistantProfileDefaults(entry?:AssistantEntry):AssistantProfile {
  if(!entry||entry.id===personalAssistantId)return defaultAssistantProfile;
  return {
    ...defaultAssistantProfile,
    name:entry.title,avatar:entry.avatar,position:entry.section==='group'?'协作群':'数智员工',
    tags:[],department:entry.department||'',duties:entry.duties||'',strengths:'',exclusions:'',
    persona:entry.persona||'你是'+entry.title+'。'+(entry.duties?'你负责'+entry.duties+'。':''),
  };
}

export function collaborationCandidates(entries:AssistantEntry[]){
  const finance:AssistantEntry={
    id:'finance-researcher',title:'财务数据研究员',section:'expert',avatar:assistantPortrait('researcher'),
  };
  return [finance,...entries.filter(entry=>entry.section==='expert')];
}

export function assistantMessages(entry:AssistantEntry):ChatMessage[] {
  return entry.welcome?[{id:'welcome',side:'in',text:entry.welcome,time:entry.welcomeTime}]:[];
}

export function readAssistantMessages(id=personalAssistantId,entry?:AssistantEntry):Message[] {
  const saved=readLocal<Message[]|null>(assistantScope(id)+'ai-messages',null);
  if(saved)return saved;
  const legacy=readLocal<Record<string,ChatMessage[]>>('im2-messages',{})['assistant-'+id]||
    (entry?assistantMessages(entry):[]);
  return legacy.flatMap(message=>(message.id!=='welcome'||id!==personalAssistantId)&&(message.text||message.image||message.attachment)?
    [{role:message.side==='out'?'user':'assistant',text:message.text||'',image:message.image,time:message.time,read:message.read,plain:message.side==='in',legacyAttachment:message.attachment}]:[]);
}
