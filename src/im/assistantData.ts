import {imageFor,readLocal,type Message} from '../data';
import {imAsset,type ChatMessage} from './data';
import {defaultAssistantProfile,readAssistantProfile} from './assistantProfile';

export const messagingTabs={
  im:'会话',
  contacts:'通讯录',
  'im-assistant':'助理',
} as const;
export type MessagingTab=keyof typeof messagingTabs;
export function isMessagingTab(route:string):route is MessagingTab {
  return Object.hasOwn(messagingTabs,route);
}

export const assistantSections={pinned:'置顶',expert:'专家团',group:'协作群'} as const;
export const personalAssistantId='personal';
export const personalMessagesKey='im-assistant-ai-messages';
export const personalDraftKey='im-assistant-composer-draft';

export function readPersonalDraft(){
  return readLocal(personalDraftKey,{text:readLocal('im-assistant-composer-text',''),skillTitle:''});
}

export const personalPrompts=[
  {label:'PPT生成',text:'请根据我提供的材料制作一份六页的项目周报 PPT，包含进度、风险和下周计划。'},
  {label:'视频生成',text:'请生成一段约五秒的短视频：一只金毛犬在夕阳下的海滩奔跑，单个连续镜头。'},
  {label:'图片生成',text:'请生成一张简洁的办公桌插画，柔和自然光，不包含文字。'},
  {label:'资讯简报',text:'请用实际抓取的新闻整理今日科技简报，标明采集时间和原始来源，抓取失败时如实说明。'},
  {label:'文档创作',text:'请把我提供的项目材料整理为商务风格 Word 文档，保留事实并提供可下载的 docx 文件。'},
] as const;
type AssistantSection=keyof typeof assistantSections;
export type AssistantEntry={
  id:string;
  title:string;
  section:AssistantSection;
  avatar:string;
  unread?:number;
  welcome?:string;
};
const assistantAvatar=imageFor('0:5971');
const defaultEntries:AssistantEntry[]=[
  {id:personalAssistantId,title:'私人助理',section:'pinned',avatar:assistantAvatar,unread:1},
  {id:'browser-expert',title:'浏览器操作助手',section:'expert',avatar:assistantAvatar,unread:2,welcome:'你好，我是浏览器操作助手。你可以在这里记录网页相关的任务。'},
  {id:'browser-group',title:'浏览器操作',section:'group',avatar:imAsset('group-0')},
  {id:'research-group',title:'集团经营数据研究',section:'group',avatar:imAsset('group-1')},
];

export function readAssistantEntries() {
  const {profile}=readAssistantProfile();
  return [...defaultEntries.map(entry=>entry.id===personalAssistantId?{
    ...entry,title:profile.name,avatar:profile.avatar===defaultAssistantProfile.avatar?entry.avatar:profile.avatar,
  }:entry),...readLocal<AssistantEntry[]>('im-assistant-added',[])];
}

export function assistantMessages(entry:AssistantEntry):ChatMessage[] {
  return entry.welcome?[{id:'welcome',side:'in',text:entry.welcome}]:[];
}

export function readPersonalMessages():Message[] {
  const legacy=readLocal<Record<string,ChatMessage[]>>('im2-messages',{})['assistant-'+personalAssistantId]||[];
  const earlier:Message[]=legacy.flatMap(message=>message.id!=='welcome'&&(message.text||message.image)?
    [{role:message.side==='out'?'user':'assistant',text:message.text||'',image:message.image,time:message.time,read:message.read,plain:message.side==='in'}]:[]);
  return readLocal(personalMessagesKey,earlier);
}

export function newAssistantEntry(section:'expert'|'group',title:string):AssistantEntry {
  return {id:crypto.randomUUID(),title,section,avatar:section==='expert'?assistantAvatar:imAsset('group-0')};
}
