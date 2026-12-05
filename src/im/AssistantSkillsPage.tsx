import {useEffect,useRef,useState,type FormEvent} from 'react';
import {ChevronLeft,CirclePlus,History} from 'lucide-react';
import {assets} from '../assets';
import AppNavBar,{NavBackIcon} from '../components/AppNavBar';
import useFormKeyboard from '../components/useFormKeyboard';
import {saveLocal} from '../data';
import {readAssistantSkills,skillSlug,type AssistantSkill,type SkillVersion} from './assistantSkills';
import {assistantScope} from './assistantScope';
import './assistant-skills.css';

const skillTemplate='## 步骤\n1. \n\n## 容易出错的地方\n- \n\n## 输出模板\n';

export default function AssistantSkillsPage({assistantId,assistantName,height,back,useSkill}:{assistantId:string;assistantName:string;height:number;back:()=>void;useSkill:(skill:AssistantSkill)=>void}){
  const [skills,setSkills]=useState(()=>readAssistantSkills(assistantId));
  const [editor,setEditor]=useState<{id?:string;skill:SkillVersion}>();
  const [versions,setVersions]=useState<string>();
  const [notice,setNotice]=useState('');
  const page=useRef<HTMLElement>(null);
  const newSkillCard=useRef<HTMLLIElement>(null);
  const createdSkillId=useRef<string>(undefined);
  const editing=!!editor;
  const keyboard=useFormKeyboard();

  useEffect(()=>{
    if(!editing&&newSkillCard.current){
      newSkillCard.current.scrollIntoView({block:'end'});
      return;
    }
    page.current?.closest('.device-scroll')?.scrollTo(0,0);
  },[editing]);

  function save(next:AssistantSkill[]){
    if(!saveLocal(assistantScope(assistantId)+'skills',next)){setNotice('技能保存失败，请重试');return false}
    setSkills(next);
    return true;
  }

  function begin(skill?:AssistantSkill){
    createdSkillId.current=undefined;
    setNotice('');
    setEditor(skill
      ?{id:skill.id,skill:{name:skill.name,slug:skillSlug(skill),description:skill.description,prompt:skill.prompt}}
      :{skill:{name:'',slug:'',description:'',prompt:skillTemplate}});
  }

  function submit(event:FormEvent){
    event.preventDefault();
    if(!editor)return;
    const skill={
      name:editor.skill.name.trim(),slug:editor.skill.slug?.trim()||'',
      description:editor.skill.description.trim(),prompt:editor.skill.prompt.trim(),
    };
    if(!skill.name||!skill.prompt){setNotice('请填写标题和内容');return}
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.slug)){setNotice('技能名请使用小写英文字母、数字和短横线');return}
    if(skills.some(item=>item.id!==editor.id&&item.name===skill.name)){setNotice('已有同名技能');return}
    if(skills.some(item=>item.id!==editor.id&&skillSlug(item)===skill.slug)){setNotice('已有相同的技能名');return}
    let next:AssistantSkill[];
    if(editor.id){
      next=skills.map(item=>item.id===editor.id?{
        ...item,...skill,versions:[{name:item.name,slug:skillSlug(item),description:item.description,prompt:item.prompt},...item.versions],
      }:item);
    }else{
      const id=crypto.randomUUID();
      createdSkillId.current=id;
      next=[...skills,{...skill,id,enabled:true,author:'本人维护',versions:[]}];
    }
    if(save(next)){keyboard.close();setEditor(undefined);setNotice('技能已保存')}
  }

  function update(key:keyof SkillVersion,value:string){
    setEditor(current=>current?{...current,skill:{...current.skill,[key]:value}}:current);
  }

  return <section ref={page} className={'assistant-skills-page'+(editing?' is-editing':'')+(editing&&keyboard.keyboardOpen?' has-form-keyboard':'')} style={editing?{height}:undefined}>
    <div className="chat-status" aria-hidden="true"><time>19:41</time><div>
      <img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/>
    </div></div>
    <AppNavBar className="assistant-skills-header"
      label="技能页导航"
      title={editor?(editor.id?'编辑技能':'添加技能'):assistantName+'的技能'}
      left={<button type="button" aria-label={editor?'返回技能列表':'返回助理对话'} onClick={()=>{
        if(editor){keyboard.close();createdSkillId.current=undefined;setEditor(undefined);setNotice('')}
        else back();
      }}>{editor?<NavBackIcon/>:<ChevronLeft/>}</button>}
      right={!editor&&<button type="button" aria-label="添加技能" onClick={()=>begin()}><CirclePlus size={22}/></button>}
    />
    <div className="assistant-skills-content">
      {editor?<form className="assistant-skill-form" onSubmit={submit} onFocus={keyboard.onFocus} onBlur={keyboard.onBlur}>
        <div className="assistant-skill-form-body">
          <div className="assistant-skill-form-card assistant-skill-details">
            <label className="assistant-skill-field">
              <span>标题</span>
              <input value={editor.skill.name} onChange={e=>update('name',e.target.value)} maxLength={80} required/>
            </label>
            <div className="assistant-skill-field">
              <label htmlFor="assistant-skill-slug">技能名</label>
              <input id="assistant-skill-slug" aria-describedby="assistant-skill-slug-hint" value={editor.skill.slug||''} onChange={e=>update('slug',e.target.value)}
                placeholder="pricing-research" maxLength={80} autoCapitalize="none" spellCheck={false} required/>
              <small id="assistant-skill-slug-hint">小写英文字母、数字和短横线</small>
            </div>
            <label className="assistant-skill-field">
              <span>什么时候用</span>
              <input value={editor.skill.description} onChange={e=>update('description',e.target.value)} maxLength={300}/>
            </label>
            <label className="assistant-skill-field">
              <span>给谁用</span>
              <input value={assistantName} readOnly/>
            </label>
          </div>
          <div className="assistant-skill-form-card assistant-skill-prompt">
            <div className="assistant-skill-form-label">
              <label htmlFor="assistant-skill-content">内容</label>
              <small id="assistant-skill-content-hint">步骤、容易出错的地方和输出模板（Markdown）</small>
            </div>
            <textarea id="assistant-skill-content" aria-describedby="assistant-skill-content-hint" value={editor.skill.prompt}
              onChange={e=>update('prompt',e.target.value)} rows={10} required/>
          </div>
        </div>
        <footer className="assistant-skill-form-footer">
          {notice&&<p className="assistant-skill-form-error" role="alert">{notice}</p>}
          <button className="assistant-skill-primary" type="submit">保存技能</button>
        </footer>
      </form>:<>
        {notice&&<p className="assistant-skills-notice" role="status">{notice}</p>}
        <ul className="assistant-skill-list">{skills.map(skill=><li key={skill.id} ref={skill.id===createdSkillId.current?newSkillCard:undefined} className={!skill.enabled?'is-disabled':undefined}>
          <h2><strong>{skill.name}</strong><span className={skill.enabled?'enabled':'disabled'}>{skill.enabled?'启用':'停用'}</span>{skill.scripted&&<span className="scripted">带脚本</span>}</h2>
          <p className="assistant-skill-meta">{skillSlug(skill)} · {assistantName} · 第 {skill.versions.length+1} 版 · {skill.author}</p>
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
    {editing&&keyboard.keyboard}
  </section>;
}
