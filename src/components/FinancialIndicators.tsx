import {FlaskConical} from 'lucide-react';
import {PortalMetricIcon} from './PortalMetricIcon';
import './FinancialIndicators.css';

const rows = [
  ['广新企运','12,680.35','128,600.42','119,800.36','12.60','3,260.50','2,850.20'],
  ['广新研究院','5,820.60','58,630.80','52,100.40','36.80','8,620.30','7,560.60'],
  ['盛特投资','8,320.40','86,420.60','78,530.80','8.50','1,850.60','1,620.40'],
  ['兴发铝业','35,680.20','365,280.50','342,650.30','45.60','12,680.80','11,520.60'],
  ['星湖科技','18,650.80','193,860.20','179,520.60','28.30','8,350.40','7,260.30'],
];

export default function FinancialIndicators(){
  return <section className="financial-indicators overview-table-card" aria-labelledby="financial-indicators-title">
    <header>
      <h2 id="financial-indicators-title"><img src="/assets/workbench/section-accent.png" alt=""/>财务指标</h2>
    </header>
    <div className="financial-summary overview-metric-grid" aria-label="财务指标摘要">
      <div className="overview-metric">
        <span className="overview-metric-tile" data-kind="revenue"><PortalMetricIcon kind="revenue" className="overview-metric-icon"/></span>
        <div>
          <div className="overview-metric-label app-type-helper">营业收入 (亿元)</div>
          <strong className="app-type-page">122.44</strong>
        </div>
      </div>
      <div className="overview-metric">
        <span className="overview-metric-tile" data-kind="research"><FlaskConical strokeWidth={1.8} aria-hidden="true"/></span>
        <div>
          <div className="overview-metric-label app-type-helper">研发投入 (亿元)</div>
          <strong className="app-type-page">4.86</strong>
        </div>
      </div>
    </div>
    <div className="financial-table-scroll" role="region" aria-label="财务指标明细，左右滑动查看完整内容" tabIndex={0}>
      <table className="financial-table">
        <thead><tr>{['企业名称','营收当月','营收年累计','营收上年同期','研发投入当月','研发投入年累计','研发投入上年同期'].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{rows.map(row=><tr key={row[0]}>{row.map((value,index)=><td key={index}>{index===0?value:<><span>{value}</span> <small>万元</small></>}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </section>;
}
