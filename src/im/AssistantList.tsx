import {useEffect,useId,useRef,useState,type FormEvent} from 'react';
import {Plus,X} from 'lucide-react';
import {imageFor,readLocal,saveLocal} from '../data';
import {assistantMessages,assistantSections,newAssistantEntry,personalAssistantId,readAssistantEntries,readPersonalMessages,type AssistantEntry} from './assistantData';
import type {ChatMessage} from './data';
import './assistant-list.css';

const searchLabel='搜索助手、群聊和内容';
export type AssistantAddSection='expert'|'group';

export default function AssistantList({locationKey,navigate,addRequest}:{locationKey:string;navigate:(route:string)=>void;addRequest?:{section:AssistantAddSection}}) {
  const baseId=useId();
  const restoredSearch=new URLSearchParams(locationKey.split('?')[1]).get('q')||'';
  const [search,setSearch]=useState(restoredSearch);
  const [entries,setEntries]=useState(readAssistantEntries);
  const [read]=useState(()=>readLocal<string[]>('im-assistant-read',[]));
  const [messages]=useState(()=>readLocal<Record<string,ChatMessage[]>>('im2-messages',{}));
  const [personalMessages]=useState(readPersonalMessages);
  const [adding,setAdding]=useState<AssistantAddSection>();
  const nameInput=useRef<HTMLInputElement>(null);
  const [title,setTitle]=useState('');
  const [error,setError]=useState('');
  const query=search.trim().toLocaleLowerCase();
  const results=entries.filter(entry=>{
    const conversation=entry.id===personalAssistantId?personalMessages:messages['assistant-'+entry.id]||assistantMessages(entry);
    return entry.title.toLocaleLowerCase().includes(query)||conversation.some(message=>message.text?.toLocaleLowerCase().includes(query));
  });

  useEffect(()=>{
    if(!addRequest)return;
    setSearch('');
    setTitle('');
    setError('');
    setAdding(addRequest.section);
    if(nameInput.current)nameInput.current.focus();
  },[addRequest]);

  function updateSearch(value:string) {
    setSearch(value);
    if(!value&&restoredSearch)navigate('im-assistant');
  }

  function open(entry:AssistantEntry) {
    const returnTo=search.trim()?'im-assistant?'+new URLSearchParams({q:search}):'im-assistant';
    navigate('im-chat?'+new URLSearchParams({assistant:entry.id,return:returnTo}));
  }

  function add(event:FormEvent) {
    event.preventDefault();
    const name=title.trim();
    if(!adding||!name)return;
    if(entries.some(entry=>entry.section===adding&&entry.title===name)){
      setError('已有同名条目');
      return;
    }
    const entry=newAssistantEntry(adding,name);
    if(!saveLocal('im-assistant-added',[...readLocal<AssistantEntry[]>('im-assistant-added',[]),entry])){
      setError('保存失败，请重试');
      return;
    }
    setEntries(current=>[...current,entry]);
    setAdding(undefined);
  }

  return <>
    <div className="search-control im-search assistant-search" role="search">
      <img className="search-icon" src={imageFor('0:6068')} alt=""/>
      <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={search} onChange={event=>updateSearch(event.target.value)}/>
      {search&&<button type="button" aria-label="清空搜索" onClick={()=>updateSearch('')}><X size={16}/></button>}
    </div>
    <div className="im-list assistant-pane native-card">
    {(Object.keys(assistantSections) as Array<keyof typeof assistantSections>).map(section=>{
      const rows=results.filter(entry=>entry.section===section);
      if(query&&!rows.length)return null;
      const label=assistantSections[section];
      const addLabel=section==='expert'?'添加专家助手':'添加协作群';
      return <section className="assistant-section" aria-labelledby={baseId+'-'+section} key={section}>
        <header className="assistant-section-header">
          <h2 id={baseId+'-'+section}>{label}</h2>
          {!query&&section!=='pinned'&&
            <button type="button" aria-label={addLabel} aria-expanded={adding===section} onClick={()=>{
              setAdding(adding===section?undefined:section);setTitle('');setError('');
            }}><Plus size={17}/></button>}
        </header>
        {adding===section&&!query&&<form className="assistant-add-form" onSubmit={add}>
          <input ref={nameInput} autoFocus aria-label="名称" placeholder="输入名称" value={title} maxLength={40} onChange={event=>{setTitle(event.target.value);setError('')}}/>
          <button type="button" onClick={()=>setAdding(undefined)}>取消</button>
          <button type="submit" disabled={!title.trim()}>添加</button>
          {error&&<p role="alert">{error}</p>}
        </form>}
        <ul>
          {rows.map(entry=>{
            const unread=read.includes(entry.id)?0:entry.unread||0;
            return <li key={entry.id}><button type="button" className="conversation-row assistant-entry" onClick={()=>open(entry)}>
              <span className="avatar-wrap">
                <img className="im-avatar" src={entry.avatar} alt=""/>
                {unread>0&&<span className={'badge'+(section==='pinned'?' assistant-unread-dot':'')} aria-label={unread+' 条未读'}>{section!=='pinned'&&unread}</span>}
              </span>
              <span className="conversation-info"><strong>{entry.title}</strong></span>
            </button></li>;
          })}
        </ul>
      </section>;
    })}
    {query&&!results.length&&<p className="assistant-empty" role="status">未找到相关内容</p>}
    </div>
  </>;
}
