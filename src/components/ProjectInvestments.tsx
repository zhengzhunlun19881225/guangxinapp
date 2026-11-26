import {useLayoutEffect,useRef,useState} from 'react';
import {OverviewOptionPicker} from './OverviewKpiFilters';
import './OverviewTables.css';
import './ProjectInvestments.css';

const reserve = '集团十大储备项目';
const underway = '集团已决策、在实施十大项目';
const completed = '已投产、已并购十大项目';
const allTypes = '全部项目类型';
const allStages = '全部投资阶段';
const projectTypes = [allTypes, reserve, underway, completed];
const investmentStages = [allStages, '投后管理', '投资决策', '投资立项', '项目实施'];

// Existing sample projects with example classifications for the two filters.
const projectInvestments=[
 {name:'智能制造装备升级项目',company:'广东某某科技股份有限公司',type:underway,stage:'项目实施',progress:75,profitRate:'16.80%'},
 {name:'高性能复合材料研发项目',company:'深圳某某创新研究院',type:underway,stage:'投资决策',progress:55,profitRate:'21.40%'},
 {name:'新型生物药物研发项目',company:'北京某某生物科技有限公司',type:completed,stage:'投后管理',progress:45,profitRate:'23.60%'},
 {name:'7nm芯片研发项目',company:'上海某某半导体有限公司',type:reserve,stage:'投资立项',progress:35,profitRate:'--'},
 {name:'新型固态电池研发项目',company:'杭州某某新能源有限公司',type:reserve,stage:'投资立项',progress:25,profitRate:'18.90%'},
];
export const defaultInvestmentFilters = {type: allTypes, stage: allStages};
type InvestmentFilters = typeof defaultInvestmentFilters;

export default function ProjectInvestments({onHeightChange, filters, onFilterChange}: {
 onHeightChange: (height: number) => void;
 filters: InvestmentFilters;
 onFilterChange: (filters: InvestmentFilters) => void;
}){
 const {type,stage}=filters;
 const ref=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{const element=ref.current;if(!element)return;const measure=()=>onHeightChange(element.offsetHeight);measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect()},[onHeightChange]);
 const rows=projectInvestments.filter(row=>(type===allTypes||row.type===type)&&(stage===allStages||row.stage===stage));
 return <section ref={ref} className="project-investments overview-table-card" aria-labelledby="project-investment-title">
  <header>
   <h2 id="project-investment-title"><img src="/assets/workbench/section-accent.png" alt=""/>项目投资</h2>
   <div className="investment-filters">
    <OverviewOptionPicker title="选择项目类型" label="项目类型" value={type}
      options={projectTypes}
      onChange={type=>onFilterChange({...filters,type})}/>
    <OverviewOptionPicker title="选择投资阶段" label="投资阶段" value={stage}
      options={investmentStages}
      onChange={stage=>onFilterChange({...filters,stage})}/>
   </div>
  </header>
  <div className="investment-table-scroll" role="region" aria-label="项目投资数据，左右滑动查看全部指标" tabIndex={0}>
   <table className="overview-data-table"><caption className="sr-only">项目投资，2026年9月，共{rows.length}个项目</caption><thead><tr>{['项目名称','所属企业','项目阶段','预计IRR','预计投资回收期','投资完成率','投资利润率'].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
    <tbody>{rows.map(row=><tr key={row.name}><th scope="row">{row.name}</th><td>{row.company}</td><td><span className={'investment-stage '+(row.stage==='投后管理'?'is-managed':'')}>{row.stage}</span></td><td>18.50%</td><td>4.2 年</td><td><span className="investment-progress"><progress aria-label={row.name+'投资完成率'} max={100} value={row.progress}/><span>{row.progress}%</span></span></td><td>{row.profitRate}</td></tr>)}</tbody>
   </table>
   {!rows.length&&<p className="investment-empty" role="status">暂无符合条件的项目 <button type="button" onClick={()=>onFilterChange(defaultInvestmentFilters)}>重置筛选</button></p>}
  </div>
  <p className="investment-swipe-hint">左右滑动查看完整数据</p>
 </section>;
}
