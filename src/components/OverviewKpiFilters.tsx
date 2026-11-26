import {useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import './OverviewKpiFilters.css';

export const kpiCompanies = ['丝纺集团', '伊品生物', '佛塑科技', '兴发铝业', '印尼广青', '印尼广青德'];
const years = Array.from({length: 7}, (_, index) => `${2023 + index}年`);
const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

export type KpiQuery = {company: string; year: number; month: number};

function PickerWheel({label, options, selected, onSelect}: {
  label: string; options: string[]; selected: number; onSelect: (index: number) => void;
}) {
  const wheel = useRef<HTMLDivElement>(null);
  const initialIndex = useRef(selected);
  const id = useId();
  const rowHeight = () => wheel.current!.firstElementChild!.clientHeight;

  useLayoutEffect(() => {
    const list = wheel.current!;
    list.scrollTop = initialIndex.current * rowHeight();
  }, []);

  function scrollTo(index: number) {
    wheel.current!.scrollTop = index * rowHeight();
    onSelect(index);
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const positions: Record<string, number> = {ArrowUp: selected - 1, ArrowDown: selected + 1, Home: 0, End: options.length - 1};
    const next = positions[event.key];
    if (next === undefined) return;
    event.preventDefault();
    scrollTo(Math.max(0, Math.min(options.length - 1, next)));
  }

  return <div ref={wheel} className="kpi-picker-wheel" role="listbox" aria-label={label} tabIndex={0}
    aria-activedescendant={`${id}-${selected}`} onKeyDown={handleKey}
    onScroll={event => {
      const next = Math.round(event.currentTarget.scrollTop / rowHeight());
      onSelect(Math.max(0, Math.min(options.length - 1, next)));
    }}>
    {options.map((option, index) => <div key={option} id={`${id}-${index}`} role="option"
      aria-selected={selected === index}
      data-distance={Math.min(3, Math.abs(selected - index))}
      onClick={() => {scrollTo(index); wheel.current?.focus({preventScroll: true});}}>{option}</div>)}
  </div>;
}

function PickerSheet({title, children, onCancel, onConfirm}: {
  title: string; children: ReactNode; onCancel: () => void; onConfirm: () => void;
}) {
  const sheet = useRef<HTMLElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    sheet.current?.querySelector<HTMLElement>('[role="listbox"]')?.focus({preventScroll: true});
  }, []);

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
    }
    if (event.key === 'Tab') {
      const controls = event.currentTarget.querySelectorAll<HTMLElement>('button,[tabindex="0"]');
      const first = controls[0];
      const last = controls[controls.length - 1];
      const edge = event.shiftKey ? first : last;
      if (document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
  }

  return <div className="modal-backdrop kpi-picker-backdrop" onClick={event => {
    if (event.target === event.currentTarget) onCancel();
  }}>
    <section className="kpi-picker-sheet" ref={sheet} role="dialog" aria-modal="true"
      aria-labelledby={titleId} onKeyDown={handleKey}>
      <header>
        <button type="button" onClick={onCancel}>取消</button>
        <h2 id={titleId}>{title}</h2>
        <button type="button" onClick={onConfirm}>确认</button>
      </header>
      <div className="kpi-picker-wheels">{children}</div>
    </section>
  </div>;
}

type PickerColumn = {label: string; options: string[]; selected: number};

function PickerButton({title, value, displayValue = value, columns, onConfirm}: {
  title: string; value: string; displayValue?: string; columns: PickerColumn[]; onConfirm: (selected: number[]) => void;
}) {
  const [draft, setDraft] = useState<number[] | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const device = useRef<HTMLElement | null>(null);

  function open() {
    device.current = trigger.current?.closest<HTMLElement>('.device') ?? null;
    if (device.current) setDraft(columns.map(column => column.selected));
  }

  function close() {
    setDraft(null);
    trigger.current?.focus({preventScroll: true});
  }

  return <>
    <button className="overview-picker-trigger" ref={trigger} type="button" aria-label={`${title}，当前${value}`}
      aria-haspopup="dialog" aria-expanded={draft !== null} onClick={open}>
      <span>{displayValue}</span><i aria-hidden="true"/>
    </button>
    {draft && device.current && createPortal(
      <PickerSheet title={title} onCancel={close} onConfirm={() => {
        onConfirm(draft);
        close();
      }}>
        {columns.map(({label, options}, index) => <PickerWheel key={label} label={label} options={options}
          selected={draft[index]} onSelect={next => setDraft(previous => {
            if (!previous || previous[index] === next) return previous;
            return previous.map((current, column) => column === index ? next : current);
          })}/>)}
      </PickerSheet>, device.current)}
  </>;
}

export function OverviewOptionPicker({title, label, value, displayValue, options, onChange}: {
  title: string; label: string; value: string; displayValue?: string; options: string[]; onChange: (value: string) => void;
}) {
  return <PickerButton title={title} value={value} displayValue={displayValue}
    columns={[{label, options, selected: Math.max(0, options.indexOf(value))}]}
    onConfirm={([selected]) => onChange(options[selected])}/>;
}

export function OverviewCompanyPicker({value, options, onChange}: {
  value: string; options: string[]; onChange: (company: string) => void;
}) {
  return <OverviewOptionPicker title="选择企业" label="企业" value={value} options={options} onChange={onChange}/>;
}

export function OverviewDatePicker({year, month, onChange}: {
  year: number; month?: number; onChange: (year: number, month: number) => void;
}) {
  const columns = [{label: '年份', options: years, selected: year - 2023}];
  if (month !== undefined) columns.push({label: '月份', options: months, selected: month - 1});

  return <PickerButton title={month === undefined ? '查询年份' : '查询年月'}
    value={month === undefined ? `${year}年` : `${year}年${month}月`}
    columns={columns} onConfirm={([yearIndex, monthIndex = 0]) => onChange(yearIndex + 2023, monthIndex + 1)}/>;
}

export default function OverviewKpiFilters({value, onChange}: {
  value: KpiQuery; onChange: (query: KpiQuery) => void;
}) {
  return <div className="overview-kpi-range">
    <OverviewCompanyPicker value={value.company} options={kpiCompanies} onChange={company => onChange({...value, company})}/>
    <OverviewDatePicker year={value.year} month={value.month} onChange={(year, month) => onChange({...value, year, month})}/>
  </div>;
}
