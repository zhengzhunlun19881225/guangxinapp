import {useState} from 'react';
import {X} from 'lucide-react';
import {imageFor,readLocal} from '../data';
import {assistantSections,readAssistantEntries,readAssistantMessages,type AssistantEntry} from './assistantData';
import './assistant-list.css';

const searchLabel='搜索助手、群聊和内容';

export default function AssistantList({locationKey,navigate}:{locationKey:string;navigate:(route:string)=>void}) {
  const restoredSearch=new URLSearchParams(locationKey.split('?')[1]).get('q')||'';
  const [search,setSearch]=useState(restoredSearch);
  const entries=readAssistantEntries();
  const [read]=useState(()=>readLocal<string[]>('im-assistant-read',[]));
  const query=search.trim().toLocaleLowerCase();
  const results=entries.flatMap(entry=>{
    const conversation=readAssistantMessages(entry.id,entry);
    if(!entry.title.toLocaleLowerCase().includes(query)&&!conversation.some(message=>message.text?.toLocaleLowerCase().includes(query)))return [];
    const latest=conversation.at(-1);
    const messageText=latest?.text.trim().replace(/\s+/g,' ');
    const attachmentName=latest?.attachments?.[0]?.name||latest?.legacyAttachment?.name;
    const preview=messageText||(latest?.image?'[图片]':attachmentName?'[附件] '+attachmentName:'');
    const time=latest?.time||[...conversation].reverse().find(message=>message.time)?.time;
    return [{entry,preview,time}];
  });
  const orderedResults=assistantSections.flatMap(section=>results.filter(({entry})=>entry.section===section));

  function updateSearch(value:string) {
    setSearch(value);
    if(!value&&restoredSearch)navigate('im-assistant');
  }

  function open(entry:AssistantEntry) {
    const returnTo=search.trim()?'im-assistant?'+new URLSearchParams({q:search}):'im-assistant';
    navigate('im-chat?'+new URLSearchParams({assistant:entry.id,return:returnTo}));
  }

  return <>
    <div className="search-control im-search assistant-search" role="search">
      <img className="search-icon" src={imageFor('0:6068')} alt=""/>
      <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={search} onChange={event=>updateSearch(event.target.value)}/>
      {search&&<button type="button" aria-label="清空搜索" onClick={()=>updateSearch('')}><X size={16}/></button>}
    </div>
    <div className="im-list assistant-pane native-card">
      {orderedResults.length>0&&<ul className="assistant-entries" aria-label="助理列表">
        {orderedResults.map(({entry,preview,time})=>{
          const unread=read.includes(entry.id)?0:entry.unread||0;
          const pinned=entry.section==='pinned';
          return <li key={entry.id}><button type="button" className="conversation-row assistant-entry" onClick={()=>open(entry)}>
            <span className="avatar-wrap">
              <img className="im-avatar" src={entry.avatar} alt=""/>
              {unread>0&&<span className={'badge'+(pinned?' assistant-unread-dot':'')} aria-label={unread+' 条未读'}>{!pinned&&unread}</span>}
            </span>
            <span className="conversation-info"><strong>{entry.title}</strong><span>{preview||'暂无聊天'}</span></span>
            {time&&<time>{time}</time>}
          </button></li>;
        })}
      </ul>}
      {query&&!orderedResults.length&&<p className="assistant-empty" role="status">未找到相关内容</p>}
    </div>
  </>;
}
