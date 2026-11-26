import {useId,useState} from 'react';
import {ChevronRight} from 'lucide-react';
import {readLocal,saveLocal} from '../data';
import {HOTSPOT_CATEGORIES,type HotspotEvent} from '../data/hotspotTracking';
import type {Action,SceneProps} from './SceneAction';
import './HotspotTracking.css';
import HotspotManage from './HotspotManage';
import {hotspotEvents,hotspotTopics,readHotspotSettings,type HotspotSettings} from '../data/hotspotSubscriptions';
export type {HotspotSettings} from '../data/hotspotSubscriptions';
const category=(event:HotspotEvent)=>HOTSPOT_CATEGORIES.find(c=>c.id===event.category)!.label;
export function hotspotTitle(action:Action){const settings=readHotspotSettings(),topics=hotspotTopics(settings),events=topics.flatMap(topic=>hotspotEvents(settings,topic.id));return action.type==='hotspot-topic'?(topics.find(t=>t.id===action.value)?.label||'热点追踪')+' · 事件演化':action.type==='hotspot-event'?events.find(e=>e.id===action.value)?.title||'事件进展':action.value}
function Timeline({items,onAction}:{items:HotspotEvent[]}&SceneProps){return <ol className="hotspot-timeline">{items.map(event=><li key={event.id} data-category={event.category}><time dateTime={event.publishedAt.replace(' ','T')}>{event.publishedAt}</time><h3>{event.title}</h3><p>{event.summary}</p><footer><div className="hotspot-tags"><span data-tone={event.category}>{category(event)}</span>{event.major&&<span data-tone="major">重大进展</span>}</div><span className="hotspot-stage" title={event.stage||event.nextCheck}>{event.stage||event.nextCheck}</span><button aria-label={'查看'+event.title+'的'+event.sources.length+'个来源'} onClick={()=>onAction({type:'hotspot-event',value:event.id})}>{event.sources.length} 个来源<ChevronRight size={12}/></button></footer></li>)}</ol>}
export default function HotspotTracking({topicId,onTopicChange,settings,onAction,notify}:{topicId:string;onTopicChange:(id:string)=>void;settings:HotspotSettings;notify:(text:string)=>void}&SceneProps){
 const id=useId(),available=hotspotTopics(settings).filter(t=>!settings.followedOnly||settings.followed.includes(t.id)),topic=available.find(t=>t.id===topicId)||available[0],items=topic?hotspotEvents(settings,topic.id):[];
 const [readTopics,setReadTopics]=useState<string[]>(()=>{const value=readLocal<unknown>('hotspot-read-topics',[]);return Array.isArray(value)?value.filter((item):item is string=>typeof item==='string'):[]});
 function selectTopic(value:string){onTopicChange(value);if(readTopics.includes(value))return;const next=[...readTopics,value];setReadTopics(next);if(!saveLocal('hotspot-read-topics',next))notify('已读状态暂未保存，刷新后可能恢复。')}
 return <section className="hotspot-tracking" aria-labelledby={id+'-title'}><header><div className="hotspot-heading"><h2 id={id+'-title'}><img src="/assets/workbench/section-accent.png" alt=""/>AI 热点追踪与事件演化</h2><button aria-label="更新热点追踪" onClick={()=>notify('已更新当前主题，暂无新增进展')}><img src="/assets/ui/hotspot-refresh.svg" alt=""/></button></div><button aria-label="热点追踪管理关注" onClick={()=>onAction({type:'hotspot-manage',value:'管理关注'})}><img src="/assets/ui/hotspot-manage.svg" alt=""/></button></header>
 {topic?<><div className="hotspot-topics" role="tablist" aria-label="热点主题">
 {available.map((t,index)=><button type="button" role="tab" key={t.id} id={id+'-'+t.id}
  aria-selected={topic.id===t.id} aria-controls={id+'-events'} tabIndex={topic.id===t.id?0:-1}
  onClick={()=>selectTopic(t.id)} onKeyDown={event=>{
   const next=event.key==='ArrowRight'?(index+1)%available.length:event.key==='ArrowLeft'?(index+available.length-1)%available.length:event.key==='Home'?0:event.key==='End'?available.length-1:-1;
   if(next<0)return;
   event.preventDefault();
   selectTopic(available[next].id);
   (event.currentTarget.parentElement?.children[next] as HTMLButtonElement)?.focus();
  }}>
  <span className="app-pill-label"><span className="hotspot-topic-label">{t.label}</span>
   {['policy','competitor','expert'].includes(t.id)&&!readTopics.includes(t.id)&&<span className="hotspot-unread" aria-label="1条未读进展">1</span>}
  </span>
 </button>)}
 </div>
 <div className="hotspot-summary"><span>{items.length} 条进展</span><strong>关键变化</strong><span title={topic.change}>{topic.change}</span><button onClick={()=>onAction({type:'hotspot-topic',value:topic.id})}>查看完整<ChevronRight size={12}/></button></div><div className="hotspot-feed" key={topic.id} id={id+'-events'} role="tabpanel" aria-labelledby={id+'-'+topic.id}><Timeline items={items} onAction={onAction}/></div></>:<div className="hotspot-empty"><p>暂无关注主题</p><button className="primary-button" onClick={()=>onAction({type:'hotspot-manage',value:'管理关注'})}>选择关注主题</button></div>}
 </section>
}
export function HotspotDetail({action,onAction,settings,onSave,onClose}:{action:Action;settings:HotspotSettings;onSave:(settings:HotspotSettings,close?:boolean)=>boolean;onClose:()=>void}&SceneProps){
 const topics=hotspotTopics(settings),topic=topics.find(t=>t.id===action.value),event=topics.flatMap(topic=>hotspotEvents(settings,topic.id)).find(e=>e.id===action.value);
 if(action.type==='hotspot-manage')return <HotspotManage settings={settings} onSave={onSave} onClose={onClose}/>;
 if(topic)return <div className="hotspot-topic-detail"><p className="hotspot-intro"><strong>关键变化：</strong>{topic.change}</p><Timeline items={hotspotEvents(settings,topic.id)} onAction={onAction}/></div>;
 if(event)return <article className="hotspot-event-detail"><div className="hotspot-event-meta"><time>{event.publishedAt}</time><span className="hotspot-tags"><span data-tone={event.category}>{category(event)}</span></span></div><h3>事件进展</h3><p>{event.summary}</p><p>{event.detail}</p><h3>后续关注</h3><p>{event.nextCheck}</p><h3>来源材料（{event.sources.length}）</h3>{event.sources.map(source=><section className="hotspot-source" key={source.id}><h4>{source.title}</h4><small>{source.type}</small><p>{source.excerpt}</p></section>)}</article>;
 return <p className="empty-state">暂无相关进展</p>
}
