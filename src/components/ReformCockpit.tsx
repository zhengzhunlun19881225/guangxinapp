import './OverviewTables.css';
import './ReformCockpit.css';

const indicators = [
  {label: '企业户数(合并)', value: 423},
  {label: '纳入国改采集范围', value: 123},
  {label: '混改企业户数', value: 23},
  {label: '已实施中长期激励', value: 45},
  {label: '参股企业清理对象', value: 1},
  {label: '亏损企业', value: 2},
];

export default function ReformCockpit() {
  return (
    <section className="reform-cockpit overview-table-card" aria-labelledby="reform-cockpit-title">
      <header>
        <h2 id="reform-cockpit-title">
          <img src="/assets/workbench/section-accent.png" alt=""/>
          全面深化改革驾驶舱
        </h2>
      </header>
      <dl className="reform-indicators">
        {indicators.map(({label, value}) => (
          <div className="reform-indicator" key={label}>
            <dt>{label}</dt>
            <dd>{value}<span>户</span></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
