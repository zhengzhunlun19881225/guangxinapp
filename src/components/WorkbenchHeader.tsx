import {NavSearchIcon} from './AppNavBar';
import './WorkbenchHeader.css';

type Props = {
  onRoleSelect: () => void;
  onSearch: () => void;
};

export default function WorkbenchHeader({onRoleSelect, onSearch}: Props) {
  return (
    <header className="workbench-header" aria-label="工作台">
      <img src="/assets/avatars/workbench-profile.png" alt="" className="workbench-header-avatar" draggable={false}/>
      <div className="workbench-header-person">
        <div className="workbench-header-name">
          <h1>唐磊</h1>
          <button type="button" className="workbench-role-select" onClick={onRoleSelect}>
            <span>切换岗位</span>
          </button>
        </div>
        <p>数字与人工智能部-项目经理</p>
      </div>
      <button type="button" className="workbench-header-search" aria-label="全局搜索" onClick={onSearch}>
        <NavSearchIcon/>
      </button>
    </header>
  );
}
