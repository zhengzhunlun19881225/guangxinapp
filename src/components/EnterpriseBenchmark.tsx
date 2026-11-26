import {useLayoutEffect, useRef, type CSSProperties} from 'react';
import {ChevronDown} from 'lucide-react';
import './OverviewTables.css';
import './RevenueBenchmark.css';

const revenues = [
  {id: 'guangxin', company: '广东省广新控股集团', amount: 474.59},
  {id: 'guangsheng', company: '广东省广晟控股集团', amount: 272.85},
  {id: 'energy', company: '广东省能源集团', amount: 178.8},
  {id: 'guangwu', company: '广东省广物控股集团', amount: 169.87},
  {id: 'transport', company: '广东省交通集团', amount: 161.39},
  {id: 'construction', company: '广东省建筑工程集团', amount: 159.69},
  {id: 'yuehai', company: '广东粤海控股集团', amount: 107.83},
  {id: 'environment', company: '广东省环保集团', amount: 89.37},
  {id: 'airport', company: '广东省机场管理集团', amount: 29.13},
  {id: 'yueke', company: '广东省粤科金融集团', amount: 20.41},
  {id: 'railway', company: '广东省铁路建设投资集团有限公司', amount: 18.31},
  {id: 'port', company: '广东省港航集团', amount: 9.8},
  {id: 'tourism', company: '广东省旅游控股集团', amount: 9.08},
  {id: 'hengjian', company: '广东恒健投资控股', amount: 4.32},
  {id: 'salt', company: '广东省盐业集团', amount: 3.53},
  {id: 'nanyue', company: '广东南粤集团', amount: 2.76},
  {id: 'light-industry', company: '广东省广轻控股集团', amount: 1.35},
  {id: 'exchange', company: '广东省交易控股集团', amount: 0.77},
];

const profits = [
  {id: 'guangxin', company: '广东省广新控股集团', amount: 20.64},
  {id: 'transport', company: '广东省交通集团', amount: 18.65},
  {id: 'guangsheng', company: '广东省广晟控股集团', amount: 18.47},
  {id: 'hengjian', company: '广东恒健投资控股', amount: 18.40},
  {id: 'yuehai', company: '广东粤海控股集团', amount: 17.94},
  {id: 'environment', company: '广东省环保集团', amount: 13.75},
  {id: 'energy', company: '广东省能源集团', amount: 7.42},
  {id: 'yueke', company: '广东省粤科金融集团', amount: 4.21},
  {id: 'construction', company: '广东省建筑工程集团', amount: 3.58},
  {id: 'port', company: '广东省港航集团', amount: 2.82},
  {id: 'salt', company: '广东省盐业集团', amount: 1.04},
  {id: 'tourism', company: '广东省旅游控股集团', amount: 0.39},
  {id: 'exchange', company: '广东省交易控股集团', amount: 0.31},
  {id: 'light-industry', company: '广东省广轻控股集团', amount: 0.10},
  {id: 'nanyue', company: '广东南粤集团', amount: 0.02},
  {id: 'airport', company: '广东省机场管理集团', amount: 0.02},
  {id: 'guangwu', company: '广东省广物控股集团', amount: -0.63},
];

export const enterpriseBenchmarks = {
  revenue: {title: '对标省国资企业_营业收入', rows: revenues},
  profit: {title: '对标省国资企业_利润总额', rows: profits},
};
export const benchmarkPreviewCount = 10;
const profitFormat = new Intl.NumberFormat('zh-CN', {minimumFractionDigits: 2, maximumFractionDigits: 2});

type EnterpriseBenchmarkProps = {
  metric: keyof typeof enterpriseBenchmarks;
  expanded: boolean;
  onToggle: () => void;
};

export default function EnterpriseBenchmark({metric, expanded, onToggle}: EnterpriseBenchmarkProps) {
  const toggleButton = useRef<HTMLButtonElement>(null);
  const wasExpanded = useRef(expanded);
  const {title, rows} = enterpriseBenchmarks[metric];
  const isProfit = metric === 'profit';
  const maxAmount = Math.max(...rows.map(({amount}) => Math.abs(amount)));
  const visibleRows = expanded ? rows : rows.slice(0, benchmarkPreviewCount);
  const titleId = `${metric}-benchmark-title`;
  const rowsId = `${metric}-benchmark-rows`;

  useLayoutEffect(() => {
    if (wasExpanded.current && !expanded) {
      toggleButton.current?.scrollIntoView({block: 'nearest'});
    }
    wasExpanded.current = expanded;
  }, [expanded]);

  return (
    <section className={`overview-table-card enterprise-benchmark ${metric}-benchmark`} aria-labelledby={titleId}>
      <header>
        <h2 id={titleId}>
          <img src="/assets/workbench/section-accent.png" alt=""/>
          {title}
        </h2>
        <span className="revenue-benchmark-unit">单位：亿元</span>
      </header>
      <dl id={rowsId} className="revenue-benchmark-rows">
        {visibleRows.map(({id, company, amount}) => (
          <div className="revenue-benchmark-row" key={id}>
            <dt title={company}>{company}</dt>
            <dd data-negative={amount < 0 || undefined} style={{'--benchmark-fraction': Math.abs(amount) / maxAmount} as CSSProperties}>
              <span
                className="revenue-benchmark-bar"
                aria-hidden="true"
              />
              <span className="revenue-benchmark-value">{isProfit ? profitFormat.format(amount) : amount.toLocaleString('zh-CN')}</span>
            </dd>
          </div>
        ))}
      </dl>
      {rows.length > benchmarkPreviewCount && (
        <button
          ref={toggleButton}
          type="button"
          className="revenue-benchmark-toggle"
          aria-expanded={expanded}
          aria-controls={rowsId}
          onClick={onToggle}
        >
          <ChevronDown size={13} aria-hidden="true"/>
          {expanded ? '收起' : '展开'}
        </button>
      )}
    </section>
  );
}
