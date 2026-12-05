import {readWorkbenchTasks,type TaskKind} from '../data/workbenchTasks';
import {readImConversations} from '../im/conversations';
import {readScheduleEvents,scheduleEnded,todayKey} from '../schedule/data';
import {useEffect,useLayoutEffect,useState,useRef,useId,type FormEvent} from 'react';
import {ArrowRight,BellOff,Camera,ChevronDown,CirclePlus,Mic,Pin,Plus} from 'lucide-react';
import AppNavBar from './AppNavBar';
import SegmentedTabs from './SegmentedTabs';
import AssistantList from '../im/AssistantList';
import {messagingTabs,type MessagingTab} from '../im/assistantData';
import {imageFor, mascot, agents, skills, conversations, contacts, questions,readLocal,saveLocal} from '../data';
import type {Action} from './SceneAction';

export function Asset({node, className='', alt=''}:{node:string;className?:string;alt?:string}) {
  const src=imageFor(node);
  return src ? <img src={src} alt={alt} className={className} draggable={false}/> : null;
}
export function Search({value,onChange,placeholder='搜索',className='',onSearch}:{
  value:string;onChange:(s:string)=>void;placeholder?:string;className?:string;onSearch?:()=>void}) {
  return <div className={'search-control '+className}>
    {onSearch?<button aria-label="搜索全部联系人、群组和聊天记录" onClick={onSearch}><Asset node="0:6068" className="search-icon"/></button>:<Asset node="0:6068" className="search-icon"/>}<input aria-label={placeholder}
      placeholder={placeholder} value={value} onFocus={()=>onSearch?.()} onKeyDown={e=>{if(e.key==='Enter')onSearch?.()}} onChange={e=>onChange(e.target.value)}/>
    {value && <button aria-label="清空搜索" onClick={()=>onChange('')}>×</button>}
  </div>;
}
export function Directory({kind,onAction}:{kind:'agents'|'skills';onAction:(a:Action)=>void}) {
  const [search,setSearch]=useState(''); const [tab,setTab]=useState('全部');
  const tabs=kind==='agents'?['全部','自己创建','常用','热门','默认']:['全部','常用','热门','法务','数据分析'];
  const data=(kind==='agents'?agents:skills).filter(x=>(tab==='全部'||x.type===tab)&&x.name.toLowerCase().includes(search.toLowerCase()));
  return <>
    <div className="segmented header-toggle" role="tablist" aria-label="智能体与技能">
      {(['agents','skills'] as const).map((v,i)=><button key={v} role="tab" aria-selected={kind===v}
        onClick={()=>onAction({type:'navigate',value:v})}>{i===0?'智能体':'技能'}</button>)}
    </div>
    <Search value={search} onChange={setSearch} className="directory-search"/>
    <section className="directory native-card" aria-label={kind==='agents'?'智能体列表':'技能列表'}>
      <div className="directory-tabs" role="tablist">{tabs.map(t=><button key={t} role="tab"
        aria-selected={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</div>
      <div className="directory-items">{data.map(item=><button className="directory-row" key={item.name}
        onClick={()=>onAction({type:'agent',value:item.name})}>
        <span className={'app-icon '+item.color}><Asset node={item.icon}/></span>
        <span className="directory-info"><strong>{item.name}</strong><span>{item.intro}</span>
          <small><span aria-hidden>♟</span> 2万+ · @广新集团</small></span>
      </button>)}</div>
      {!data.length && <div className="empty-state"><img src={mascot} alt=""/><p>{search?'未找到相关内容':'暂无自己创建的智能体'}</p>
        <button className="text-link" onClick={()=>{setSearch('');setTab('全部')}}>查看全部</button></div>}
    </section>
  </>;
}
const messagingOrder=Object.keys(messagingTabs) as MessagingTab[];
export function MessagingList({kind,locationKey,onAction}:{kind:MessagingTab;locationKey:string;onAction:(a:Action)=>void}) {
  const tabList=useRef<HTMLDivElement>(null);
  const addButton=useRef<HTMLButtonElement>(null),addMenu=useRef<HTMLDivElement>(null);
  const addMenuId=useId();
  const [addOpen,setAddOpen]=useState(false);
  const query=new URLSearchParams(locationKey.split('?')[1]);
  const navigate=(value:string)=>onAction({type:'navigate',value});
  useEffect(()=>{
    if(kind!=='im-assistant'){
      setAddOpen(false);
    }
  },[kind]);
  useEffect(()=>{
    if(!addOpen)return;
    function dismiss(event:PointerEvent){
      const target=event.target;
      if(target instanceof Node&&!addButton.current?.contains(target)&&!addMenu.current?.contains(target))setAddOpen(false);
    }
    function onEscape(event:KeyboardEvent){
      if(event.key!=='Escape')return;
      setAddOpen(false);
      addButton.current?.focus();
    }
    document.addEventListener('pointerdown',dismiss);
    document.addEventListener('keydown',onEscape);
    return ()=>{
      document.removeEventListener('pointerdown',dismiss);
      document.removeEventListener('keydown',onEscape);
    };
  },[addOpen]);
  function requestAdd(destination:string){
    setAddOpen(false);
    const search=query.get('q');
    navigate(destination+(search?'?'+new URLSearchParams({q:search}):''));
  }
  return <>
    <AppNavBar className="app-messaging-navbar" label="会话顶部导航" title={
      <div className="segmented im-view-tabs" ref={tabList} role="tablist" aria-label="会话、通讯录与助理">
        {messagingOrder.map((value,index)=><button key={value} type="button" role="tab" aria-selected={kind===value} tabIndex={kind===value?0:-1}
          onClick={()=>{if(kind!==value)navigate(value)}} onKeyDown={event=>{
            const directions=['ArrowLeft','ArrowRight','Home','End'];
            if(!directions.includes(event.key))return;
            event.preventDefault();
            const next=event.key==='Home'?0:event.key==='End'?messagingOrder.length-1:
              (index+(event.key==='ArrowRight'?1:-1)+messagingOrder.length)%messagingOrder.length;
            if(kind!==messagingOrder[next])navigate(messagingOrder[next]);
            tabList.current?.querySelectorAll('button')[next]?.focus();
          }}>{messagingTabs[value]}</button>)}
      </div>
    } right={kind==='im-assistant'
      ?<button ref={addButton} type="button" className="im-add" aria-label="添加" aria-expanded={addOpen} aria-controls={addMenuId} onClick={()=>setAddOpen(!addOpen)}><CirclePlus size={22}/></button>
      :<button className="im-add" aria-label="创建群" onClick={()=>navigate('im-create-group?'+new URLSearchParams({origin:kind,from:'plus'}))}><CirclePlus size={22}/></button>}/>
    {kind==='im-assistant'&&addOpen&&<div ref={addMenu} id={addMenuId} className="add-menu assistant-toolbar-add-menu" role="group" aria-label="添加到助理">
      <button type="button" onClick={()=>requestAdd('im-assistant-create')}>新建助理</button>
      <button type="button" onClick={()=>requestAdd('im-assistant-group-create')}>新建协作群</button>
    </div>}
    {kind==='im-assistant'?<AssistantList key={query.get('q')||''} locationKey={locationKey} navigate={navigate}/>:<MessagingContent key={kind} kind={kind} onAction={onAction}/>}
  </>;
}
function MessagingContent({kind,onAction}:{kind:'im'|'contacts';onAction:(a:Action)=>void}) {
  const [search,setSearch]=useState('');
  const conversationRows=readImConversations();
  const [read,setRead]=useState<string[]>(()=>readLocal('im2-read',[]));
  return <>
    <Search value={search} onChange={setSearch} className="im-search" onSearch={()=>onAction({type:'navigate',value:'im-search-all?'+new URLSearchParams({origin:kind,q:search})})}/>
    {kind==='im' ? <section className="im-list native-card" aria-label="会话列表">
      {conversationRows.map((c,index)=>({...c,index})).filter(c=>c.name.includes(search)||c.preview.includes(search)).map(c=>
        <button key={c.index} className={'conversation-row'+(c.pinned?' is-pinned':'')} onClick={()=>{const next=[...new Set([...read,c.key])];setRead(next);saveLocal('im2-read',next);onAction({type:'conversation',value:c.name})}}>
          <span className="avatar-wrap">{c.avatar?<img src={c.avatar} className="im-avatar" alt=""/>:c.node?<Asset node={c.node} className="im-avatar"/>:<img src="/assets/im/member-0.png" className="im-avatar" alt=""/>}
            {c.unread>0&&!read.includes(c.key)&&!c.quiet&&<span className="badge">{c.unread}</span>}</span>
          <span className="conversation-info"><strong>{c.name}</strong><span>{c.preview}</span></span>
          <time>{c.time}<span className="conversation-flags">{c.pinned&&<Pin size={12} aria-label="已置顶"/>}{c.quiet&&<BellOff size={12} aria-label="免打扰"/>}</span></time>
        </button>)}
      {search&&!conversationRows.some(c=>c.name.includes(search)||c.preview.includes(search))&&<p className="empty-state">没有找到会话</p>}
    </section> : <div className="contacts-content">
      {!search && <section className="contact-company native-card">
        <button onClick={()=>onAction({type:'list',value:'我的群组'})}><span className="company-icon"><Asset node="0:5770"/></span><span>我的群组</span><i>›</i></button>
        <button onClick={()=>onAction({type:'list',value:'企业通讯录'})}><span className="company-icon"><Asset node="0:5787"/></span>
          <span>企业通讯录<small>广东省广新控股集团有限公司</small></span><i>›</i></button>
        <button className="company-child" onClick={()=>onAction({type:'list',value:'广新集团'})}>└ 广新集团<i>›</i></button>
      </section>}
      <p className="contacts-label">{search?'搜索结果':'最近联系人'}</p>
      <section className="contacts-list native-card">{contacts.filter(c=>c.name.includes(search)).map(c=><div className="contact-row" key={c.name}>
        <button className="contact-person" onClick={()=>onAction({type:'conversation',value:c.name})}><Asset node={c.node} className="contact-avatar"/><span>{c.name}</span></button>
        <button aria-label={'发消息给'+c.name} onClick={()=>onAction({type:'conversation',value:c.name})}><Asset node="0:5849"/></button>
        <button aria-label={'呼叫'+c.name} onClick={()=>onAction({type:'call',value:c.name})}><Asset node="0:5827"/></button>
      </div>)}
      {!contacts.some(c=>c.name.includes(search))&&<p className="empty-state">没有找到联系人</p>}</section>
    </div>}
  </>;
}
export function Suggestions({onAction}:{onAction:(a:Action)=>void}) {
  const rows=[questions[0],questions[1],questions[3],questions[2],questions[4]];
  return <section className="chat-suggestions native-card" data-kind="popular" aria-label="热门回答">
    <h3 className="suggestion-heading">热门回答</h3>
    {rows.map((q,i)=><button className="suggestion-row" key={q+i} onClick={()=>onAction({type:'question',value:q})}>
      <span>{i+1}.</span><span>{q}</span></button>)}
  </section>;
}
export function Todo({onAction}:{onAction:(a:Action)=>void}) {
  const [tab,setTab]=useState<TaskKind>('pending');
  const tabId=useId();
  const tasks=readWorkbenchTasks(),pendingCount=tasks.filter(task=>task.kind==='pending').length,rows=tasks.filter(task=>task.kind===tab);
  return <section className="work-todo native-card"><header><h2>统一待办</h2><button onClick={()=>onAction({type:'list',value:'统一待办'})}>更多 ›</button></header>
    <SegmentedTabs id={tabId} className="todo-tabs" label="待办分类" value={tab} onChange={setTab} panels options={[{value:'pending',label:'待办('+pendingCount+')'},{value:'completed',label:'已办'},{value:'messages',label:'消息'}]}/>
    <div role="tabpanel" id={tabId+'-panel-'+tab} aria-labelledby={tabId+'-'+tab}>
    {rows.slice(0,3).map(task=><button className="todo-row" key={task.id} onClick={()=>onAction({type:task.kind==='pending'?'approve':'todo-detail',value:task.id})}
      ><strong>{task.title}</strong><span className="todo-meta"><span>{task.author}</span><span>{task.time}</span><span>来源系统</span></span></button>)}
    {!rows.length&&<p className="small-empty">暂无{tab==='messages'?'消息':tab==='completed'?'已办事项':'待办事项'}</p>}
    </div>
  </section>;
}
export function FeatureCards({onAction,pad=false}:{onAction:(a:Action)=>void;pad?:boolean}){
  const carousel=useRef<HTMLDivElement>(null),scrollTimer=useRef<number|undefined>(undefined),[scrollLeft,setScrollLeft]=useState(22),[scrolling,setScrolling]=useState(false);
  const step=129;
  const items=[
    {name:'财务自动差旅',description:'一句话提交出差申请单',image:'document-card.png',color:'#006dff'},
    {name:'法智小新',description:'解法规，答操作',image:'legal-card.png',color:'#722ed1'},
    {name:'制作PPT',description:'从需求到方案一键生成完整方案',image:'ppt-card.png',color:'#ff7d00'},
    {name:'AI+员工服务',description:'一句话提交请假、加班申请',image:'employee-card.png',color:'#ff0000'}];
  useLayoutEffect(()=>{
    if(!pad)carousel.current?.scrollTo({left:22,behavior:'auto'});
  },[pad]);
  useEffect(()=>()=>{if(scrollTimer.current!==undefined)window.clearTimeout(scrollTimer.current)},[]);
  const cardStyle=(index:number)=>{const center=16+64.5+index*step,offset=(center-(scrollLeft+187.5))/step,curve=Math.max(-1.65,Math.min(1.65,offset)),distance=Math.min(1.5,Math.abs(curve)),verticalOffset=Math.max(0,distance*22-4);return {transform:`translateY(${verticalOffset}px) scale(${1-distance*.1}) rotate(${curve*8}deg)`,zIndex:String(20-Math.round(distance*10))}};
  const handleScroll=(event:React.UIEvent<HTMLDivElement>)=>{
    const element=event.currentTarget;
    setScrollLeft(Math.max(0,Math.min(element.scrollWidth-element.clientWidth,element.scrollLeft)));setScrolling(true);
    if(scrollTimer.current!==undefined)window.clearTimeout(scrollTimer.current);
    scrollTimer.current=window.setTimeout(()=>setScrolling(false),160);
  };
  return <div ref={carousel} className={'feature-carousel'+(scrolling?' is-scrolling':'')} aria-label="AI 功能卡片" onScroll={pad?undefined:handleScroll}>
    {items.map((x,index)=><button className="feature-card" style={pad?undefined:cardStyle(index)} key={x.name} onClick={()=>onAction({type:'agent',value:x.name})}>
      <img src={'/assets/chat/'+x.image} alt=""/><h3 style={{color:x.color}}>{x.name}</h3><b style={{background:x.color}}/>
      <p>{x.description}</p><span className="feature-arrow"><ArrowRight size={18} strokeWidth={1.5}/></span>
    </button>)}
  </div>;
}
export function Calendar({onAction}:{onAction:(a:Action)=>void}) {
  const [day,setDay]=useState(24), [week,setWeek]=useState(0);
  const days=[20,21,22,23,24,25];
  const entries=readScheduleEvents().filter(event=>event.id.startsWith('sample-'+todayKey()+'-'));
  return <section className="work-calendar native-card"><header><h2>我的日程</h2><button onClick={()=>onAction({type:'navigate',value:'schedule'})}>更多 ›</button></header>
    <div className="week-strip"><button aria-label="上一周" onClick={()=>setWeek(week-1)}>‹</button>
      {days.map((d,i)=><button className={day===d+week*7?'current':''} key={d} onClick={()=>setDay(d+week*7)}>
        <small>{['一','二','三','四','五','六'][i]}</small><span>{d+week*7===24?'今':((d+week*7-1)%30+30)%30+1}</span></button>)}
      <button aria-label="下一周" onClick={()=>setWeek(week+1)}>›</button></div>
    <div className="work-schedule-list">{(day===24?entries:[]).map(entry=><button key={entry.id} className="calendar-event work-schedule-entry" title={entry.title} onClick={()=>onAction({type:'meeting-detail',value:entry.id})}>
      <div className="work-schedule-title"><time>{entry.start.slice(11,16)}</time><strong>{entry.title}</strong></div>
      <div className="work-schedule-meta"><span className={'work-schedule-status '+(scheduleEnded(entry)?'is-complete':'')}>{scheduleEnded(entry)?'已完成':new Date(entry.start).getTime()<=Date.now()?'进行中':'未开始'}</span><span>发起人</span><Asset node="0:6868"/><b>{entry.creator||'上官成硕'}</b>{entry.location&&<><span>{entry.kind==='trip'?'途经及目的地':'地址'}</span><b>{entry.location}</b></>}</div>
    </button>)}{day!==24&&<p className="work-schedule-empty">当天暂无日程</p>}</div>
  </section>;
}
export {default as Composer} from './Composer';
