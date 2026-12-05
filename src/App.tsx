import {lazy,Suspense,useCallback,useEffect,useLayoutEffect,useRef,useState,type ComponentType,type FormEvent,type CSSProperties} from 'react';
import manifest from './manifest.json';
import type {ComposerRequest} from './components/Composer';
import type {ComposerAttachment} from './components/attachmentStore';
import {assets} from './assets';
import {contacts,historyItems,mascot,questions,readLocal,roles,saveLocal,type Message} from './data';
import {Asset,Calendar,Composer,Directory,MessagingList,Search,Todo} from './components/Controls';
import type {Action,SceneProps} from './components/SceneAction';
import MobileSpec from './components/MobileSpec';
import ProfilePage,{ProfilePanel} from './components/ProfilePage';
import ToastMessage from './components/ToastMessage';
import RecentForms,{RecentFormsList,RecentFormEditor} from './components/RecentForms';
import DailyBrief,{BriefWorkload} from './components/DailyBrief';
import AnniversaryGreeting from './components/AnniversaryGreeting';
import {DailyBriefHistory,DailyBriefSources} from './components/BriefDialogs';
import {PortalFilterForm} from './components/PortalFilters';
import ShortcutCard from './apps/ShortcutCard';
import GlobalSearch from './components/GlobalSearch';
import OverlayScrollbars from './components/OverlayScrollbars';
import ResearchUpdates from './components/ResearchUpdates';
import ReformCockpit from './components/ReformCockpit';
import EnterpriseBenchmark,{benchmarkPreviewCount,enterpriseBenchmarks} from './components/EnterpriseBenchmark';
import ProjectInvestments,{defaultInvestmentFilters} from './components/ProjectInvestments';
import {findWorkbenchTask} from './data/workbenchTasks';
import TodoDetail,{referenceTodos,TodoDetailList} from './components/TodoDetail';
import MeetingDetail from './components/MeetingDetail';
import CloseButton from './components/CloseButton';
import TravelDocuments from './components/TravelDocuments';
import AnswerFeedback from './components/AnswerFeedback';
import ChatPage from './components/ChatPage';
import {createDemoReply,normalizeDemoMessages} from './ai/replies';
import AppNavBar,{NavSearchIcon} from './components/AppNavBar';
import WorkbenchHeader from './components/WorkbenchHeader';
import LeaderScenePortalToggle from './screens/LeaderScenePortalToggle';
import LeaderNotices from './screens/LeaderNotices';
import PortalBanner from './components/PortalBanner';
import PortalNews,{PortalNewsPage,PortalNewsDetail} from './components/PortalNews';
import NewsSubscription from './components/NewsSubscription';
import GroupNews from './components/GroupNews';
import ServiceAlerts,{ServiceAlertsDetail} from './components/ServiceAlerts';
import HotspotTracking,{HotspotDetail,hotspotTitle} from './components/HotspotTracking';
import {readHotspotSettings} from './data/hotspotSubscriptions';
const GroupNewsDetail=lazy(()=>import('./components/GroupNewsDetail'));
const GroupNewsArticle=lazy(()=>import('./components/GroupNewsDetail').then(module=>({default:module.GroupNewsArticle})));
import {readSubscription} from './data/newsSubscription';
import {readNewsFeedback,type NewsFeedback} from './data/portalNews';
const ApplicationsPage=lazy(()=>import('./apps/ApplicationsPage'));
import {imRoutes,imTitles,initialGroups} from './im/data';
import {assistantProfileDefaults,isMessagingTab,messagingTabs,readAssistantDraft,readAssistantEntries,readAssistantMessages} from './im/assistantData';
import {assistantScope,personalAssistantId} from './im/assistantScope';
import {readAssistantProfile,type AssistantProfile,type AssistantProfileState} from './im/assistantProfile';
import AssistantCreate from './im/AssistantCreate';
import {readScheduleEvents,scheduleRoutes,scheduleTitle,scheduleTitles} from './schedule/data';
import {featureRoutes,featureTitles,startShare,type SharePayload} from './features/data';
const FeaturePages=lazy(()=>import('./features/FeaturePages'));
const SkillTreePicker=lazy(()=>import('./components/SkillTreePicker'));
const ImPages=lazy(()=>import('./im/ImPages'));
const AssistantSkillsPage=lazy(()=>import('./im/AssistantSkillsPage'));
const AssistantProfilePage=lazy(()=>import('./im/AssistantProfilePage'));
const AssistantAvatarPage=lazy(()=>import('./im/AssistantAvatarPage'));
const AssistantMemoryPage=lazy(()=>import('./im/AssistantMemoryPage'));
const SchedulePages=lazy(()=>import('./schedule/SchedulePages'));
const scenes:Record<string,ComponentType<SceneProps>>={
 chat:lazy(()=>import('./screens/ChatScene')),history:lazy(()=>import('./screens/HistoryScene')),
 skills:lazy(()=>import('./screens/SkillsScene')),agents:lazy(()=>import('./screens/AgentsScene')),
 contacts:lazy(()=>import('./screens/ContactsScene')),im:lazy(()=>import('./screens/ImScene')),
 'portal-overview':lazy(()=>import('./screens/OverviewScene')),workbench:lazy(()=>import('./screens/WorkbenchScene')),
 workbench2:lazy(()=>import('./screens/WorkbenchScene')),
 'portal-manager':lazy(()=>import('./screens/ManagerScene')),'portal-leader':lazy(()=>import('./screens/LeaderScene')),
 'portal-staff':lazy(()=>import('./screens/StaffScene'))};
