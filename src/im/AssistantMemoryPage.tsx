import {useState,type FormEvent} from 'react';
import {assets} from '../assets';
import AppNavBar,{NavBackIcon} from '../components/AppNavBar';
import {memoryCategories,readAssistantMemory,saveAssistantMemory,type MemoryCategory,type MemoryEntry,type MemoryState} from './assistantMemory';
import './assistant-memory.css';

const shortDate=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric'});
function MemoryDate({date}:{date:string}){
  return <time dateTime={date}>{shortDate.format(new Date(date))}</time>;
}

export default function AssistantMemoryPage({assistantId,title,back}:{assistantId:string;title:string;back:()=>void}){
  const [state,setState]=useState(()=>readAssistantMemory(assistantId));
  const [core,setCore]=useState(state.core);
  const [category,setCategory]=useState<MemoryCategory>('偏好');
  const [text,setText]=useState('');
  const [editor,setEditor]=useState<{id:string;text:string;category:MemoryCategory}>();
  const [deleting,setDeleting]=useState<string>();
  const [notice,setNotice]=useState<{text:string;error?:boolean}>();

  function persist(next:MemoryState){
    if(!saveAssistantMemory(assistantId,next)){
      setNotice({text:'保存失败，请重试',error:true});
      return false;
    }
    setState(next);
    setNotice({text:'已保存'});
    return true;
  }

  function saveCore(value:string){
    const next=value.trim();
    if(next===state.core){setCore(next);return}
    const versions=state.core?
      [{id:crypto.randomUUID(),date:new Date().toISOString(),text:state.core},...state.versions]:state.versions;
    if(persist({...state,core:next,versions}))setCore(next);
  }

  function changeEntries(entries:MemoryEntry[],action:string,entry:MemoryEntry){
    const change={id:crypto.randomUUID(),date:new Date().toISOString(),action,text:entry.text};
    return persist({...state,entries,changes:[change,...state.changes]});
  }

  function addEntry(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!text.trim())return;
    const entry:MemoryEntry={
      id:crypto.randomUUID(),category,source:'你说的',text:text.trim(),date:new Date().toISOString(),
    };
    if(changeEntries([entry,...state.entries],'新增',entry))setText('');
  }

  function updateEntry(event:FormEvent<HTMLFormElement>,entry:MemoryEntry){
    event.preventDefault();
    if(!editor?.text.trim())return;
    const next={...entry,text:editor.text.trim(),category:editor.category};
    if(next.text===entry.text&&next.category===entry.category){setEditor(undefined);return}
    if(changeEntries(state.entries.map(item=>item.id===entry.id?next:item),'编辑',next))setEditor(undefined);
  }

  const orderedEntries=[...state.entries].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned));
  return <section className="assistant-memory-page">
    <div className="chat-status" aria-hidden="true"><time>19:41</time><div>
      <img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/>
    </div></div>
    <AppNavBar title={title} label="记忆导航" left={<button type="button" aria-label="返回助理资料" onClick={back}><NavBackIcon/></button>}/>
    <div className="assistant-memory-content">
      <p className="assistant-memory-intro">记忆记录助理需要知道的信息。核心记忆用于会话提示词，其他条目按需取用。来自网页的条目会单独标记。</p>
      <section className="assistant-memory-card">
        <h2>核心记忆</h2>
        <details className="assistant-memory-history">
          <summary>本人历史版本</summary>
          {state.versions.length?<ol>{state.versions.map(version=><li key={version.id}>
            <MemoryDate date={version.date}/><p>{version.text}</p>
            <button type="button" onClick={()=>setCore(version.text)}>填入编辑框</button>
          </li>)}</ol>:<p>暂无历史版本</p>}
        </details>
        <form className="assistant-memory-core" onSubmit={event=>{event.preventDefault();saveCore(core)}}>
          <p>每段会话开始时放进提示词。</p>
          <textarea aria-label="核心记忆" value={core} onChange={event=>setCore(event.target.value)} placeholder="例如：用户是产品经理，喜欢先看结论再看细节"/>
          <button className="assistant-memory-primary" type="submit" disabled={core.trim()===state.core}>保存</button>
        </form>
      </section>
      <form className="assistant-memory-add" onSubmit={addEntry}>
        <select aria-label="记忆类别" value={category} onChange={event=>setCategory(event.target.value as MemoryCategory)}>
          {memoryCategories.map(item=><option key={item}>{item}</option>)}
        </select>
        <input aria-label="写一条新的记忆" placeholder="写一条新的记忆" value={text} onChange={event=>setText(event.target.value)}/>
        <button className="assistant-memory-primary" type="submit" disabled={!text.trim()}>添加</button>
      </form>
      <details className="assistant-memory-history">
        <summary>个人记忆变更历史</summary>
        {state.changes.length?<ol>{state.changes.map(change=><li key={change.id}>
          <strong>{change.action}</strong> <MemoryDate date={change.date}/><p>{change.text}</p>
        </li>)}</ol>:<p>暂无变更记录</p>}
      </details>
      {notice&&<p className="assistant-memory-feedback" role={notice.error?'alert':'status'}>{notice.text}</p>}
      <ul className="assistant-memory-items" aria-label="个人记忆">
        {orderedEntries.map(entry=><li key={entry.id} className="assistant-memory-card">
          <div className="assistant-memory-meta">
            <span>{entry.category}</span><span>{entry.source}</span><MemoryDate date={entry.date}/>
            {entry.pinned&&<span>已置顶</span>}
          </div>
          {editor?.id===entry.id?<form className="assistant-memory-edit" onSubmit={event=>updateEntry(event,entry)}>
            <select aria-label="编辑记忆类别" value={editor.category} onChange={event=>setEditor({...editor,category:event.target.value as MemoryCategory})}>
              {memoryCategories.map(item=><option key={item}>{item}</option>)}
            </select>
            <textarea autoFocus aria-label="编辑记忆内容" value={editor.text} onChange={event=>setEditor({...editor,text:event.target.value})}/>
            <div className="assistant-memory-actions">
              <button className="assistant-memory-primary" type="submit" disabled={!editor.text.trim()}>保存修改</button>
              <button type="button" onClick={()=>setEditor(undefined)}>取消</button>
            </div>
          </form>:<>
            <p className="assistant-memory-text">{entry.text}</p>
            {deleting===entry.id?<div className="assistant-memory-actions">
              <span>删除这条记忆？</span>
              <button type="button" onClick={()=>{
                if(changeEntries(state.entries.filter(item=>item.id!==entry.id),'删除',entry))setDeleting(undefined);
              }}>确认删除</button>
              <button type="button" onClick={()=>setDeleting(undefined)}>取消</button>
            </div>:<div className="assistant-memory-actions">
              <button type="button" onClick={()=>{setDeleting(undefined);setEditor({id:entry.id,text:entry.text,category:entry.category})}}>编辑</button>
              <button type="button" onClick={()=>{
                const next={...entry,pinned:!entry.pinned};
                changeEntries(state.entries.map(item=>item.id===entry.id?next:item),next.pinned?'置顶':'取消置顶',next);
              }}>{entry.pinned?'取消置顶':'置顶'}</button>
              <button type="button" onClick={()=>{setEditor(undefined);setDeleting(entry.id)}}>删除</button>
            </div>}
          </>}
        </li>)}
      </ul>
      {!orderedEntries.length&&<p className="assistant-memory-intro">暂无个人记忆</p>}
    </div>
  </section>;
}
