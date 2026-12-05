import {useId,useRef,useState} from 'react';
import {ChevronLeft,MessageCirclePlus,X,Volume2,Copy,Download,RotateCw,ThumbsUp,ThumbsDown,FileText,FileType} from 'lucide-react';
import AppNavBar,{NavBackIcon} from './AppNavBar';
import {assets} from '../assets';
import type {Message} from '../data';
import type {Action} from './SceneAction';
import {FeatureCards,Suggestions} from './Controls';
import {copyText,downloadText,type SharePayload} from '../features/data';
import {ComposerAttachmentPreview} from './ComposerAttachments';
import {attachmentSize,type ComposerAttachment} from './attachmentStore';
import AiToolIcon from './AiToolIcon';
import {imAsset} from '../im/data';
import {type AssistantProfile} from '../im/assistantProfile';
import '../im/message.css';
import './ChatPage.css';

type Props={pad?:boolean;hideWelcome:boolean;active:boolean;messages:Message[];selectedAgent:string;height:number;onAction:(action:Action)=>void;onHome:()=>void;onClearAgent:()=>void;onForward:(payload:SharePayload)=>void;title?:string;backToList?:()=>void;personalProfile?:AssistantProfile};

function AiAnswerCard({message,onAction}:{message:Message;onAction:(action:Action)=>void}){
 const answer=message.text,answerTitle=message.title||answer.split('\n')[0].slice(0,60)||'AI回答';
 const body=message.title&&answer.startsWith(message.title)?answer.slice(message.title.length).trim():answer;
 const references=message.references||[];
 const [expanded,setExpanded]=useState(false),referenceId=useId();
 const content=<>
  {message.title&&<h2>{message.title}</h2>}
  {body.split(/\n\s*\n/).filter(Boolean).map((block,index)=>{
   const [heading,...lines]=block.split('\n');
   return <section key={index}>{lines.length&&/^[一二三四五六七八九十]+、/.test(heading)?<><h3>{heading}</h3><p>{lines.join('\n')}</p></>:<p>{block}</p>}</section>;
  })}
  {!!references.length&&<><div className="ai-reference-heading"><strong>引用</strong><button type="button" onClick={()=>setExpanded(value=>!value)} aria-expanded={expanded} aria-controls={referenceId}>{expanded?'收起':'展开'}</button></div>
  {expanded&&<div id={referenceId} className="ai-references">{references.map(({id,name})=><div className="ai-reference" key={id}><span className={'ai-reference-icon '+(/\.pdf$/i.test(name)?'pdf':'doc')}>{/\.pdf$/i.test(name)?<FileType size={14}/>:<FileText size={14}/>}</span><span>{name}</span></div>)}</div>}</>}
 </>;
 const actions=<div className={'ai-answer-actions'+(references.length&&expanded?' has-references':'')}><button aria-label="朗读回答"><Volume2 size={17}/></button><button aria-label="复制回答" onClick={()=>copyText(answer).catch(()=>onAction({type:'external-app-tip',value:'请使用系统复制操作'}))}><Copy size={17}/></button><button aria-label="下载回答" onClick={()=>downloadText(answer,answerTitle+'.txt')}><Download size={17}/></button><button aria-label="重新生成"><RotateCw size={17}/></button><button aria-label="分享回答" onClick={()=>onAction({type:'share-answer',value:answer})}><AiToolIcon name="share" size={17}/></button><i/><button aria-label="赞" onClick={()=>onAction({type:'answer-feedback',value:'positive'})}><ThumbsUp size={17}/></button><button aria-label="踩" onClick={()=>onAction({type:'answer-feedback',value:'negative'})}><ThumbsDown size={17}/></button></div>;
 return <article className="ai-answer-card" aria-label={'AI回答：'+answerTitle}>{content}{actions}</article>;
}

function MessageMedia({message,preview,conversation=false}:{message:Message;preview:(attachment:ComposerAttachment)=>void;conversation?:boolean}){
 return <>
  {message.image&&<a href={message.image} download="聊天图片" className="chat-history-image"><img className={conversation?'im2-chat-photo':undefined} src={message.image} alt="聊天图片"/></a>}
  {message.legacyAttachment&&<a download={message.legacyAttachment.name} href={message.legacyAttachment.url} className="im2-bubble">
    <FileText size={18}/>{message.legacyAttachment.name}
  </a>}
  {!!message.attachments?.length&&<div className="message-attachments" aria-label="已发送附件">{message.attachments.map(item=><button type="button" className="message-attachment" key={item.id} onClick={()=>preview(item)} aria-label={'预览已发送附件 '+item.name}><FileText size={22}/><span><strong>{item.name}</strong><small>{attachmentSize(item.size)} · {item.source}</small></span></button>)}</div>}
 </>;
}
function forwardMessage(message:Message):SharePayload{
 if(message.image)return {kind:'image',title:'聊天图片',url:message.image};
 if(message.legacyAttachment)return {kind:'file',title:message.legacyAttachment.name,url:message.legacyAttachment.url};
 if(/^https?:\/\/\S+$/.test(message.text.trim()))return {kind:'link',title:'分享链接',url:message.text.trim()};
 const attachments=message.attachments?.map(item=>'[附件] '+item.name)||[];
 return {kind:'text',title:'分享消息',text:[message.text,...attachments].filter(Boolean).join('\n')};
}

