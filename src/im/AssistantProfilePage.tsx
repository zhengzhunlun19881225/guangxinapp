import {useEffect,useRef,useState,type FormEvent,type ReactNode} from 'react';
import {ChevronDown,ChevronRight,Pencil,Plus,X} from 'lucide-react';
import {assets} from '../assets';
import AppNavBar,{NavBackIcon} from '../components/AppNavBar';
import CloseButton from '../components/CloseButton';
import ModelPicker,{models} from '../components/ModelPicker';
import {readAssistantSkills} from './assistantSkills';
import {readAssistantMemory} from './assistantMemory';
import AssistantTasks from './AssistantTasks';
import {defaultPersona,roleFields,type AssistantProfile,type AssistantProfileState} from './assistantProfile';
import './assistant-profile.css';

const tabs=['详情','页面','资料库','自动化','任务','浏览器'] as const;
type Editor='identity'|'role'|'persona'|'tag'|'growth'|'versions'|'delete';

type Props={
  assistantId:string;
  initialTab:string|null;
  state:AssistantProfileState;
  back:()=>void;
  go:(route:string)=>void;
  save:(profile:AssistantProfile,label:string)=>boolean;
  records:string[];
  clearRecords:()=>boolean;
};

function OptionGroup({label,values,value,onChange}:{label:string;values:string[];value:string;onChange:(value:string)=>void}){
  return <div className="assistant-profile-options" role="group" aria-label={label}>
    {values.map(item=><button type="button" key={item} aria-pressed={item===value} onClick={()=>onChange(item)}><span>{item}</span></button>)}
  </div>;
}

function ProfileSection({title,edit,children}:{title:string;edit?:()=>void;children:ReactNode}){
  return <section className="assistant-profile-card">
    <div className="assistant-profile-card-head">
      <h2>{title}</h2>
      {edit&&<button type="button" aria-label={'编辑'+title} onClick={edit}><Pencil size={13}/></button>}
    </div>
    {children}
  </section>;
}

