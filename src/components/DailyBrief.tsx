import {useId,useState} from 'react';
import {ChevronDown,FileText,History,Sparkles} from 'lucide-react';
import type {SceneProps} from './SceneAction';
import type {DailyBriefSnapshot} from '../data/dailyBrief';
import {briefIntroduction,briefTopics,briefWorkload,workloadCategories,workloadOptions,type WorkloadPeriod} from '../data/dailyBriefOverview';
import SegmentedTabs from './SegmentedTabs';
import './DailyBrief.css';

export default function DailyBrief({onAction,isWorkbench=false,showWorkload=true}:SceneProps&{isWorkbench?:boolean;showWorkload?:boolean}){
 const heading=useId();
 return <section className={'daily-brief'+(isWorkbench?' work-daily-brief':'')} aria-labelledby={heading}>
  <header>
   <div className="daily-brief-title">
    <h2 id={heading}><img src="/assets/workbench/section-accent.png" alt=""/>AI今日简报</h2>
    <button aria-label="查看来源" title="查看来源" onClick={()=>onAction({type:'daily-sources',value:'每日简报·来源依据'})}><FileText size={16}/></button>
   </div>
   <div className="daily-brief-actions">
    <button aria-label="历史简报" title="历史简报" onClick={()=>onAction({type:'daily-history',value:'历史简报'})}><History size={16}/></button>
   </div>
  </header>
  <section className="brief-overview" aria-label="今天的导读">
   <h3>今天的导读</h3>
   <p className="brief-introduction">{briefIntroduction}</p>
   <ul className="brief-topics">
    {briefTopics.map(topic=><BriefTopic key={topic.name} topic={topic}/>)}
   </ul>
  </section>
  {showWorkload&&<BriefWorkload/>}
 </section>;
}

function BriefTopic({topic}:{topic:typeof briefTopics[number]}){
 const [expanded,setExpanded]=useState(false);
 const description=useId();
 return <li className="brief-topic" data-tone={topic.tone}>
  <span className="brief-topic-badge" aria-hidden="true">{topic.badge}</span>
  <div className="brief-topic-content">
   <h4>{topic.name}</h4>
   <p id={description} className={topic.expandable&&!expanded?'is-clamped':undefined}>{topic.text}</p>
   {topic.expandable&&<button type="button" className="brief-topic-toggle" aria-expanded={expanded} aria-controls={description} aria-label={(expanded?'收起':'展开')+topic.name} onClick={()=>setExpanded(value=>!value)}>
    <ChevronDown size={13} aria-hidden="true"/>{expanded?'收起':'展开'}
   </button>}
  </div>
  <span className="brief-topic-count"><strong>{topic.count}</strong>{topic.unit}</span>
 </li>;
}

export function BriefWorkload(){
 const [period,setPeriod]=useState<WorkloadPeriod>('day');
 const id=useId();
 const series=briefWorkload[period];
 const points=series.points.map(point=>({...point,total:point.counts.reduce((sum,count)=>sum+count,0)}));
 const current=points[points.length-1];
 const previous=points[points.length-2];
 const peak=points.reduce((highest,point)=>point.total>highest.total?point:highest);
 const lowest=Math.min(...points.map(point=>point.total));
 const leadingIndex=current.counts.indexOf(Math.max(...current.counts));
 const change=Math.round((current.total-previous.total)/previous.total*100);
 const comparison=change===0?'持平':(change<0?'下降 ':'上升 ')+Math.abs(change)+'%';
 return <section className="brief-workload" aria-label="工作量">
  <div className="brief-workload-header">
   <h3>{series.title}</h3>
   <SegmentedTabs id={id} options={workloadOptions} value={period} onChange={setPeriod} label="工作量统计周期" className="brief-period-tabs" panels/>
  </div>
  <div id={id+'-panel-'+period} role="tabpanel" aria-labelledby={id+'-'+period}>
   <div className="brief-workload-summary">
    <p><strong>{current.total}</strong> 项 <span>{series.comparison} {comparison}</span></p>
    <ul className="brief-legend" aria-label="图例">
     {workloadCategories.map(category=><li key={category.tone} data-tone={category.tone}><i aria-hidden="true"/>{category.label}</li>)}
    </ul>
   </div>
   <ul className="brief-chart" aria-label={series.title+'柱状图'}>
    {points.map(point=>{
     const detail=point.label+'，共 '+point.total+' 项。'+workloadCategories.map((category,index)=>category.label+' '+point.counts[index]+' 项').join('，');
     return <li key={point.label} className={point.label===series.current?'is-current':undefined} aria-label={detail} title={detail}>
      <div className="brief-chart-track" aria-hidden="true">
       <div className="brief-chart-stack" style={{height:(point.total/peak.total*100)+'%'}}>
        {workloadCategories.map((category,index)=><i key={category.tone} data-tone={category.tone} style={{flexGrow:point.counts[index]}}/>)}
       </div>
      </div>
      <span aria-hidden="true">{point.label}</span>
     </li>;
    })}
   </ul>
   <div className="brief-analysis">
    <h4><Sparkles size={14} aria-hidden="true"/>AI 分析</h4>
    <p>事项量在 <strong>{lowest}–{peak.total} 项</strong>之间波动，{peak.label}达到峰值。{series.current}以<strong>{workloadCategories[leadingIndex].label}</strong>为主，共 {current.counts[leadingIndex]} 项。{period==='day'?'目前有 2 项在等对方确认，可优先催办。':''}</p>
   </div>
  </div>
 </section>;
}

function BriefCare({onAction}:SceneProps){
 const id=useId();
 return <article className="daily-brief-care" aria-labelledby={id}>
   <h3 id={id}><span className="daily-brief-icon"><FileText size={14}/></span>员工关怀</h3>
   <img className="daily-brief-banner" src="/assets/workbench/anniversary-care.png" alt="入职周年快乐，感恩同行，未来可期"/>
   <h4>今天是陈晓晓的入职 1 周年</h4>
   <p>根据入职时间记录，您的同事「陈晓晓」今天在公司工作满 1 年。感谢陈晓晓一直以来的付出，也欢迎您在部门内送上感谢与鼓励。</p>
   <footer><button className="compact-special-action" onClick={()=>onAction({type:'daily-greeting',value:'送入职周年祝福'})}><span><Sparkles size={14}/>AI 帮写感谢</span></button></footer>
  </article>;
}

function BriefSections({sections}:{sections:DailyBriefSnapshot['sections']}){
 return sections.map(section=><article className="daily-brief-arrangements" key={section.title}>
   <h3><span className={'daily-brief-icon '+section.color}><FileText size={14}/></span>{section.title}</h3>
   {section.items.map((item,index)=><div className="daily-brief-item" key={index}>{item.title&&<h4>{item.title}</h4>}<p>{item.text}</p></div>)}
  </article>);
}

export function DailyBriefCards({brief,onAction}:{brief:DailyBriefSnapshot}&SceneProps){
 return <><article><h3><span className="daily-brief-icon"><FileText size={14}/></span>今天的导读</h3><p>{brief.introduction}</p></article><BriefCare onAction={onAction}/><BriefSections sections={brief.sections}/></>;
}
