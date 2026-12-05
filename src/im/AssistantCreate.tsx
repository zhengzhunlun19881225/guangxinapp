import {useId,useRef,useState,type FormEvent} from 'react';
import {Check} from 'lucide-react';
import {assets} from '../assets';
import AppNavBar,{NavBackIcon} from '../components/AppNavBar';
import useFormKeyboard from '../components/useFormKeyboard';
import {readLocal,saveLocal} from '../data';
import {assistantEntriesKey,collaborationCandidates,personalAssistantId,readAssistantEntries,type AssistantEntry} from './assistantData';
import {assistantPortraits} from './assistantProfile';
import './assistant-create.css';

export type AssistantCreateKind='assistant'|'group';
type Props={
  kind:AssistantCreateKind;
  close:()=>void;
  created:()=>void;
  height:number;
};

const designer={
  name:'设计师',
  duties:'做报告、看板、幻灯片、海报、原型和架构图这类页面',
  portrait:assistantPortraits.find(choice=>choice.id==='analyst')!,
};
const groupPresetIds=['finance-researcher','browser-expert'];

export default function AssistantCreate({kind,close,created,height}:Props) {
  const id=useId();
  const nameInput=useRef<HTMLInputElement>(null);
  const [entries]=useState(readAssistantEntries);
  const [name,setName]=useState('');
  const [department,setDepartment]=useState('');
  const [duties,setDuties]=useState('');
  const [portrait,setPortrait]=useState(assistantPortraits[0]);
  const [selected,setSelected]=useState<string[]>([]);
  const [error,setError]=useState('');
  const keyboard=useFormKeyboard();
  const isGroup=kind==='group';
  const groupPresets=collaborationCandidates(entries).filter(entry=>groupPresetIds.includes(entry.id));
  const members=groupPresets.filter(entry=>selected.includes(entry.id));
  const supervisor=entries.find(entry=>entry.id===personalAssistantId)!;
  const roster=[supervisor,...members];
  const canCreate=isGroup?members.length>0:Boolean(name.trim()&&duties.trim());

  function fillPreset() {
    setName(designer.name);
    setDuties(designer.duties);
    setPortrait(designer.portrait);
    setError('');
    nameInput.current?.focus();
  }

  function choosePortrait(choice:typeof portrait) {
    setPortrait(choice);
    setName(choice.label);
    setError('');
  }

  function toggleMember(memberId:string) {
    setSelected(current=>current.includes(memberId)
      ?current.filter(id=>id!==memberId)
      :[...current,memberId]);
    setError('');
  }

  function create(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!canCreate)return;
    const title=name.trim()||Array.from(members.map(member=>member.title).join('、')).slice(0,25).join('');
    const section=isGroup?'group':'expert';
    if(readAssistantEntries().some(entry=>entry.section===section&&entry.title===title)){
      setError(isGroup?'已有同名协作群':'已有同名助理');
      return;
    }
    const responsibilities=duties.trim();
    const welcomeTime=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
    const entry:AssistantEntry=isGroup?{
      id:crypto.randomUUID(),title,section,avatar:members[0].avatar,welcomeTime,
      duties:responsibilities||undefined,
      memberIds:roster.map(member=>member.id),
      welcome:'群成员：'+roster.map(member=>member.title).join('、')+(responsibilities?'。群职责：'+responsibilities:''),
    }:{
      id:crypto.randomUUID(),title,section,avatar:portrait.src,welcomeTime,
      department:department.trim()||undefined,duties:responsibilities,
      persona:'你是'+title+'，负责'+responsibilities+'。',
      welcome:'你好，我是'+title+'。我负责'+responsibilities+'。',
    };
    if(!saveLocal(assistantEntriesKey,[...readLocal<AssistantEntry[]>(assistantEntriesKey,[]),entry])){
      setError('保存失败，请重试');
      return;
    }
    created();
  }

  const field=(key:string,label:string,value:string,onChange:(next:string)=>void,options:{
    hint?:string;placeholder?:string;maxLength?:number;required?:boolean;
  }={})=><div className="assistant-create-field">
    <div className="assistant-create-label">
      <label htmlFor={id+key}>{label}</label>
      {options.hint&&<span id={id+key+'-hint'}>{options.hint}</span>}
    </div>
    <input id={id+key} ref={key==='assistant-name'?nameInput:undefined} value={value}
      onChange={event=>{onChange(event.target.value);setError('')}} placeholder={options.placeholder}
      maxLength={options.maxLength} required={options.required} autoComplete="off"
      aria-describedby={options.hint?id+key+'-hint':undefined}/>
  </div>;

  const form=<form className="assistant-create-form" onSubmit={create} onFocus={keyboard.onFocus} onBlur={keyboard.onBlur}>
      <div className="assistant-create-body">
        {isGroup?<>
          <section className="assistant-create-card assistant-create-group-presets" aria-labelledby={id+'-presets'}>
            <h2 id={id+'-presets'} className="assistant-create-help">点选要拉进群的数智员工。主管会自动在群里，负责分派和组织；没点名的话按分工交给对口的成员来接。</h2>
            <div className="assistant-create-portraits assistant-create-group-portraits">
              {groupPresets.map(entry=><button type="button" key={entry.id}
                aria-pressed={selected.includes(entry.id)} onClick={()=>toggleMember(entry.id)}>
                <img src={entry.avatar} alt="" width="40" height="40"/><span>{entry.title}</span>
                {selected.includes(entry.id)&&<span className="assistant-create-selection" aria-hidden="true"><Check size={11} strokeWidth={3}/></span>}
              </button>)}
            </div>
          </section>
          <div className="assistant-create-card assistant-create-details assistant-create-group-fields">
            {field('group-name','群名',name,next=>setName(Array.from(next).slice(0,25).join('')),{hint:'可以不填；最好不超过 12 个字',placeholder:'不填就按成员起名'})}
            {field('group-duties','管什么',duties,setDuties,{hint:'一句话，可以不填：Super-agent 交活时按它找对口的群',placeholder:'例如：服务器的巡检、排障、部署',maxLength:120})}
          </div>
        </>:<>
          <div className="assistant-create-card assistant-create-preset">
            <p className="assistant-create-help">从预设开始</p>
            <button type="button" className="assistant-create-preset-card" onClick={fillPreset}>
              <img src={designer.portrait.src} alt="" width="34" height="34"/>
              <span className="assistant-create-preset-text"><strong>{designer.name}</strong><span>{designer.duties}</span></span>
              <span className="assistant-create-preset-action">填入表单</span>
            </button>
          </div>
          <div className="assistant-create-card assistant-create-details">
            {field('assistant-name','名字',name,setName,{placeholder:'例如：写手',maxLength:40,required:true})}
            {field('assistant-department','部门（选填）',department,setDepartment,{maxLength:40})}
            {field('assistant-duties','它负责什么',duties,setDuties,{hint:'一句话就行，人设会按这句话写好',placeholder:'例如：写和改博客文章',maxLength:120,required:true})}
          </div>
          <div className="assistant-create-card assistant-create-field assistant-create-avatar-card">
            <div className="assistant-create-label" id={id+'-icon'}>图标</div>
            <div className="assistant-create-portraits" role="group" aria-labelledby={id+'-icon'}>
              {assistantPortraits.map(choice=><button type="button" key={choice.id}
                aria-pressed={portrait.id===choice.id} onClick={()=>choosePortrait(choice)}>
                <img src={choice.src} alt="" width="52" height="52"/><span>{choice.label}</span>
                {portrait.id===choice.id&&<span className="assistant-create-selection" aria-hidden="true"><Check size={11} strokeWidth={3}/></span>}
              </button>)}
            </div>
          </div>
        </>}
        {error&&<p className="assistant-create-error" role="alert">{error}</p>}
      </div>
      <footer className="assistant-create-footer">
        <button className="assistant-create-submit" type="submit" disabled={!canCreate}>提交</button>
      </footer>
    </form>;
  return <section className={'assistant-create-page'+(keyboard.keyboardOpen?' has-form-keyboard':'')} style={{height}}>
    <div className="chat-status" aria-hidden="true"><time>19:41</time><div>
      <img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/>
    </div></div>
    <AppNavBar title={isGroup?'新建协作群':'新建助理'} label={isGroup?'新建协作群导航':'新建助理导航'} left={
      <button type="button" aria-label="返回助理列表" onClick={close}><NavBackIcon/></button>
    }/>
    {form}
    {keyboard.keyboard}
  </section>;
}
