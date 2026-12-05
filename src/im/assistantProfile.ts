import {readLocal} from '../data';
import {assistantScope,personalAssistantId} from './assistantScope';
export function assistantPortrait(id:string) {
  return id==='general'?'/assets/im/personal-assistant-profile.png':'/assets/im/assistant-portraits/'+id+'.webp';
}

export const assistantPortraits = [
  ['general','万能助手'],['programmer','程序员'],['developer','研发工程师'],['architect','架构师'],
  ['tester','测试工程师'],['operations','运维工程师'],['system-admin','系统管理员'],['researcher','研究员'],
  ['analyst','分析师'],['data-analyst','数据分析'],['writer','写作'],['translator','翻译'],
  ['assistant','助理'],['secretary','秘书'],['administration','行政'],['reception','前台'],
  ['hr','HR'],['accountant','财务会计'],['legal','法务'],['ceo','CEO'],['intern','实习生'],
].map(([id,label])=>({id,label,src:assistantPortrait(id)}));

export const roleFields = [
  ['department', '部门'],
  ['duties', '职责'],
  ['strengths', '擅长'],
  ['exclusions', '不负责'],
  ['uncertainties', '拿不准'],
] as const;

export const defaultPersona = '你是广智新数智员工的主管，是用户的默认入口。\n你擅长弄清用户真正要什么、判断该交给哪位数智员工做、验收别人交上来的东西。\n你说话简洁、具体，先给结论再给细节。';

export const defaultAssistantProfile = {
  name: '私人助理',
  position: '主管',
  avatar: assistantPortrait('programmer'),
  tags: ['统筹', '分工', '验收'],
  department: '',
  duties: '负责工作统筹、任务分工、成品验收，即时可处理的简短任务直接处理，其他尽量交给其他数智员工处理',
  strengths: '工作统筹、任务分工',
  exclusions: '长任务执行',
  uncertainties: '',
  persona: defaultPersona,
  model: 'deepseek-v4.1-flash-1017-v1',
  reasoning: '跟随模型',
  tools: '执行',
  notifications: '全部',
};

export type AssistantProfile = typeof defaultAssistantProfile;
export type ProfileVersion = {id:string;label:string;time:string;profile:Omit<AssistantProfile,'avatar'>};
export type AssistantProfileState = {profile:AssistantProfile;versions:ProfileVersion[]};

export function readAssistantProfile(id=personalAssistantId,defaults:AssistantProfile=defaultAssistantProfile):AssistantProfileState {
  const saved=readLocal<Partial<AssistantProfileState>>(assistantScope(id)+'profile',{});
  return {profile:{...defaults,...saved.profile},versions:saved.versions||[]};
}