function PersonalMessage({message,preview,onForward,profile}:{message:Message;preview:(attachment:ComposerAttachment)=>void;onForward:(payload:SharePayload)=>void;profile:AssistantProfile}){
 const outgoing=message.role==='user';
 return <div>
  {message.time&&<p className="im2-message-time">{message.time}</p>}
  <div className={'im2-message '+(outgoing?'im2-out':'im2-in')}>
   <img className="im2-avatar" src={outgoing?imAsset('self-avatar'):profile.avatar} alt=""/>
   <div className="im2-message-main">
    {!outgoing&&<small>{profile.name}</small>}
    {message.text&&<p className="im2-bubble personal-message-text">{message.text.split(/(https?:\/\/[^\s，。！？、；）”]+)/).map((part,index)=>/^https?:\/\//.test(part)
      ?<a key={index} href={part} target="_blank" rel="noreferrer">{part}</a>:part)}</p>}
    <MessageMedia message={message} preview={preview} conversation/>
    {!!message.references?.length&&<details className="personal-message-references">
     <summary>引用</summary>
     <ul>{message.references.map(reference=><li key={reference.id}>{reference.name}</li>)}</ul>
    </details>}
    {(message.text||message.image||message.legacyAttachment||!!message.attachments?.length)&&<button type="button" className="im2-message-forward" onClick={()=>onForward(forwardMessage(message))}>转发</button>}
    {outgoing&&typeof message.read==='boolean'&&<small className={message.read?'im2-read':'im2-unread'}>{message.read?'已读':'未读'}</small>}
   </div>
  </div>
 </div>;
}
function PersonalAssistantWelcome({profile}:{profile:AssistantProfile}){
 return <div className="personal-assistant-welcome">
  <section className="personal-assistant-profile" aria-labelledby="personal-assistant-profile-name">
   <img src={profile.avatar} alt="" width="76" height="76"/>
   <h2 id="personal-assistant-profile-name">{profile.name}</h2>
   {profile.position&&<p className="personal-assistant-role">{profile.position}</p>}
   {profile.duties&&<p>{profile.duties}</p>}
  </section>
 </div>;
}

export default function ChatPage({pad,hideWelcome,active,messages,selectedAgent,height,onAction,onHome,onClearAgent,onForward,title='广智新',backToList,personalProfile}:Props){
 const root=useRef<HTMLElement>(null),[preview,setPreview]=useState<ComposerAttachment|null>(null);
 const back=backToList||(active?onHome:()=>onAction({type:'navigate',value:'workbench'}));
 return <section ref={root} className={'chat-page'+(backToList?' personal-assistant-chat':'')} style={{minHeight:height}}>
  <header className="chat-header">
   <div className="chat-status"><time>19:41</time><div><img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/></div></div>
   <AppNavBar
    className="chat-navbar"
    label={backToList?title+'导航':'小新 AI 导航'}
    title={personalProfile?<h1 className="personal-chat-title"><button type="button" aria-label={'查看'+title+'资料'} onClick={()=>onAction({type:'navigate',value:'im-assistant-profile'})}><img src={personalProfile.avatar} width="24" height="24" alt=""/><span>{title}</span></button></h1>:<div className="chat-nav-heading"><h1>{title}</h1><p>内容由AI生成仅供参考</p></div>}
    left={<>
     <button className="chat-nav-action" aria-label={backToList?'返回助理列表':active?'返回 AI 首页':'返回工作台'} onClick={back}>
      {backToList?<NavBackIcon/>:<ChevronLeft size={22}/>}
     </button>
     <button className="chat-nav-action chat-history-action" aria-label="打开历史记录" onClick={()=>onAction({type:'navigate',value:'history'})}>
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M4 5h14M4 11h14M4 17h9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/></svg>
     </button>
    </>}
    right={<>
      {personalProfile&&<span className="chat-browser-icon" aria-hidden="true">
        <img src="/assets/ui/browser-window.png" alt=""/>
      </span>}
      <button className="chat-nav-action" aria-label="新建对话" onClick={()=>onAction({type:'new-chat',value:'新建对话'})}><MessageCirclePlus size={22} aria-hidden="true"/></button>
    </>}
   />

  </header>
   {selectedAgent&&<button className="chat-selected-agent" onClick={onClearAgent}>{selectedAgent}<X size={14}/></button>}
  {!active?<>{!hideWelcome&&(personalProfile?<PersonalAssistantWelcome profile={personalProfile}/>:<div className="chat-welcome"><h2>您好，欢迎使用广智新</h2><FeatureCards onAction={onAction} pad={pad}/><Suggestions onAction={onAction}/></div>)}</>:personalProfile?
   <section className="personal-conversation im2-messages" aria-label={title+'对话'}>
    {messages.map((message,index)=><PersonalMessage key={index} message={message} preview={setPreview} onForward={onForward} profile={personalProfile}/>)}
   </section>:<>
   <section className="ai-messages" aria-label="AI 对话">{messages.map((message,index)=><div className={'message '+message.role} key={index}>
    {message.role==='assistant'&&!message.plain?<AiAnswerCard message={message} onAction={onAction}/>:message.text&&<p>{message.text}</p>}
    <MessageMedia message={message} preview={setPreview}/>
   </div>)}</section>
  </>}
 {preview&&root.current?.closest<HTMLElement>('.device')&&<ComposerAttachmentPreview device={root.current.closest<HTMLElement>('.device')!} item={preview} close={()=>setPreview(null)}/>}
 </section>;
}
