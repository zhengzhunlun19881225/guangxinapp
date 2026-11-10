import {ChevronLeft,X} from 'lucide-react';
import {assets} from '../assets';
import type {Message} from '../data';
import type {Action} from './SceneAction';
import {FeatureCards,Suggestions} from './Controls';
import './ChatPage.css';

type Props={active:boolean;messages:Message[];selectedAgent:string;history:string[];height:number;onAction:(action:Action)=>void;onHome:()=>void;onClearAgent:()=>void};
export default function ChatPage({active,messages,selectedAgent,history,height,onAction,onHome,onClearAgent}:Props){
 return <section className="chat-page" style={{minHeight:height}}>
  <header className="chat-header">
   <div className="chat-status"><time>19:41</time><div><img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/></div></div>
   <nav aria-label="小新 AI 导航"><button aria-label={active?'返回 AI 首页':'返回工作台'} onClick={()=>active?onHome():onAction({type:'navigate',value:'workbench'})}><ChevronLeft size={24}/></button><button aria-label="打开历史记录" onClick={()=>onAction({type:'navigate',value:'history'})}><img src={assets.chat.img7} alt=""/></button><h1>广智新</h1></nav>
  </header>
  {!active?<div className="chat-welcome"><h2>您好，欢迎使用广智新</h2><FeatureCards onAction={onAction}/><Suggestions history={history} onAction={onAction}/></div>:<>
   {selectedAgent&&<button className="chat-selected-agent" onClick={onClearAgent}>{selectedAgent}<X size={14}/></button>}
   <section className="ai-messages" aria-label="AI 对话">{messages.map((message,index)=><div className={'message '+message.role} key={index}><small>{message.role==='user'?'我':selectedAgent||'小新助手 · 演示回复'}</small><p>{message.text}</p></div>)}</section>
  </>}
 </section>;
}
