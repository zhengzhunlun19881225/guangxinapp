import {useEffect,useRef,useState,type FormEvent} from 'react';
import {ChevronLeft,CirclePlus,History} from 'lucide-react';
import {assets} from '../assets';
import AppNavBar from '../components/AppNavBar';
import {saveLocal} from '../data';
import {assistantSkillsKey,readAssistantSkills,type AssistantSkill,type SkillVersion} from './assistantSkills';
import './assistant-skills.css';

export default function AssistantSkillsPage({back,useSkill}:{back:()=>void;useSkill:(skill:AssistantSkill)=>void}){
  const [skills,setSkills]=useState(readAssistantSkills);
  const [editor,setEditor]=useState<{id?:string;skill:SkillVersion}>();
  const [versions,setVersions]=useState<string>();
  const [notice,setNotice]=useState('');
  const page=useRef<HTMLElement>(null);
  const newSkillCard=useRef<HTMLLIElement>(null);
  const createdSkillId=useRef<string>(undefined);
  const editing=!!editor;

  useEffect(()=>{
    if(!editing&&newSkillCard.current){
      newSkillCard.current.scrollIntoView({block:'end'});
      return;
    }
    page.current?.closest('.device-scroll')?.scrollTo(0,0);
  },[editing]);

  function save(next:AssistantSkill[]){
    if(!saveLocal(assistantSkillsKey,next)){setNotice('技能保存失败，请重试');return false}
    setSkills(next);
    return true;
  }

  function begin(skill?:AssistantSkill){
    createdSkillId.current=undefined;
    setNotice('');
    setEditor(skill
      ?{id:skill.id,skill:{name:skill.name,description:skill.description,prompt:skill.prompt}}
      :{skill:{name:'',description:'',prompt:''}});
  }

  function submit(event:FormEvent){
    event.preventDefault();
    if(!editor)return;
    const skill={name:editor.skill.name.trim(),description:editor.skill.description.trim(),prompt:editor.skill.prompt.trim()};
    if(!skill.name||!skill.prompt){setNotice('请填写技能名称和提示词');return}
    if(skills.some(item=>item.id!==editor.id&&item.name===skill.name)){setNotice('已有同名技能');return}
    let next:AssistantSkill[];
    if(editor.id){
      next=skills.map(item=>item.id===editor.id?{
        ...item,...skill,versions:[{name:item.name,description:item.description,prompt:item.prompt},...item.versions],
      }:item);
    }else{
      const id=crypto.randomUUID();
      createdSkillId.current=id;
      next=[...skills,{...skill,id,enabled:true,author:'本人维护',versions:[]}];
    }
    if(save(next)){setEditor(undefined);setNotice('技能已保存')}
  }

  function update(key:keyof SkillVersion,value:string){
    setEditor(current=>current?{...current,skill:{...current.skill,[key]:value}}:current);
  }

  return <section ref={page} className="assistant-skills-page">
    <div className="chat-status" aria-hidden="true"><time>19:41</time><div>
      <img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/>
    </div></div>
    <AppNavBar className="assistant-skills-header"
      label="技能页导航"
      title={editor?(editor.id?'编辑技能':'添加技能'):'私人助理的技能'}
      left={<button type="button" aria-label={editor?'返回技能列表':'返回私人助理'} onClick={()=>{
        if(editor){createdSkillId.current=undefined;setEditor(undefined);setNotice('')}
        else back();
      }}><ChevronLeft/></button>}
      right={!editor&&<button type="button" aria-label="添加技能" onClick={()=>begin()}><CirclePlus size={22}/></button>}
    />
    <div className="assistant-skills-content">
      {editor?<form className="assistant-skill-form" onSubmit={submit}>
        <label>技能名称<input value={editor.skill.name} onChange={e=>update('name',e.target.value)} maxLength={80} required/></label>
        <label>简介<textarea value={editor.skill.description} onChange={e=>update('description',e.target.value)} maxLength={300} rows={3}/></label>
        <label>提示词<textarea value={editor.skill.prompt} onChange={e=>update('prompt',e.target.value)} rows={7} required/></label>
        {notice&&<p role="status">{notice}</p>}
        <button className="assistant-skill-primary" type="submit">保存技能</button>
      </form>:<>
        {notice&&<p className="assistant-skills-notice" role="status">{notice}</p>}
        <ul className="assistant-skill-list">{skills.map(skill=><li key={skill.id} ref={skill.id===createdSkillId.current?newSkillCard:undefined} className={!skill.enabled?'is-disabled':undefined}>
          <h2><strong>{skill.name}</strong><span className={skill.enabled?'enabled':'disabled'}>{skill.enabled?'启用':'停用'}</span>{skill.scripted&&<span className="scripted">带脚本</span>}</h2>
          <p className="assistant-skill-meta">{/^[a-f0-9]{8}-[a-f0-9-]{27}$/i.test(skill.id)?skill.name:skill.id} · 本人助手 · 第 {skill.versions.length+1} 版 · {skill.author}</p>
          {skill.description&&<p className="assistant-skill-description">{skill.description}</p>}
          <div className="assistant-skill-controls">
            <button type="button" className="assistant-skill-primary" disabled={!skill.enabled} onClick={()=>useSkill(skill)}>使用</button>
            <button type="button" className="assistant-skill-edit" onClick={()=>begin(skill)}>编辑</button>
            <button type="button" aria-expanded={versions===skill.id} onClick={()=>setVersions(versions===skill.id?undefined:skill.id)}><History size={13}/>版本</button>
            <button type="button" onClick={()=>save(skills.map(item=>item.id===skill.id?{...item,enabled:!item.enabled}:item))}>{skill.enabled?'停用':'启用'}</button>
          </div>
          {!skill.enabled&&<p className="assistant-skill-meta">技能已停用，暂不可使用</p>}
          {versions===skill.id&&<ol className="assistant-skill-versions">
            <li>第 {skill.versions.length+1} 版 · 当前版本</li>
            {skill.versions.map((version,index)=><li key={index}>第 {skill.versions.length-index} 版 · {version.name}</li>)}
          </ol>}
        </li>)}</ul>
      </>}
    </div>
  </section>;
}