const assistantRoutes=['im-assistant-skills','im-assistant-profile','im-assistant-avatar','im-assistant-create','im-assistant-group-create','im-assistant-memory'];
const validRoutes=[...manifest.map(p=>p.route),'im-assistant',...assistantRoutes,'profile','canvases','mobile-spec','apps','portal-news','group-news-detail',...imRoutes,...scheduleRoutes,...featureRoutes];
const navMasks=['','nav-workbench.svg','nav-portal.svg','nav-im.svg','nav-profile.svg'];
const padHomeRoutes=['workbench','workbench2','portal-overview','portal-leader','portal-manager','portal-staff'];
const padLegacyRoutes=['agents','skills'];
function isTouchTablet(){
  return matchMedia('(any-pointer: coarse)').matches
    && Math.min(window.screen.width,window.screen.height)>=700;
}
function previewLink(pad:boolean,hash:string){
  const url=new URL(location.href);
  if(pad)url.searchParams.set('layout','pad');
  else url.searchParams.set('layout','phone');
  url.hash=hash||'/workbench';
  return url.pathname+url.search+url.hash;
}
const overviewAssetMapHeight=450;
const overviewAssetMapOffset=overviewAssetMapHeight+10;
const reformCockpitHeight=240;
const benchmarkRowHeight=30;
const benchmarkToggleHeight=44;
function benchmarkCardHeight(rowCount:number, expanded:boolean){
  const visibleRows=expanded?rowCount:Math.min(benchmarkPreviewCount,rowCount);
  return 62+visibleRows*benchmarkRowHeight+(rowCount>benchmarkPreviewCount?benchmarkToggleHeight:0);
}
const overviewFinancialHeight=347;
const overviewKpiSpacing=20;
// The original layout used 10px between rows and 11px before the ratios.
const overviewKpiOffset=(overviewKpiSpacing-10)+(overviewKpiSpacing-11);
const afterFinancialOffset=overviewKpiOffset+overviewFinancialHeight-340;
function currentRoute(){
  const hashRoute=location.hash.replace(/^#\/?/,'').split('?')[0];
  const captureRoute=(new URLSearchParams(location.search).get('route')||'').split('?')[0];
  const r=hashRoute.startsWith('figmacapture')?captureRoute:hashRoute;
  return validRoutes.includes(r)?r:'workbench';
}

function Modal({action,close,children}:{action:Action;close:()=>void;children:React.ReactNode}){
  const ref=useRef<HTMLDivElement>(null);
  const isArticle=action.type==='portal-news-detail'||action.type==='group-news-detail';
  const isRecord=['approve','todo-detail','meeting-detail'].includes(action.type);
  const recordTitle=action.type==='meeting-detail'?readScheduleEvents().find(event=>event.id===action.value):undefined;
  useEffect(()=>{
    const previous=document.activeElement as HTMLElement;
    ref.current?.querySelector<HTMLElement>('button,input,select,textarea')?.focus();
    function key(e:KeyboardEvent){
      if(e.key==='Escape') close();
      if(e.key==='Tab'){
        const nodes=Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,textarea,a[href],[tabindex="0"]')||[]);
        if(!nodes.length)return;
        const first=nodes[0],last=nodes[nodes.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    }
    document.addEventListener('keydown',key);
    return()=>{document.removeEventListener('keydown',key);previous?.focus()};
  },[close]);
  return <div className="modal-backdrop" onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <section className={'modal-sheet app-close-surface modal-'+action.type+(isArticle?' modal-article':'')+(isRecord?' modal-record':'')} role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={ref}>
      <header className={isArticle?'article-closebar':undefined}>{!isArticle&&<h2 id="modal-title">{isRecord?(recordTitle?scheduleTitle(recordTitle):findWorkbenchTask(action.value)?.title||action.value):action.type==='answer-feedback'?(action.value==='positive'?'满意打分':'不满意反馈'):(action.type==='portal-news-detail'||action.type==='group-news-detail')?'资讯详情':action.type==='service-alerts'?(action.value==='all'?'全部智能提醒':'智能提醒详情'):action.type.startsWith('hotspot-')?hotspotTitle(action):action.value}</h2>}<CloseButton aria-label="关闭弹窗" onClick={close}/></header>
      <div className="modal-body">{children}</div>
    </section>
  </div>;
}

function DemoForm({title,onDone}:{title:string;onDone:(text:string)=>void}){
  const [name,setName]=useState(''),[reason,setReason]=useState(''),[start,setStart]=useState(''),[end,setEnd]=useState('');
  function submit(e:FormEvent){e.preventDefault();if(end&&start&&end<start)return;
    const item={title,name,reason,start,end,id:Date.now()};
    const saved=saveLocal('applications',[...readLocal<unknown[]>('applications',[]),item]);
    onDone(saved?'已保存'+title+'，可在“我的申请”中查看':'本机存储不可用，请保留填写内容');}
  return <form className="demo-form" onSubmit={submit}>
    <label>{title==='添加联系人'?'姓名或手机号':'申请人'}<input required value={name} onChange={e=>setName(e.target.value)} placeholder="请输入"/></label>
    {title!=='添加联系人'&&<div className="date-fields"><label>开始日期<input type="date" required value={start} onChange={e=>setStart(e.target.value)}/></label>
      <label>结束日期<input type="date" required min={start} value={end} onChange={e=>setEnd(e.target.value)}/></label></div>}
    <label>{title==='添加联系人'?'备注':'申请事由'}<textarea required value={reason} onChange={e=>setReason(e.target.value)} placeholder="请填写详细信息" rows={4}/></label>
    <p className="demo-note">填写内容保存在本机，用于交互演示。</p><button className="primary-button" type="submit">提交申请</button>
  </form>;
}
function Conversation({name}:{name:string}){
  const key='messages-'+name;
  const [messages,setMessages]=useState<Message[]>(()=>readLocal<Message[]>(key,[{role:'assistant',text:'下午1点30分有一个需求沟通会议，请提前准备好相关资料。'}]));
  const [text,setText]=useState('');
  function send(e:FormEvent){e.preventDefault();if(!text.trim())return;
    const next:Message[]=[...messages,{role:'user',text:text.trim()}];setMessages(next);saveLocal(key,next);setText('')}
  return <><div className="im-thread">{messages.map((m,i)=><div key={i} className={'message '+m.role}><small>{m.role==='user'?'我':name}</small><p>{m.text}</p></div>)}</div>
    <form className="im-send" onSubmit={send}><input aria-label="消息内容" placeholder="发送消息" value={text} onChange={e=>setText(e.target.value)}/><button className="primary-button" disabled={!text.trim()}>发送</button></form>
    <p className="demo-note">本机会话演示</p></>;
}

export default function App(){
  const [requestedRoute,setRoute]=useState(currentRoute),[modal,setModal]=useState<Action|null>(null),[toast,setToast]=useState('');
  const captureState=location.hash.startsWith('#figmacapture')?(new URLSearchParams(location.search).get('state')||''):'';
  const [requestedLocationKey,setLocationKey]=useState(()=>location.hash.startsWith('#figmacapture')?`#/${new URLSearchParams(location.search).get('route')||''}`:location.hash),[deviceHeight,setDeviceHeight]=useState(812);
  const layout=new URLSearchParams(location.search).get('layout');
  const [touchTablet,setTouchTablet]=useState(isTouchTablet);
  const [landscapeViewport,setLandscapeViewport]=useState(()=>matchMedia('(orientation: landscape)').matches);
  const [padOrientation,setPadOrientation]=useState<'landscape'|'portrait'>();
  const pad=layout==='pad'||(layout!=='phone'&&touchTablet);
  useEffect(()=>{
    const tablet=matchMedia('(any-pointer: coarse)');
    const orientation=matchMedia('(orientation: landscape)');
    const changeTablet=()=>setTouchTablet(isTouchTablet());
    const changeOrientation=()=>setLandscapeViewport(orientation.matches);
    tablet.addEventListener('change',changeTablet);
    orientation.addEventListener('change',changeOrientation);
    return()=>{
      tablet.removeEventListener('change',changeTablet);
      orientation.removeEventListener('change',changeOrientation);
    };
  },[]);
  const padLandscape=pad&&(padOrientation?padOrientation==='landscape':landscapeViewport);
  const [wideWorkspace,setWideWorkspace]=useState(()=>matchMedia('(min-width:1200px)').matches);
  const [preview,setPreview]=useState(()=>({route:currentRoute()==='mobile-spec'?'workbench':currentRoute(),locationKey:location.hash}));
  const sideSpec=wideWorkspace&&!pad;
  const previewRoute=sideSpec&&requestedRoute==='mobile-spec'?preview.route:requestedRoute;
  const route=readLocal<boolean>('im2-session',true)===false&&(isMessagingTab(previewRoute)||assistantRoutes.includes(previewRoute)||imRoutes.includes(previewRoute)||(previewRoute.startsWith('im-')&&featureRoutes.includes(previewRoute)))?'im-login':previewRoute;
  const locationKey=sideSpec&&requestedRoute==='mobile-spec'?preview.locationKey:requestedLocationKey;
  const routeQuery=new URLSearchParams(locationKey.split('?')[1]);
  const requestedAssistantId=routeQuery.get('assistant');
  const assistantEntry=requestedAssistantId?readAssistantEntries().find(entry=>entry.id===requestedAssistantId):undefined;
  const assistantId=assistantEntry?.id||personalAssistantId;
  const scope=assistantScope(assistantId);
  const isAssistantChat=route==='im-chat'&&!!assistantEntry;
  const isAssistantSkills=route==='im-assistant-skills';
  const isAssistantProfile=route==='im-assistant-profile';
  const isAssistantAvatar=route==='im-assistant-avatar';
  const isAssistantGroupCreate=route==='im-assistant-group-create';
  const isAssistantCreate=route==='im-assistant-create'||isAssistantGroupCreate;
  const isAssistantMemory=route==='im-assistant-memory';
  const isAssistantSettings=assistantRoutes.includes(route);
  const isAiChat=route==='chat'||isAssistantChat;
  const personalReturn=routeQuery.get('return');
  const [returnRoute,returnSearch]=personalReturn?.split('?')||[];
  const returnQuery=new URLSearchParams(returnSearch);
  const chatReturn=(returnRoute==='im-assistant-profile'?returnQuery.get('return'):personalReturn)||'';
  const [chatReturnRoute,chatReturnSearch]=chatReturn.split('?');
  const assistantChatBack=chatReturnRoute==='im-chat'&&new URLSearchParams(chatReturnSearch).get('assistant')===assistantId
    ?chatReturn:'im-chat?'+new URLSearchParams({assistant:assistantId});
  const skillReturn=returnRoute==='im-assistant-profile'&&personalReturn?personalReturn:assistantChatBack;
  const avatarReturn=returnRoute==='im-assistant-profile'&&personalReturn?personalReturn:
    'im-assistant-profile'+(assistantEntry?'?'+new URLSearchParams({assistant:assistantId}):'');
  const padHome=pad&&padHomeRoutes.includes(route);
  const padLegacy=pad&&padLegacyRoutes.includes(route);
  const [zoom,setZoom]=useState(1),[historySearch,setHistorySearch]=useState(''),[selectedAgent,setSelectedAgent]=useState('');
  const [messages,setMessages]=useState<Message[]>(()=>normalizeDemoMessages(readLocal<Message[]>('ai-messages',[])));
  const [,setAssistantRevision]=useState(0);
  const refreshAssistant=()=>setAssistantRevision(revision=>revision+1);
  const assistantMessages=readAssistantMessages(assistantId,assistantEntry);
  const assistantProfile=readAssistantProfile(assistantId,assistantProfileDefaults(assistantEntry));
  const assistantHistory=readLocal<string[]>(scope+'ai-history',[]);
  const previousAssistantQuestions=Array.from(new Set([
    ...assistantHistory,
    ...assistantMessages.slice().reverse().filter(message=>message.role==='user').map(message=>message.text).filter(Boolean),
  ]));
  const [personalHistoryOpen,setPersonalHistoryOpen]=useState(false);
  const [assistantModes,setAssistantModes]=useState<Record<string,string>>({});
  const [selectedAssistants,setSelectedAssistants]=useState<Record<string,string>>({});
  const assistantComposerMode=assistantModes[assistantId]??readLocal<string>(scope+'composer-mode-v2','');
  const setAssistantComposerMode=useCallback((mode:string)=>{
    setAssistantModes(current=>current[assistantId]===mode?current:{...current,[assistantId]:mode});
  },[assistantId]);
  const selectedAssistant=selectedAssistants[assistantId]||'';
  const selectAssistant=(agent:string)=>setSelectedAssistants(current=>({...current,[assistantId]:agent}));
  const [assistantComposerVersion,setAssistantComposerVersion]=useState(0);
  const [skillTreeOpen,setSkillTreeOpen]=useState(false);
  const [composerMode,setComposerMode]=useState(()=>readLocal('composer-mode-v2',''));
  const [chatActive,setChatActive]=useState(()=>readLocal<Message[]>('ai-messages',[]).length>0),[composerRequest,setComposerRequest]=useState<ComposerRequest>({id:0,mode:''});
  const [savedHistory,setSavedHistory]=useState<string[]>(()=>readLocal<string[]>('history',[]));
  const [role,setRole]=useState(()=>readLocal('portal-role','portal-overview'));
  const [company,setCompany]=useState('全部企业'),[year,setYear]=useState('2026年');
  const [modalSearch,setModalSearch]=useState(''),[todoVersion,setTodoVersion]=useState(0);
  const [newsSubscription,setNewsSubscription]=useState(readSubscription);
  const [newsFeedback,setNewsFeedback]=useState(readNewsFeedback);
  const [hotspotTopic,setHotspotTopic]=useState('competitor');
  const [serviceAlertHeight,setServiceAlertHeight]=useState(310);
  const [groupNewsHeight,setGroupNewsHeight]=useState(594);
  const [investmentHeight,setInvestmentHeight]=useState(422);
  const [researchHeight,setResearchHeight]=useState(230);
  const [revenueBenchmarkExpanded,setRevenueBenchmarkExpanded]=useState(false);
  const [profitBenchmarkExpanded,setProfitBenchmarkExpanded]=useState(false);
  const revenueBenchmarkHeight=benchmarkCardHeight(enterpriseBenchmarks.revenue.rows.length,revenueBenchmarkExpanded);
  const profitBenchmarkHeight=benchmarkCardHeight(enterpriseBenchmarks.profit.rows.length,profitBenchmarkExpanded);
  const benchmarkSectionsOffset=revenueBenchmarkHeight+profitBenchmarkHeight+20;
  const [investmentFilters,setInvestmentFilters]=useState(defaultInvestmentFilters);
  const [navTransition,setNavTransition]=useState<'chat'|null>(null);
  const serviceAlertOffset=route==='portal-manager'?serviceAlertHeight-310:0;
  const groupNewsOffset=['portal-staff','portal-manager'].includes(route)?groupNewsHeight-594:0;
  const [hotspotSettings,setHotspotSettings]=useState(readHotspotSettings);
  const scroll=useRef<HTMLDivElement>(null),device=useRef<HTMLDivElement>(null),navTransitionTimer=useRef<number|undefined>(undefined);
  const navigate=useCallback((r:string)=>{
    setModal(null);
    setPersonalHistoryOpen(false);
    if(r==='skill-tree'){setSkillTreeOpen(true);return}
    setSkillTreeOpen(false);
    if(r==='chat'&&currentRoute()!=='chat'){
      window.clearTimeout(navTransitionTimer.current);
      setNavTransition('chat');
      setChatActive(false);
      navTransitionTimer.current=window.setTimeout(()=>{
        location.hash='/chat';
        navTransitionTimer.current=window.setTimeout(()=>setNavTransition(null),180);
      },180);
      return;
    }
    if(r==='chat')setChatActive(false);
    location.hash='/'+r;
  },[]);
  useEffect(()=>()=>window.clearTimeout(navTransitionTimer.current),[]);
  const closeModal=useCallback(()=>setModal(null),[]);
  useEffect(()=>{const handler=()=>{const next=currentRoute();setRoute(next);if(next!=='mobile-spec')setPreview({route:next,locationKey:location.hash});setHistorySearch('');setPersonalHistoryOpen(false);setModal(null);setSkillTreeOpen(false);setComposerRequest({id:0,mode:''});scroll.current?.scrollTo(0,0)};
    const locationHandler=()=>{setLocationKey(location.hash);handler()};
    window.addEventListener('hashchange',locationHandler);return()=>window.removeEventListener('hashchange',locationHandler)},[]);
  useEffect(()=>{const media=matchMedia('(min-width:1200px)');const update=()=>setWideWorkspace(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[]);
  useEffect(()=>{if(sideSpec&&requestedRoute==='mobile-spec')document.querySelector<HTMLElement>('.desktop-spec-scroll')?.focus({preventScroll:true})},[sideSpec,requestedRoute]);
  useLayoutEffect(()=>{const observer=new ResizeObserver(entries=>{
    const style=getComputedStyle(entries[0].target);
    const baseline=parseFloat(style.getPropertyValue('--app-design-width'))||375;
    const width=entries[0].contentRect.width;
    const navWidth=padLandscape?parseFloat(style.getPropertyValue('--pad-nav-width'))||0:0;
    setZoom(pad?(padLegacy?Math.min(width-navWidth,465)/baseline:1):width/baseline);
    setDeviceHeight(entries[0].contentRect.height);
  });
    if(device.current)observer.observe(device.current);return()=>observer.disconnect()},[pad,padLandscape,padLegacy]);
  useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(''),2500);return()=>clearTimeout(id)},[toast]);
  useEffect(()=>{document.title=(isAssistantChat?assistantProfile.profile.name:route==='apps'&&new URLSearchParams(locationKey.split('?')[1]).get('module')==='portal'?'添加系统':manifest.find(p=>p.route===route)?.name||(isMessagingTab(route)?messagingTabs[route]:undefined)||imTitles[route]||featureTitles[route]||scheduleTitles[route]||({'profile':'我的','canvases':'全部画布','mobile-spec':'手机规范','apps':'添加应用','portal-news':'AI 智能资讯','group-news-detail':'资讯详情','im-assistant-skills':assistantProfile.profile.name+'的技能','im-assistant-profile':'助理资料','im-assistant-avatar':'选择头像','im-assistant-create':'新建助理','im-assistant-group-create':'新建协作群','im-assistant-memory':assistantProfile.profile.name+'的记忆'}[route])||'我的')+' · 广智新 App'},[route,locationKey,isAssistantChat,assistantProfile.profile.name]);
  useEffect(()=>{setModalSearch('')},[modal?.type,modal?.value]);
  useEffect(()=>{
    if(!isAssistantChat)return;
    const read=readLocal<string[]>('im-assistant-read',[]);
    if(!read.includes(assistantId))saveLocal('im-assistant-read',[...read,assistantId]);
  },[isAssistantChat,assistantId]);
  useEffect(()=>{
    if(!personalHistoryOpen)return;
    const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')setPersonalHistoryOpen(false)};
    window.addEventListener('keydown',closeOnEscape);
    return()=>window.removeEventListener('keydown',closeOnEscape);
  },[personalHistoryOpen]);
  const notify=(s:string)=>setToast(s);
  function recordNewsFeedback(id:string,value:NewsFeedback){
    const next={...newsFeedback};
    if(next[id]===value)delete next[id];else next[id]=value;
    setNewsFeedback(next);
    const saved=saveLocal('news-feedback',next);
    notify(saved?(next[id]?(value==='interested'?'已标记为感兴趣':'已记录：减少此类'):'已取消偏好'):'已在本次会话记录，未能保存到本机');
  }
  function send(text:string,attachments?:ComposerAttachment[]){
    const conversation=isAssistantChat?assistantMessages:messages;
    const message:Message={role:'user',text,...(attachments?.length?{attachments:attachments.map(({text:_text,...item})=>item)}:{})};
    const reply=createDemoReply(text,conversation,attachments,isAssistantChat?assistantProfile.profile:undefined);
    if(isAssistantChat){
      const time=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
      if([...conversation].reverse().find(item=>item.time)?.time!==time)message.time=time;
      message.read=true;
    }
    const next:Message[]=[...conversation,message,reply];
    if(!saveLocal(isAssistantChat?scope+'ai-messages':'ai-messages',next)){notify('消息保存失败，请保留内容后重试');return false}
    if(isAssistantChat){
      const history=[...new Set([text,...previousAssistantQuestions])].filter(Boolean);
      saveLocal(scope+'ai-history',history);
      refreshAssistant();
      setPersonalHistoryOpen(false);
    }else{
      setMessages(next);
      const hs=[text,...savedHistory.filter(v=>v!==text)];setSavedHistory(hs);saveLocal('history',hs);
      if(route!=='chat')navigate('chat');
      setChatActive(true);
    }
    setTimeout(()=>scroll.current?.scrollTo({top:scroll.current.scrollHeight,behavior:'smooth'}),50);
    return true;
  }
  function draftComposer(text:string){
    if(isAssistantChat)saveLocal(scope+'composer-draft',{...readAssistantDraft(scope),text});
    else saveLocal('composer-text',text);
    setSkillTreeOpen(false);
    if(!isAiChat)navigate('chat');
    setComposerRequest(value=>({id:value.id+1,mode:'',text}));
  }
  function forwardChatMessage(payload:SharePayload){
    if(!startShare(payload,locationKey.replace(/^#\//,''),navigate))notify('无法创建分享，请重试');
  }
  function saveAssistantProfile(profile:AssistantProfile,label:string){
    const {avatar:_avatar,...snapshot}=profile;
    const current=assistantProfile;
    if(JSON.stringify(current.profile)===JSON.stringify(profile))return true;
    const version={id:crypto.randomUUID(),time:new Date().toISOString(),label,profile:snapshot};
    const next:AssistantProfileState={profile,versions:[version,...current.versions]};
    if(!saveLocal(scope+'profile',next))return false;
    refreshAssistant();
    return true;
  }
  function clearAssistantRecords(){
    if(!saveLocal(scope+'ai-history',[]))return false;
    if(!saveLocal(scope+'ai-messages',[])){
      saveLocal(scope+'ai-history',assistantHistory);
      return false;
    }
    refreshAssistant();
    return true;
  }
  function openAssistantPage(next:string){
    const [page,params]=next.split('?');
    const query=new URLSearchParams(params);
    query.set('return',locationKey.replace(/^#\//,''));
    if(assistantEntry)query.set('assistant',assistantId);
    navigate(page+'?'+query);
  }
  function startNewChat(){
    if(isAssistantChat){
      if(!saveLocal(scope+'ai-history',previousAssistantQuestions)||!saveLocal(scope+'ai-messages',[])){
        notify('新建对话失败，请重试');return;
      }
      refreshAssistant();setPersonalHistoryOpen(false);selectAssistant('');setAssistantComposerMode('');
      saveLocal(scope+'composer-draft',{text:'',skillTitle:''});
      saveLocal(scope+'composer-mode-v2','');
      saveLocal(scope+'composer-attachment-draft',[]);
      setComposerRequest({id:0,mode:''});setAssistantComposerVersion(version=>version+1);
      scroll.current?.scrollTo(0,0);
      return;
    }
    if(!saveLocal('ai-messages',[])){notify('新建对话失败，请重试');return}
    setMessages([]);setChatActive(false);setSelectedAgent('');navigate('chat');scroll.current?.scrollTo(0,0);
  }
  const onAction=(a:Action)=>{
    if(a.type==='new-chat'){startNewChat();return}
    if(isAssistantChat&&a.type==='navigate'&&a.value==='history'){setHistorySearch('');setPersonalHistoryOpen(true);return}
    if(isAssistantChat&&a.type==='navigate'&&assistantRoutes.includes(a.value.split('?')[0])){
      openAssistantPage(a.value);
      return;
    }
    if(a.type==='navigate'){navigate(a.value);return}
    if(a.type==='list'&&['知识库','云盘'].includes(a.value)){navigate(a.value==='知识库'?'knowledge':'cloud-drive');return}
    if(a.type==='composer-agent'||(a.type==='agent'&&['制作PPT','财务自动差旅'].includes(a.value))){setComposerRequest(value=>({id:value.id+1,mode:a.value==='制作PPT'?'PPT生成':a.value==='财务自动差旅'?'AI+财务自动差旅':a.value}));return}
    if(a.type==='agent'&&a.value.includes('智写')){if(!isAiChat){saveLocal('composer-mode-v2','智能写作');setComposerMode('智能写作');navigate('chat')}else setComposerRequest(value=>({id:value.id+1,mode:'智能写作'}));return}
    if(a.type==='share-answer'){forwardChatMessage({kind:'text',title:a.value.split('\n')[0].slice(0,60)||'AI回答',text:a.value});return}
    if(a.type==='conversation'){
      const groups=readLocal('im2-groups',initialGroups),group=groups.find(g=>g.name===a.value||(g.id==='original'&&a.value==='刘磊、胡磊、陈丽、胡可'));
      if(group&&(group.left||group.disbanded)){notify(group.disbanded?'该群聊已解散':'你已退出该群聊');return}
      navigate('im-chat?'+new URLSearchParams({name:a.value,origin:route==='contacts'?'contacts':'im',...(group?{group:group.id}:{})}).toString());return;
    }
    if(a.type==='list'&&['我的群组','发起群聊','企业通讯录','广新集团'].includes(a.value)){
      navigate((a.value==='我的群组'?'im-groups':a.value==='发起群聊'?'im-create-group':'im-enterprise')+'?'+new URLSearchParams({origin:route==='contacts'?'contacts':'im',...(a.value==='发起群聊'?{purpose:'create'}:{})}).toString());return;
    }
    if(a.type==='call'){navigate('im-meeting?'+new URLSearchParams({name:a.value,origin:'contacts'}).toString());return}
    if(a.type==='detail'&&referenceTodos.some(item=>item.title===a.value)){setModal({type:'todo-detail',value:a.value});return}
    if(a.type==='list'&&a.value==='统一待办'){setModal({type:'todo-list',value:'统一待办'});return}
    if(a.type==='question'){draftComposer(a.value);return}
    if(a.type==='attendance'){const t=new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});saveLocal('attendance',t);notify('打卡成功 '+t);return}
    if(a.type==='ignore-reminder'){notify('已忽略此条提醒');return}
    if(a.type==='sync-calendar'){saveLocal('synced-meeting',true);notify('会议已同步到我的日程');return}
    if(a.type==='external-app-tip'){notify(a.value);return}
    if(a.type==='suggestions')return;
    setModal(a);
  };
  const isDirectory=route==='agents'||route==='skills';
  const isMessaging=isMessagingTab(route);
  const padMessaging=pad&&isMessaging;
  const isChat=isAiChat||route==='history';
  const isWorkbench=route==='workbench'||route==='workbench2';
  const isWorkbench2=route==='workbench2';
  const isPortal=route.startsWith('portal-')&&route!=='portal-news';
  const hasPortalTabs=route==='portal-overview'||route==='portal-leader';
  const portalHeaderSpace=hasPortalTabs&&!padHome?44:0;
  const isNews=route==='portal-news'||route==='group-news-detail';
  const isImSecondary=imRoutes.includes(route);
  const isSchedule=scheduleRoutes.includes(route);
  const isApps=route==='apps';
  const isFeature=featureRoutes.includes(route);
  const page=manifest.find(p=>p.route===route);
  const Scene=scenes[route==='im-assistant'?'im':route]||scenes.chat;
  const sceneHeight=route==='chat'&&chatActive&&messages.length?Math.max(812,260+messages.reduce((n,m)=>n+100+Math.ceil(m.text.length/19)*24,0)):isChat||isDirectory?812:(page?.height||812)+serviceAlertOffset+groupNewsOffset-portalHeaderSpace+(route==='portal-overview'?investmentHeight+10+researchHeight-230+350+overviewAssetMapOffset+afterFinancialOffset+reformCockpitHeight+10+benchmarkSectionsOffset:0);
  const navItems=[{label:'小新AI',route:'chat',node:''},{label:'工作台',route:'workbench',node:isWorkbench?'0:7104':'0:6603'},
    {label:'广新门户',route:role,node:isPortal?'0:6600':'0:7098'},{label:'会话',route:'im',node:isMessaging?'236:982':'0:7118'},{label:'我的',route:'profile',node:'0:7128'}];
  const historyRows=(isAssistantChat?previousAssistantQuestions:[...savedHistory,...historyItems]).filter(s=>s.toLowerCase().includes(historySearch.toLowerCase()));
  const showNav=!isChat&&!isDirectory&&route!=='mobile-spec'&&!isImSecondary&&!isAssistantSettings&&!isSchedule&&!isApps&&!isNews&&!isFeature;
  const showPadNav=padLandscape&&route!=='mobile-spec'&&route!=='canvases'&&!isAssistantCreate;
  const currentHash=locationKey.startsWith('#/')&&route!=='mobile-spec'&&route!=='canvases'?locationKey:'#/workbench';
  return <div className={'app-shell'+(pad?' workspace-pad':'')}><OverlayScrollbars/>
    <aside className="desktop-rail" aria-label="App 页面导航">
      <a href="#/chat" className="rail-brand"><img src={mascot} alt="小新"/>广智新 <span>App</span></a>
      <p>{pad?'PAD 版设计预览':'移动端设计预览'}</p>
      {manifest.map(p=><a key={p.route} href={'#/'+p.route} aria-current={route===p.route?'page':undefined}>{p.name}</a>)}
      <a href={previewLink(true,currentHash)} className="rail-pad" aria-current={pad?'page':undefined}>PAD 版</a>
      {pad&&<div className="pad-preview-options" role="group" aria-label="PAD 预览方向">
        <button type="button" aria-pressed={!padOrientation} onClick={()=>setPadOrientation(undefined)}>自动</button>
        <button type="button" aria-pressed={padOrientation==='landscape'} onClick={()=>setPadOrientation('landscape')}>横屏</button>
        <button type="button" aria-pressed={padOrientation==='portrait'} onClick={()=>setPadOrientation('portrait')}>竖屏</button>
        <a href={previewLink(false,currentHash)}>手机版</a>
      </div>}
      <a href="#/canvases" className="rail-all" aria-current={route==='canvases'?'page':undefined}>全部画布 · 12</a>
      <a href="#/mobile-spec" className="rail-spec" aria-current={requestedRoute==='mobile-spec'?'page':undefined}>手机规范</a>
      <small>{pad?'横屏 / 竖屏 · 自适应':'375px 原稿 · 自适应移动端'}</small>
    </aside>
    <div className="device" data-pad={pad?(padLandscape?'landscape':'portrait'):undefined} data-pad-nav={showPadNav||undefined} ref={device} style={{'--app-zoom':zoom} as CSSProperties}>
      <div className="device-scroll" ref={scroll}>
        <main className={'artboard route-'+route+(isAssistantChat?' route-chat':'')+(padHome?' pad-home':'')+(padMessaging?' pad-messaging':'')+(padLegacy?' pad-legacy':'')+(navTransition===route?' route-entering':'')} style={{
          zoom,
          paddingBottom:isFeature?0:undefined,
          minHeight:isWorkbench||route==='portal-leader'||padHome||padMessaging||(pad&&route==='profile')?undefined:isImSecondary||isAssistantSettings||isSchedule||isApps||isNews||isFeature?deviceHeight/zoom:sceneHeight,
          '--portal-header-space':portalHeaderSpace+'px',
          '--service-alert-offset':serviceAlertOffset+'px',
          '--group-news-offset':groupNewsOffset+'px',
          '--investment-offset':(investmentHeight+10)+'px',
          '--research-offset':(researchHeight-230)+'px',
          '--asset-map-height':overviewAssetMapHeight+'px',
          '--asset-map-offset':overviewAssetMapOffset+'px',
          '--overview-kpi-spacing':overviewKpiSpacing+'px',
          '--overview-kpi-offset':overviewKpiOffset+'px',
          '--overview-financial-height':overviewFinancialHeight+'px',
          '--overview-after-financial-offset':afterFinancialOffset+'px',
          '--reform-cockpit-height':reformCockpitHeight+'px',
          '--revenue-benchmark-height':revenueBenchmarkHeight+'px',
          '--profit-benchmark-height':profitBenchmarkHeight+'px',
          '--revenue-benchmark-row-height':benchmarkRowHeight+'px',
          '--revenue-benchmark-toggle-height':benchmarkToggleHeight+'px',
        } as CSSProperties}>
          {isAssistantCreate?<AssistantCreate key={route} kind={isAssistantGroupCreate?'group':'assistant'} height={deviceHeight/zoom}
            close={()=>{
              const search=routeQuery.get('q');
              navigate(search?'im-assistant?'+new URLSearchParams({q:search}):'im-assistant');
            }} created={()=>navigate('im-assistant')}/>
          :isAssistantMemory?<Suspense fallback={<div className="scene-loading">正在加载…</div>}>
            <AssistantMemoryPage key={assistantId} assistantId={assistantId} title={assistantProfile.profile.name+'的记忆'} back={()=>navigate(avatarReturn)}/>
          </Suspense>:isAssistantAvatar?<Suspense fallback={<div className="scene-loading">正在加载…</div>}>
            <AssistantAvatarPage key={assistantId} avatar={assistantProfile.profile.avatar} back={()=>navigate(avatarReturn)} save={avatar=>{
              if(!saveAssistantProfile({...assistantProfile.profile,avatar},'头像'))return false;
              navigate(avatarReturn);
              return true;
            }}/>
          </Suspense>:isAssistantProfile?<Suspense fallback={<div className="scene-loading">正在加载…</div>}>
            <AssistantProfilePage key={locationKey} assistantId={assistantId} initialTab={routeQuery.get('tab')} state={assistantProfile} back={()=>navigate(assistantChatBack)}
              go={next=>assistantRoutes.includes(next)?openAssistantPage(next):navigate(next)}
              save={saveAssistantProfile}
              records={previousAssistantQuestions}
              clearRecords={clearAssistantRecords}/>
          </Suspense>:isAssistantSkills?<Suspense fallback={<div className="scene-loading">正在加载…</div>}>
            <AssistantSkillsPage key={assistantId} assistantId={assistantId} assistantName={assistantProfile.profile.name} height={deviceHeight/zoom} back={()=>navigate(skillReturn)} useSkill={skill=>{
              if(!saveLocal(scope+'composer-draft',{text:skill.prompt,skillTitle:skill.name})){notify('技能打开失败，请重试');return}
              navigate(assistantChatBack);
            }}/>
          </Suspense>:isAiChat?<ChatPage key={isAssistantChat?assistantId:route} pad={pad}
            title={isAssistantChat?assistantProfile.profile.name:undefined}
            personalProfile={isAssistantChat?assistantProfile.profile:undefined}
            backToList={isAssistantChat?()=>navigate(personalReturn?.split('?')[0]==='im-assistant'?personalReturn:'im-assistant'):undefined}
            hideWelcome={isAssistantChat?!!assistantComposerMode||!!selectedAssistant:!!composerMode||!!selectedAgent}
            active={isAssistantChat?assistantMessages.length>0:chatActive}
            messages={isAssistantChat?assistantMessages:messages}
            selectedAgent={isAssistantChat?selectedAssistant:selectedAgent}
            onForward={forwardChatMessage}
            height={deviceHeight/zoom} onAction={onAction}
            onHome={()=>{setChatActive(false);scroll.current?.scrollTo(0,0)}}
            onClearAgent={()=>isAssistantChat?selectAssistant(''):setSelectedAgent('')}
          />:route==='group-news-detail'?<Suspense fallback={<div className="scene-loading">正在加载…</div>}><GroupNewsDetail locationKey={locationKey} height={deviceHeight/zoom} navigate={navigate}/></Suspense>:route==='portal-news'?<PortalNewsPage locationKey={locationKey} height={deviceHeight/zoom} navigate={navigate} onAction={onAction} subscription={newsSubscription}/>:isApps?<Suspense fallback={<div className="scene-loading">正在加载…</div>}><ApplicationsPage locationKey={locationKey} height={deviceHeight/zoom} navigate={navigate} onAction={onAction} notify={notify}/></Suspense>:isSchedule?<Suspense fallback={<div className="scene-loading">正在加载…</div>}><SchedulePages route={route} locationKey={locationKey} height={deviceHeight/zoom} navigate={navigate} notify={notify}/></Suspense>:isFeature?<Suspense fallback={<div className="scene-loading">正在加载…</div>}><FeaturePages key={locationKey} route={route} locationKey={locationKey} height={deviceHeight/zoom} navigate={navigate} notify={notify} ask={draftComposer}/></Suspense>:isImSecondary?<Suspense fallback={<div className="scene-loading">正在加载…</div>}><ImPages route={route} locationKey={locationKey} height={deviceHeight/zoom} navigate={navigate} notify={notify}/></Suspense>:route==='mobile-spec'?<MobileSpec/>:route==='profile'?<ProfilePage onAction={onAction} navigate={navigate}/>:route==='canvases'?<div className="canvas-index"><h1>App 全部画布</h1><p>共 12 张，点击进入对应页面</p>
            <div className="canvas-utilities"><a href="#/mobile-spec"><span>手机规范</span><small>375px · 颜色与字体层级</small><span aria-hidden="true">↗</span></a></div>
            {manifest.map((p,i)=><a href={'#/'+p.route} key={p.nodeId}><span>{String(i+1).padStart(2,'0')}</span><div><strong>{p.name}</strong><small>375 × {p.height}</small></div><i>›</i></a>)}
          </div>:<>
            {(padHome||padMessaging)&&<div className="pad-status" aria-hidden="true">19:41 <span>
              <img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/>
            </span></div>}
            {isWorkbench&&<WorkbenchHeader onRoleSelect={()=>setModal({type:'roles',value:'切换岗位'})} onSearch={()=>setModal({type:'search',value:'全局搜索'})}/>}
            {!isWorkbench&&(padHome||hasPortalTabs)&&(
              <AppNavBar
                className={hasPortalTabs?'app-scene-navbar app-portal-navbar':'app-scene-navbar'}
                label="门户顶部导航"
                title={hasPortalTabs ? <LeaderScenePortalToggle onAction={onAction} active={route}/> : '广新门户'}
                left={<button aria-label="切换门户角色" onClick={()=>setModal({type:'roles',value:'切换门户'})}><Asset node={route==='portal-overview'?'0:6645':'0:9244'} className="app-navbar-avatar"/></button>}
                right={<button aria-label="全局搜索" onClick={()=>setModal({type:'search',value:'全局搜索'})}><NavSearchIcon/></button>}
              />
            )}
            {!padMessaging&&<div className="scene-layer" style={{height:sceneHeight}}><Suspense fallback={<div className="scene-loading"><img src={mascot} alt="正在加载"/></div>}>
              <Scene onAction={onAction} pad={padHome} filters={{company,year,factor:(year==='2026年'?1:year==='2025年'?.91:.84)*(company==='全部企业'||company==='集团合并'?1:.72)}}/></Suspense></div>}
            {isDirectory&&<Directory key={route} kind={route as 'agents'|'skills'} onAction={onAction}/>}
            {isMessaging&&<MessagingList kind={route} locationKey={locationKey} onAction={onAction}/>}
            {isWorkbench&&<>
              <ShortcutCard key="workbench-systems" kind="portal" origin={route} onAction={onAction} stacked/>
              <ShortcutCard key="workbench-shortcuts" kind="workbench" origin={route} onAction={onAction} horizontal={isWorkbench2}/>
            </>}
            {['portal-staff','portal-manager'].includes(route)&&<ShortcutCard key={route} kind="portal" origin={route} onAction={onAction}/>}
            {(route==='portal-leader'||(padHome&&isPortal&&route!=='portal-overview'))&&<PortalBanner onAction={onAction}/>}
            {['portal-staff','portal-manager','portal-leader'].includes(route)&&<>
              <PortalNews key={'news-'+route} route={route} onAction={onAction} subscription={newsSubscription}/>
              {route==='portal-leader'&&<LeaderNotices onAction={onAction}/>}
              <GroupNews key={'group-'+route} route={route} onAction={onAction} onHeightChange={setGroupNewsHeight}/>
              <HotspotTracking key={'hotspot-'+route} topicId={hotspotTopic} onTopicChange={setHotspotTopic} settings={hotspotSettings} onAction={onAction} notify={notify}/>
            </>}
            {route==='portal-manager'&&<ServiceAlerts onHeightChange={setServiceAlertHeight} onAction={onAction}/>}
            {route==='portal-leader'&&<ServiceAlerts onAction={onAction}/>}
            {isWorkbench&&<><Todo key={'todo-'+todoVersion} onAction={onAction}/>{padHome&&<BriefWorkload/>}<RecentForms onAction={onAction} variant={isWorkbench2?'workbench2':'default'}/><Calendar key={'calendar-'+todoVersion} onAction={onAction}/><DailyBrief onAction={onAction} isWorkbench showWorkload={!padHome}/></>}
            {isDirectory&&<button className="header-hit back-hit" aria-label="返回 AI 对话" onClick={()=>navigate('chat')}/>}
            {!padHome&&isPortal&&!hasPortalTabs&&<>
              <button className="header-hit avatar-hit" aria-label="切换门户角色" onClick={()=>setModal({type:'roles',value:'切换门户'})}/>
              <button className="header-hit search-hit" aria-label="全局搜索" onClick={()=>setModal({type:'search',value:'全局搜索'})}/>
            </>}
            {route==='portal-overview'&&<div className="portal-content-shift overview-extra-panels">
              <ResearchUpdates onHeightChange={setResearchHeight} onAction={onAction}/>
              <ProjectInvestments onHeightChange={setInvestmentHeight} filters={investmentFilters} onFilterChange={setInvestmentFilters}/>
              <ReformCockpit/>
              <EnterpriseBenchmark metric="revenue" expanded={revenueBenchmarkExpanded} onToggle={()=>setRevenueBenchmarkExpanded(value=>!value)}/>
              <EnterpriseBenchmark metric="profit" expanded={profitBenchmarkExpanded} onToggle={()=>setProfitBenchmarkExpanded(value=>!value)}/>
            </div>}
          </>}
        </main>
      </div>
      {isAiChat&&<div className="fixed-composer" style={{zoom}}><Composer key={isAssistantChat?scope+assistantComposerVersion:'chat'} personal={isAssistantChat} draftScope={isAssistantChat?scope:''} onSend={send} onAction={onAction} request={composerRequest} onModeChange={isAssistantChat?setAssistantComposerMode:setComposerMode} captureState={captureState}/></div>}
      {(isDirectory||isAssistantSettings)&&<div className="fixed-home" style={{zoom}}><div className="home-indicator"/></div>}
      {(showNav||showPadNav)&&<nav className={'bottom-nav'+(showPadNav?' pad-side-nav':'')} aria-label={showPadNav?'PAD 应用导航':'底部导航'} style={{zoom:pad?1:zoom}}>
        {navItems.map((item,i)=>{const active=(i===1&&isWorkbench)||route===item.route||(i===2&&isPortal)||(i===3&&isMessaging);
          const icon=active&&i!==0&&i!==4?navMasks[i].replace('.svg','-active.svg'):navMasks[i];
          return <button key={item.label} aria-current={active?'page':undefined} aria-busy={i===0&&navTransition==='chat'} onClick={()=>navigate(item.route)} className={i===0?'mascot-nav':''}>
            {i===0?<img src="/assets/ui/xiaoxin-nav.png" alt=""/>:i===3&&active?<img src={'/assets/ui/'+icon} alt=""/>:<span className="nav-icon" aria-hidden style={{maskImage:'url("/assets/ui/'+icon+'")'}}/>}<span>{item.label}</span>
          </button>})}
        <div className="home-indicator"/>
      </nav>}
      {navTransition==='chat'&&<div className="nav-transition" role="status" aria-live="polite">
        <div className="nav-transition-card"><img src="/assets/ui/xiaoxin-nav.png" alt=""/><span>正在打开小新 AI</span><i aria-hidden="true"/></div>
      </div>}
      {(route==='history'||(isAssistantChat&&personalHistoryOpen))&&<div className={'history-runtime'+(isAssistantChat?' assistant-history-runtime':'')} style={{zoom}}>
        <button className="history-dismiss" aria-label="关闭历史记录" onClick={()=>isAssistantChat?setPersonalHistoryOpen(false):navigate('chat')}/>
        <div className="history-drawer">
          <div className="history-search-row"><Search value={historySearch} onChange={setHistorySearch}/><button className="new-chat-button" aria-label="新建对话"
            onClick={startNewChat}>+</button></div>
          <div className="history-rows"><p>近7天</p>{historyRows.map((v,i)=><button key={v+i} onClick={()=>send(v)}>{v}</button>)}
            {!historyRows.length&&<p className="empty-state">未找到历史记录</p>}</div>
          {route==='history'&&<div className="history-tools">{['智能体·技能','知识库','数字员工管理','云盘'].map((v,i)=><button key={v}
            onClick={()=>i===0?navigate('agents'):onAction({type:'list',value:v})}><Asset node={['0:5002','0:5045','0:5017','0:5038'][i]}/>{v}<i>›</i></button>)}</div>}
        </div>
      </div>}
      {skillTreeOpen&&device.current&&<Suspense fallback={null}><SkillTreePicker device={device.current} close={()=>setSkillTreeOpen(false)} share={()=>navigate('scheduled-shares')} ask={draftComposer}/></Suspense>}
      {toast&&<ToastMessage className="toast" text={toast} announce/>}
      {modal&&<Modal action={modal} close={closeModal}>
        {modal.type==='roles'?<div className="role-options">{roles.map(r=><button key={r.route} aria-pressed={role===r.route}
          onClick={()=>{setRole(r.route);saveLocal('portal-role',r.route);navigate(r.route)}}><strong>{r.name}</strong><small>{r.description}</small><i>{role===r.route?'✓':'›'}</i></button>)}</div>
        :modal.type==='agent'?<div className="agent-detail"><img src={mascot} alt="小新助手"/><h3>{modal.value}</h3><p>广新集团专属智能助手，协助整理信息、处理文档与提升工作效率。</p>
          <button className="primary-button" onClick={()=>{if(isAssistantChat){selectAssistant(modal.value);closeModal()}else{setSelectedAgent(modal.value);navigate('chat')}}}>使用{modal.value}</button></div>
        :modal.type==='app-service'?<p className="empty-state">暂无相关记录</p>
        :modal.type==='ai-tools'?<div className="simple-list">{[['skill-tree','技能树'],['writing','智能写作'],['scheduled-shares','定时分享'],['knowledge','知识库'],['cloud-drive','云盘']].map(([r,label])=><button key={r} onClick={()=>navigate(r)}>{label}<span aria-hidden="true">›</span></button>)}</div>:modal.type==='daily-greeting'?<AnniversaryGreeting onSent={()=>{navigate('im-chat?'+new URLSearchParams({name:'陈晓晓',origin:'im'}));notify('祝福已发送')}}/>
        :modal.type==='daily-sources'?<DailyBriefSources/>
        :modal.type==='daily-history'?<DailyBriefHistory onAction={onAction}/>
        :modal.type==='service-alerts'?<ServiceAlertsDetail selectedId={modal.value}/>
        :modal.type==='portal-news-detail'?<PortalNewsDetail id={modal.value} feedback={newsFeedback[modal.value]} onFeedback={value=>recordNewsFeedback(modal.value,value)}/>
        :modal.type==='group-news-detail'?<div className="group-detail-scroll"><Suspense fallback={<div className="scene-loading">正在加载…</div>}><GroupNewsArticle titleId="modal-title"/></Suspense></div>
        :modal.type==='news-subscription'?<NewsSubscription initial={newsSubscription} onClose={closeModal} onSave={settings=>{setNewsSubscription(settings);const query=new URLSearchParams(locationKey.split('?')[1]||'');navigate('portal-news?'+new URLSearchParams({origin:query.get('origin')||'portal-leader',category:'我关注的'}));notify('订阅已保存')}}/>
        :modal.type.startsWith('hotspot-')?<HotspotDetail key={modal.type+'-'+modal.value} action={modal} onAction={onAction} settings={hotspotSettings} onClose={closeModal} onSave={(next,close=true)=>{if(!saveLocal('hotspot-settings',next))return false;setHotspotSettings(next);if(close)closeModal();notify('关注设置已保存');return true}}/>
        :modal.type==='recent-forms'?<RecentFormsList onAction={onAction} variant={isWorkbench2?'workbench2':'default'}/>
        :modal.type==='recent-form'?<RecentFormEditor key={modal.value} title={modal.value} onDone={s=>{notify(s);closeModal()}}/>
        :modal.type==='form'?<DemoForm title={modal.value} onDone={s=>{notify(s);closeModal()}}/>
        :modal.type==='conversation'?<Conversation key={modal.value} name={modal.value}/>
        :modal.type==='filter'?<PortalFilterForm company={company} year={year} onApply={(nextCompany,nextYear)=>{setCompany(nextCompany);setYear(nextYear);closeModal();notify('已切换为'+nextCompany+' · '+nextYear)}}/>
        :modal.type==='todo-list'?<TodoDetailList onAction={onAction}/>
        :modal.type==='meeting-detail'?<MeetingDetail key={modal.value} id={modal.value} onClose={closeModal} onEdit={event=>navigate('schedule-new?'+new URLSearchParams({id:event.id,date:event.start.slice(0,10),view:'day'}))} onDeleted={()=>{setTodoVersion(todoVersion+1);closeModal();notify('日程已删除')}}/>
        :['approve','todo-detail'].includes(modal.type)?<TodoDetail key={modal.value} title={modal.value} processable={modal.type==='approve'} onClose={closeModal}/>
        :modal.type==='travel-documents'?<TravelDocuments/>
        :modal.type==='answer-feedback'?<AnswerFeedback kind={modal.value==='positive'?'positive':'negative'} onCancel={closeModal} onSaved={()=>{closeModal();notify('感谢你的反馈')}}/>
        :modal.type==='applications'?<div className="simple-list">{readLocal<{title:string;name:string;start:string;reason:string}[]>('applications',[]).length?
          readLocal<{title:string;name:string;start:string;reason:string}[]>('applications',[]).map((a,i)=><article key={i}><h3>{a.title} · {a.name}</h3><small>{a.start}</small><p>{a.reason}</p></article>):<p className="empty-state">暂无申请记录</p>}</div>
        :modal.type==='attendance-record'?<p className="empty-state">{readLocal('attendance','')?'今日打卡时间：'+readLocal('attendance',''):'今日暂无打卡记录'}</p>
        :modal.type==='favorites'?<div className="simple-list">{readLocal<string[]>('favorites',[]).length?readLocal<string[]>('favorites',[]).map(v=><button key={v} onClick={()=>setModal({type:'detail',value:v})}>{v} ›</button>):<p className="empty-state">暂无收藏，打开文章后可加入收藏。</p>}</div>
        :modal.type==='profile-panel'?<ProfilePanel title={modal.value} notify={notify} close={closeModal}/>
        :modal.type==='about'?<div className="agent-detail"><img src={mascot} alt=""/><h3>广智新 App</h3><p>小新 AI · 工作台 · 广新门户 · IM</p><p>App 设计还原独立演示项目<br/>版本 1.0.0</p></div>
        :modal.type==='voice'?<div className="agent-detail"><Asset node="0:5159"/><h3>语音输入</h3><p>当前演示环境请使用键盘输入，也可通过手机输入法的语音按钮转文字。</p><button className="primary-button" onClick={closeModal}>开始输入</button></div>
        :modal.type==='call'?<div className="agent-detail"><img src={mascot} alt=""/><h3>{modal.value}</h3><p>电话功能需要连接企业通讯录服务。</p><button className="primary-button" onClick={closeModal}>返回通讯录</button></div>
        :modal.type==='search'?<GlobalSearch onSelect={action=>{closeModal();onAction(action)}} notify={notify}/>
        :['list','feed'].includes(modal.type)?<><Search value={modalSearch} onChange={setModalSearch}/>
          <div className="simple-list">{(modal.value.includes('通讯录')||modal.value.includes('集团')||modal.value.includes('群聊')?contacts.map(c=>c.name):questions)
            .filter(v=>v.includes(modalSearch)).map((v,i)=><button key={v+i} onClick={()=>setModal({type:contacts.some(c=>c.name===v)?'conversation':'detail',value:v})}><span>{v}</span><i>›</i></button>)}
          {modalSearch&&!questions.concat(contacts.map(c=>c.name)).some(v=>v.includes(modalSearch))&&<p className="empty-state">没有找到相关内容</p>}</div></>
        :<article className="detail-article"><span className="detail-tag">广新集团</span><h3>{modal.value}</h3><p className="detail-meta">集团综合管理部　2026-09-12</p>
          <p>各位同事：</p><p>为进一步推动集团高质量发展，现将相关工作事项通知如下。请各单位结合实际情况，认真组织落实，做好工作安排与沟通协同。</p>
          <p>一、明确工作目标，统筹安排重点任务。</p><p>二、加强协同联动，及时反馈工作进展。</p><p>三、做好资料整理，按要求完成相关工作。</p>
          <p className="demo-note">此正文为交互演示内容，正式内容需接入业务接口。</p>
          <button className="primary-button" onClick={()=>{const f=readLocal<string[]>('favorites',[]);if(!f.includes(modal.value))saveLocal('favorites',[...f,modal.value]);notify('已加入我的收藏')}}>收藏文章</button>
        </article>}
      </Modal>}
    </div>
    {sideSpec&&<aside className="desktop-spec-panel" aria-label="手机规范"><div className="desktop-spec-scroll" tabIndex={-1}><MobileSpec/></div></aside>}
    {!pad&&<div className="desktop-caption">广智新 App <span>独立移动端项目</span><button onClick={()=>navigate('canvases')}>查看全部 12 张画布 ↗</button></div>}
  </div>;
}
