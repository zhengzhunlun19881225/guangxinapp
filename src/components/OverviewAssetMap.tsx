import {useId, useState} from 'react';
import SegmentedTabs from './SegmentedTabs';
import {assetMapData, nationalHouseAreas, type AssetMapMode} from '../data/assetMap';
import geometry from '../data/assetMapGeometry.json';
import southSea from '../data/assetMapSouthSea.json';
import './OverviewAssetMap.css';

const assetTypes = [{value: 'house', label: '房屋'}, {value: 'land', label: '土地'}] as const;
const byProvince = new Map(assetMapData.map(record => [record.id, record]));
const provinceLabels = new Map([
  ['650000', '新疆'], ['150000', '内蒙古'], ['230000', '黑龙江'], ['110000', '北京'],
  ['140000', '山西'], ['370000', '山东'], ['640000', '宁夏'], ['510000', '四川'],
  ['430000', '湖南'], ['320000', '江苏'], ['520000', '贵州'], ['360000', '江西'],
  ['460000', '海南'], ['810000', '香港'],
]);
const areaFormat = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 2});

export default function OverviewAssetMap() {
  const id = useId();
  const [mode, setMode] = useState<AssetMapMode>('house');
  const [zoomStep, setZoomStep] = useState(1);
  const zoom = .8 + zoomStep * .2;
  const viewWidth = 505 / zoom;
  const viewHeight = 384 / zoom;
  const total = assetMapData.reduce((sum, record) => sum + record[mode].total, 0);
  const leased = assetMapData.reduce((sum, record) => sum + record[mode].leased, 0);
  const areas = mode === 'house' ? nationalHouseAreas : {leased, available: total - leased, total};

  return <section className="overview-asset-map overview-table-card" aria-labelledby={id + '-title'}>
    <header>
      <h2 id={id + '-title'}><img src="/assets/workbench/section-accent.png" alt=""/>资产地图</h2>
      <SegmentedTabs id={id} className="overview-asset-tabs" options={assetTypes} value={mode} onChange={setMode} label="资产类型" panels/>
    </header>
    <div role="tabpanel" id={id + '-panel-' + mode} aria-labelledby={id + '-' + mode}>
      <div className="overview-asset-zoom" role="group" aria-label="资产地图缩放">
        <button type="button" aria-label="放大资产地图" disabled={zoomStep >= 4} onClick={() => setZoomStep(step => step + 1)}>+</button>
        <button type="button" aria-label="缩小资产地图" disabled={zoomStep <= 0} onClick={() => setZoomStep(step => step - 1)}>−</button>
      </div>
      <div className="overview-asset-plot">
        <svg className="overview-asset-mainland" viewBox={`${267 - viewWidth / 2} ${238 - viewHeight / 2} ${viewWidth} ${viewHeight}`}
          role="img" aria-label={mode === 'house' ? '房屋资产省份分布' : '土地资产省份分布'}>
          {geometry.provinces.map(({id, d}) => {
            const amount = byProvince.get(id)?.[mode].total ?? 0;
            return <path key={id} d={d} fill={amount ? (amount >= 150000 ? '#ffe1d6' : '#ffede6') : '#f3f5f8'}/>;
          })}
          {geometry.provinces.map(({id, center: [x, y]}) => {
            const label = provinceLabels.get(id);
            if (!label) return null;
            return <text key={id} x={id === '810000' ? x + 29 : x} y={id === '810000' ? y + 22 : y}>{label}</text>;
          })}
        </svg>
        <svg className="overview-asset-inset" viewBox="0 0 96 135" role="img" aria-label="南海诸岛">
          <rect x="1" y="1" width="94" height="131"/>
          <path d={southSea.areaPath} fillRule="evenodd"/>
          <path d={southSea.boundaryPath}/>
          <text x="48" y="127">南海诸岛</text>
        </svg>
      </div>
      <dl className="overview-asset-areas" aria-live="polite">
        <div>
          <dt>全国已租/可租面积 <span>(m²)</span></dt>
          <dd>{areaFormat.format(areas.leased)}/{areaFormat.format(areas.available)}</dd>
        </div>
        <div>
          <dt>全国资产面积 <span>(m²)</span></dt>
          <dd>{areaFormat.format(areas.total)}</dd>
        </div>
      </dl>
    </div>
  </section>;
}