export default function AssistantProfilePage({assistantId,initialTab,state,back,go,save,records,clearRecords}:Props){
  const {profile,versions}=state;
  const [tab,setTab]=useState(()=>tabs.find(item=>item===initialTab)||tabs[0]);
  const [editor,setEditor]=useState<Editor>();
  const [modelDevice,setModelDevice]=useState<HTMLElement|null>(null);
  const [draft,setDraft]=useState(profile);
  const [tag,setTag]=useState('');
  const [error,setError]=useState('');
  const dialog=useRef<HTMLDialogElement>(null);
  const tabButtons=useRef<HTMLDivElement>(null);
  const latestProfile=useRef(profile);
  latestProfile.current=profile;
  const skillCount=readAssistantSkills(assistantId).length;
  const memoryCount=readAssistantMemory(assistantId).entries.length;
  const modelOptions=models.some(model=>model.name===profile.model)
    ?models
    :[{name:profile.model,provider:'Aether'},...models];

  useEffect(()=>{
    if(editor&&!dialog.current?.open)dialog.current?.showModal();
  },[editor]);

  function update(patch:Partial<AssistantProfile>,label:string){
    const saved=save({...latestProfile.current,...patch},label);
    setError(saved?'':'保存失败，请重试');
    return saved;
  }

  function open(next:Editor){
    setEditor(next);
    setDraft(profile);
    setTag('');
    setError('');
  }

  function close(){
    dialog.current?.close();
    setEditor(undefined);
    setError('');
  }

  function submit(event:FormEvent){
    event.preventDefault();
    let saved=false;
    if(editor==='identity'){
      if(!draft.name.trim()){setError('请输入助理名称');return}
      saved=update({name:draft.name.trim(),position:draft.position.trim()},'助理资料');
    }else if(editor==='role'){
      saved=update(Object.fromEntries(roleFields.map(([key])=>[key,draft[key].trim()])),'角色卡');
    }else if(editor==='persona'){
      saved=update({persona:draft.persona.trim()||defaultPersona},'人设');
    }else if(editor==='tag'){
      if(!tag.trim()){setError('请输入标签');return}
      if(profile.tags.includes(tag.trim())){setError('该标签已存在');return}
      saved=update({tags:[...profile.tags,tag.trim()]},'标签');
    }else if(editor==='delete'){
      saved=clearRecords();
      if(!saved)setError('聊天记录清除失败，请重试');
    }
    if(saved)close();
  }

  const modalTitle=editor&&{
    identity:'编辑助手资料',role:'编辑角色卡',persona:'编辑人设',tag:'添加标签',
    growth:'成长记录',versions:'历史版本',delete:'删除聊天记录',
  }[editor];
  const isForm=editor==='identity'||editor==='role'||editor==='persona'||editor==='tag'||editor==='delete';

  return <section className="assistant-profile-page">
    <div className="chat-status" aria-hidden="true"><time>19:41</time><div>
      <img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/>
    </div></div>
    <AppNavBar className="assistant-profile-nav" label="助理资料导航" title="助理资料" left={<button type="button" aria-label={'返回'+profile.name+'对话'} onClick={back}><NavBackIcon/></button>}/>
    <div className="assistant-profile-content">
      <header className="assistant-profile-card assistant-profile-identity">
        <button className="assistant-portrait" type="button" aria-label="选择头像" onClick={()=>go('im-assistant-avatar')}>
          <img src={profile.avatar} alt="" width="72" height="72"/>
        </button>
        <div className="assistant-profile-name"><h2>{profile.name}</h2><button type="button" aria-label="编辑名称和职务" onClick={()=>open('identity')}><Pencil size={13}/></button></div>
        <div className="assistant-profile-status">
          {profile.position&&<span className="assistant-profile-pill">{profile.position}</span>}
          <span className="assistant-profile-pill">常驻</span>
        </div>
        <div className="assistant-profile-tags" aria-label="标签">
          {profile.tags.map(value=><button type="button" key={value} aria-label={'移除标签 '+value} onClick={()=>update({tags:profile.tags.filter(tag=>tag!==value)},'标签')}><span className="assistant-profile-tag-label">{value}<X size={12}/></span></button>)}
          <button type="button" className="assistant-add-tag" onClick={()=>open('tag')}><span className="assistant-profile-tag-label"><Plus size={14}/>标签</span></button>
        </div>
      </header>
      <div ref={tabButtons} className="assistant-profile-tabs app-pill-tabs-brand" role="tablist" aria-label="助理资料分类">
        {tabs.map((value,index)=><button key={value} type="button" role="tab" id={'assistant-profile-tab-'+index} aria-controls="assistant-profile-panel" aria-selected={tab===value} tabIndex={tab===value?0:-1} onClick={()=>setTab(value)} onKeyDown={event=>{
          if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
          event.preventDefault();
          const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
          setTab(tabs[next]);tabButtons.current?.querySelectorAll('button')[next]?.focus();
        }}><span className="app-pill-label">{value}</span></button>)}
      </div>
      {error&&!editor&&<p className="assistant-profile-error" role="alert">{error}</p>}
      <div id="assistant-profile-panel" role="tabpanel" aria-labelledby={'assistant-profile-tab-'+tabs.indexOf(tab)}>
        {tab==='详情'&&<>
          <ProfileSection title="角色卡" edit={()=>open('role')}>
            <dl className="assistant-profile-fields assistant-profile-role-fields">{roleFields.map(([key,label])=><div key={key}><dt>{label}</dt><dd className={profile[key]?'':'muted'}>{profile[key]||'没写'}</dd></div>)}</dl>
          </ProfileSection>
          <ProfileSection title="人设" edit={()=>open('persona')}>
            <p className="assistant-persona">{profile.persona}</p>
            {profile.persona===defaultPersona&&<p className="assistant-profile-hint">默认人设</p>}
          </ProfileSection>
          <ProfileSection title="怎么干活">
            <dl className="assistant-profile-fields">
              <div className="assistant-model-row">
                <dt>模型</dt>
                <dd><button type="button" className="assistant-model-trigger" aria-haspopup="dialog" aria-expanded={!!modelDevice}
                  aria-label={'选择模型，当前 '+profile.model} onClick={event=>setModelDevice(event.currentTarget.closest<HTMLElement>('.device'))}>
                  <span>{profile.model}</span><ChevronDown size={16} aria-hidden="true"/>
                </button></dd>
              </div>
              <div><dt>思考</dt><dd><OptionGroup label="思考强度" values={['跟随模型','Off','Low','High','Xhigh','Max']} value={profile.reasoning} onChange={reasoning=>update({reasoning},'思考设置')}/></dd></div>
              <div><dt>工具</dt><dd><OptionGroup label="工具模式" values={['对话','研究','执行']} value={profile.tools} onChange={tools=>update({tools},'工具设置')}/></dd></div>
              <div><dt>类型</dt><dd><span className="assistant-profile-pill">常驻</span></dd></div>
            </dl>
          </ProfileSection>
          <div className="assistant-profile-card assistant-profile-links">
            <button type="button" onClick={()=>go('im-assistant-memory')}>记忆<small>{memoryCount} 条</small><ChevronRight size={14}/></button>
            <button type="button" onClick={()=>go('im-assistant-skills')}>技能<small>{skillCount} 个</small><ChevronRight size={14}/></button>
            <button type="button" onClick={()=>open('growth')}>成长记录<small>{versions.length?versions.length+' 条':'还没有调整'}</small><ChevronRight size={14}/></button>
            <button type="button" onClick={()=>open('versions')}>历史版本<small>每次改设定都留一版</small><ChevronRight size={14}/></button>
          </div>
          <ProfileSection title="单聊">
            <dl className="assistant-profile-fields">
              <div><dt>消息提醒</dt><dd><OptionGroup label="消息提醒" values={['全部','需要你时','不提醒']} value={profile.notifications} onChange={notifications=>update({notifications},'消息提醒')}/></dd></div>
              <div><dt>聊天记录</dt><dd className="assistant-profile-delete"><p className="assistant-profile-hint">共 {records.length} 段对话。清除聊天记录只会删除消息，数智员工及其记忆保留。</p><button type="button" disabled={!records.length} onClick={()=>open('delete')}>删除聊天记录</button></dd></div>
            </dl>
          </ProfileSection>
        </>}
        {tab==='页面'&&<ProfileSection title="页面"><div className="assistant-profile-links"><button type="button" onClick={back}>打开助理对话<ChevronRight size={14}/></button><button type="button" onClick={()=>go('im-assistant-skills')}>打开技能列表<ChevronRight size={14}/></button></div></ProfileSection>}
        {tab==='资料库'&&<ProfileSection title="资料库"><div className="assistant-profile-links"><button type="button" onClick={()=>go('knowledge')}>打开知识库<ChevronRight size={14}/></button></div></ProfileSection>}
        {tab==='自动化'&&<ProfileSection title="自动化"><div className="assistant-profile-links"><button type="button" onClick={()=>go('scheduled-shares')}>定时分享<ChevronRight size={14}/></button></div></ProfileSection>}
        {tab==='任务'&&<AssistantTasks assistantId={assistantId} avatar={profile.avatar}/>}
        {tab==='浏览器'&&<ProfileSection title="浏览器"><p className="assistant-profile-hint">暂无浏览器会话</p></ProfileSection>}
      </div>
    </div>
    {modelDevice&&<ModelPicker device={modelDevice} options={modelOptions} selected={profile.model}
      close={()=>setModelDevice(null)} choose={model=>{
        update({model},'模型');
        setModelDevice(null);
      }}/>}
    {editor&&<dialog ref={dialog} className={'assistant-profile-dialog app-close-surface'+(editor==='delete'?' is-confirmation':'')} aria-label={modalTitle} onCancel={event=>{event.preventDefault();close()}}>
      <header><h2>{modalTitle}</h2><CloseButton onClick={close}/></header>
      {isForm?<form onSubmit={submit}>
        {editor==='identity'&&<><label>名称<input value={draft.name} maxLength={24} required onChange={event=>setDraft({...draft,name:event.target.value})}/></label><label>职务<input value={draft.position} maxLength={24} onChange={event=>setDraft({...draft,position:event.target.value})}/></label></>}
        {editor==='role'&&roleFields.map(([key,label])=><label key={key}>{label}<textarea rows={key==='duties'?3:1} maxLength={300} value={draft[key]} onChange={event=>setDraft({...draft,[key]:event.target.value})}/></label>)}
        {editor==='persona'&&<label>人设<textarea rows={6} maxLength={1000} value={draft.persona} onChange={event=>setDraft({...draft,persona:event.target.value})}/></label>}
        {editor==='tag'&&<label>标签<input value={tag} maxLength={12} required onChange={event=>setTag(event.target.value)}/></label>}
        {editor==='delete'&&<p>确定删除「{profile.name}」的聊天记录？删除后无法恢复。</p>}
        {error&&<p className="assistant-profile-error" role="alert">{error}</p>}
        <footer><button type="button" className="secondary-button" onClick={close}>取消</button><button type="submit" className="primary-button">{editor==='delete'?'确认删除':'保存'}</button></footer>
      </form>:versions.length?<ol className="assistant-profile-version-list">{versions.map(version=><li key={version.id}><strong>{version.label}</strong><time dateTime={version.time}>{new Date(version.time).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false})}</time>{editor==='versions'&&<p>{version.profile.name} · {version.profile.model} · {version.profile.tools}</p>}</li>)}</ol>
        :<p className="assistant-profile-hint">还没有调整</p>}
    </dialog>}
  </section>;
}
