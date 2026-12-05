import {useId,useState} from 'react';
import {personalAssistantId} from './assistantScope';
import './assistant-tasks.css';

const referenceTasks=[
  {id:'summary-latest',title:'总结当前网页全部内容。',time:'23 小时前'},
  {id:'first-short',title:'1',time:'12月4日'},
  {id:'page',title:'网页',time:'12月4日'},
  {id:'second-short',title:'1',time:'12月4日'},
  {id:'summary-earlier',title:'总结当前网页全部内容。',time:'12月4日'},
];

export default function AssistantTasks({assistantId,avatar}:{assistantId:string;avatar:string}){
  const id=useId();
  const [expanded,setExpanded]=useState<string>();
  const tasks=assistantId===personalAssistantId?referenceTasks:[];

  return <section className="assistant-tasks" aria-label="助理任务">
    <p className="assistant-tasks-intro">它在做和做过的任务。点一项查看交代、进展和结果。</p>
    {tasks.length?<section aria-labelledby={id+'-stopped'}>
      <h2 id={id+'-stopped'}>停着的</h2>
      <ul>
        {tasks.map(task=>{
          const open=expanded===task.id;
          const detailId=id+'-'+task.id;
          return <li key={task.id}>
            <button className="assistant-task-card" type="button" aria-expanded={open} aria-controls={open?detailId:undefined}
              onClick={()=>setExpanded(open?undefined:task.id)}>
              <span className="assistant-task-heading"><img src={avatar} width="22" height="22" alt=""/><strong>{task.title}</strong></span>
              <span>已停止</span>
              <small>{task.time}</small>
            </button>
            {open&&<dl className="assistant-task-detail" id={detailId}>
              <div><dt>交代</dt><dd>{task.title}</dd></div>
              <div><dt>进展</dt><dd>已停止</dd></div>
              <div><dt>结果</dt><dd>暂无结果</dd></div>
            </dl>}
          </li>;
        })}
      </ul>
    </section>:<p className="assistant-tasks-intro">暂无助理任务</p>}
  </section>;
}
