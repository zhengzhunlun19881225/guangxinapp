import {ChevronRight} from "lucide-react";
import {SceneAction, type SceneProps} from "../components/SceneAction";
const imgContainer2 = "/assets/figma/48c11193-54b9-4425-b05e-6d0cc6dc9845.svg";
const imgContainer3 = "/assets/figma/2a17118d-34f1-4905-8ee4-6c76dde26649.svg";

export default function LeaderNotices({onAction}: SceneProps) {
  return (
      <section className="portal-notices" aria-label="通知公告，左右滑动查看" tabIndex={0}><div className="relative h-[225px] shrink-0 overflow-clip w-[236px]" data-node-id="0:9027" data-name="1: 基金榜单 (热涨ETF)">
        <div className="absolute border border-[rgba(0,0,0,0.03)] border-solid bottom-0 left-0 rounded-[16px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] top-0 w-[236px]" data-node-id="0:9029" style={{ backgroundImage: "linear-gradient(180deg, rgba(255, 231, 231, 0.7) 0%, rgba(255, 232, 232, 0.275) 14.846%, rgba(255, 255, 255, 0.213) 30.026%, rgba(255, 255, 255, 0.137) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)" }} data-name="1: 基金榜单 (热涨ETF)" />
        <button type="button" className="portal-notice-heading" data-node-id="0:9033" onClick={()=>onAction({type:"list",value:"最新通知"})}><span>最新通知</span><ChevronRight size={14} aria-hidden="true"/></button>
        <img className="portal-notice-icon" data-node-id="0:9041" src="/assets/ui/notice-red.png" alt="" />
        <div className="absolute h-[22px] left-[15px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-17px_-55px] mask-size-[240px_229px] overflow-clip top-[54px] w-[200px]" data-node-id="0:9042" style={{ maskImage: `url("${imgContainer2}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[200px]" data-node-id="0:9043" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[21.086px]" data-node-id="0:9044" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-0 top-1/2 w-[21.086px]" data-node-id="0:9045" data-name="Container" />
              <p className="[word-break:break-word] absolute font-app  left-[calc(50%-10.54px)] not-italic text-[var(--color-brand)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9046">
                1.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "关于2026年五一劳动节放假..."}} className="[word-break:break-word] absolute font-app  left-[17px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9047">
              关于2026年五一劳动节放假...
            </SceneAction>
          </div>
        </div>
        <div className="absolute h-[22px] left-[14.5px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-16.5px_-89px] mask-size-[240px_229px] overflow-clip top-[88px] w-[183.5px]" data-node-id="0:9048" style={{ maskImage: `url("${imgContainer2}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[183.5px]" data-node-id="0:9049" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[13px]" data-node-id="0:9050" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-[0.5px] top-1/2 w-[12px]" data-node-id="0:9051" data-name="Container" />
              <p className="[word-break:break-word] absolute font-app  left-[calc(50%-6.5px)] not-italic text-[var(--color-warning)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9052">
                2.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "开展集团数据安全专项检查"}} className="[word-break:break-word] absolute font-app  left-[17.5px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9053">
              开展集团数据安全专项检查
            </SceneAction>
          </div>
        </div>
        <div className="absolute h-[22px] left-[14.5px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-16.5px_-123px] mask-size-[240px_229px] overflow-clip top-[122px] w-[201.5px]" data-node-id="0:9054" style={{ maskImage: `url("${imgContainer2}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[201.5px]" data-node-id="0:9055" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[13px]" data-node-id="0:9056" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-[0.5px] top-1/2 w-[12px]" data-node-id="0:9057" data-name="Container" />
              <p className="[word-break:break-word] absolute font-app  left-[calc(50%-6.5px)] not-italic text-[var(--color-warning)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9058">
                3.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "组织2026年度员工体检的通知"}} className="[word-break:break-word] absolute font-app  left-[17.5px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9059">
              组织2026年度员工体检的通知
            </SceneAction>
          </div>
        </div>
        <div className="absolute h-[22px] left-[14.5px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-16.5px_-157px] mask-size-[240px_229px] overflow-clip top-[156px] w-[210.5px]" data-node-id="0:9060" style={{ maskImage: `url("${imgContainer2}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[210.5px]" data-node-id="0:9061" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[18px] left-0 overflow-clip top-1/2 w-[13px]" data-node-id="0:9062" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-[0.5px] top-1/2 w-[12px]" data-node-id="0:9063" data-name="Container" />
              <p className="-translate-x-1/2 [word-break:break-word] absolute font-app  left-1/2 not-italic text-[var(--color-muted)]  text-center top-0 whitespace-nowrap app-type-body" data-node-id="0:9064">
                4.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "参加“数字化创新大赛”的通知"}} className="[word-break:break-word] absolute font-app  left-[17.5px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9065">
              参加“数字化创新大赛”的通知
            </SceneAction>
          </div>
        </div>
        <div className="absolute h-[22px] left-[14.5px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-16.5px_-191px] mask-size-[240px_229px] overflow-clip top-[190px] w-[195.5px]" data-node-id="0:9066" style={{ maskImage: `url("${imgContainer2}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[195.5px]" data-node-id="0:9067" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[18px] left-0 overflow-clip top-1/2 w-[13px]" data-node-id="0:9068" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-[0.5px] top-1/2 w-[12px]" data-node-id="0:9069" data-name="Container" />
              <p className="-translate-x-1/2 [word-break:break-word] absolute font-app  left-1/2 not-italic text-[var(--color-muted)]  text-center top-0 whitespace-nowrap app-type-body" data-node-id="0:9070">
                5.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "办公区网络升级维护的通知..."}} className="[word-break:break-word] absolute font-app  left-[17.5px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9071">
              办公区网络升级维护的通知...
            </SceneAction>
          </div>
        </div>
      </div><div className="relative h-[225px] shrink-0 overflow-clip w-[236px]" data-node-id="0:9072" data-name="1: 基金榜单 (热涨ETF)备份">
        <div className="absolute border border-[rgba(0,0,0,0.03)] border-solid bottom-0 left-0 rounded-[16px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] top-0 w-[236px]" data-node-id="0:9074" style={{ backgroundImage: "linear-gradient(180deg, rgba(210, 216, 255, 0.7) 0%, rgba(217, 222, 255, 0.275) 10.615%, rgba(255, 255, 255, 0.144) 18.132%, rgba(255, 255, 255, 0.05) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)" }} data-name="1: 基金榜单 (热涨ETF)" />
        <button type="button" className="portal-notice-heading" data-node-id="0:9078" onClick={()=>onAction({type:"list",value:"最新公告"})}><span>最新公告</span><ChevronRight size={14} aria-hidden="true"/></button>
        <img className="portal-notice-icon" data-node-id="0:9086" src="/assets/ui/notice-blue.png" alt="" />
        <div className="absolute h-[22px] left-[15px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-17px_-55px] mask-size-[240px_229px] overflow-clip top-[54px] w-[187px]" data-node-id="0:9087" style={{ maskImage: `url("${imgContainer3}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[187px]" data-node-id="0:9088" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[21.086px]" data-node-id="0:9089" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-0 top-1/2 w-[21.086px]" data-node-id="0:9090" data-name="Container" />
              <p className="[word-break:break-word] absolute font-app  left-[calc(50%-10.54px)] not-italic text-[var(--color-brand)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9091">
                1.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "广新2026年度社会招聘公告"}} className="[word-break:break-word] absolute font-app  left-[17px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9092">
              广新2026年度社会招聘公告
            </SceneAction>
          </div>
        </div>
        <div className="absolute h-[22px] left-[14.5px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-16.5px_-89px] mask-size-[240px_229px] overflow-clip top-[88px] w-[224.5px]" data-node-id="0:9093" style={{ maskImage: `url("${imgContainer3}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[224.5px]" data-node-id="0:9094" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[13px]" data-node-id="0:9095" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-[0.5px] top-1/2 w-[12px]" data-node-id="0:9096" data-name="Container" />
              <p className="[word-break:break-word] absolute font-app  left-[calc(50%-6.5px)] not-italic text-[var(--color-warning)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9097">
                2.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "供应商准入审核结果的公示集团总"}} className="[word-break:break-word] absolute font-app  left-[17.5px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9098">
              供应商准入审核结果的公示集团总
            </SceneAction>
          </div>
        </div>
        <div className="absolute h-[22px] left-[14.5px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-16.5px_-123px] mask-size-[240px_229px] overflow-clip top-[122px] w-[169.5px]" data-node-id="0:9099" style={{ maskImage: `url("${imgContainer3}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[169.5px]" data-node-id="0:9100" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[13px]" data-node-id="0:9101" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-[0.5px] top-1/2 w-[12px]" data-node-id="0:9102" data-name="Container" />
              <p className="[word-break:break-word] absolute font-app  left-[calc(50%-6.5px)] not-italic text-[var(--color-warning)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9103">
                3.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "集团总部办公区搬迁安排"}} className="[word-break:break-word] absolute font-app  left-[17.5px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9104">
              集团总部办公区搬迁安排
            </SceneAction>
          </div>
        </div>
        <div className="absolute h-[22px] left-[14.5px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-16.5px_-157px] mask-size-[240px_229px] overflow-clip top-[156px] w-[229.5px]" data-node-id="0:9105" style={{ maskImage: `url("${imgContainer3}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[229.5px]" data-node-id="0:9106" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[18px] left-0 overflow-clip top-1/2 w-[13px]" data-node-id="0:9107" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-[0.5px] top-1/2 w-[12px]" data-node-id="0:9108" data-name="Container" />
              <p className="-translate-x-1/2 [word-break:break-word] absolute font-app  left-1/2 not-italic text-[var(--color-muted)]  text-center top-0 whitespace-nowrap app-type-body" data-node-id="0:9109">
                4.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "2026年度优秀员工评选结果的公示"}} className="[word-break:break-word] absolute font-app  left-[17.5px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9110">
              2026年度优秀员工评选结果的公示
            </SceneAction>
          </div>
        </div>
        <div className="absolute h-[22px] left-[14.5px] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-16.5px_-191px] mask-size-[240px_229px] overflow-clip top-[190px] w-[210.5px]" data-node-id="0:9111" style={{ maskImage: `url("${imgContainer3}")` }} data-name="Item">
          <div className="-translate-y-1/2 absolute h-[22px] left-0 overflow-clip top-1/2 w-[210.5px]" data-node-id="0:9112" data-name="Container">
            <div className="-translate-y-1/2 absolute h-[18px] left-0 overflow-clip top-1/2 w-[13px]" data-node-id="0:9113" data-name="Container">
              <div className="-translate-y-1/2 absolute h-[18px] left-[0.5px] top-1/2 w-[12px]" data-node-id="0:9114" data-name="Container" />
              <p className="-translate-x-1/2 [word-break:break-word] absolute font-app  left-1/2 not-italic text-[var(--color-muted)]  text-center top-0 whitespace-nowrap app-type-body" data-node-id="0:9115">
                5.
              </p>
            </div>
            <SceneAction onAction={onAction} action={{"type": "detail", "value": "广智新创新研究院揭牌仪式公告"}} className="[word-break:break-word] absolute font-app  left-[17.5px] not-italic text-[var(--color-primary)]  top-0 whitespace-nowrap app-type-body" data-node-id="0:9116">
              广智新创新研究院揭牌仪式公告
            </SceneAction>
          </div>
        </div>
      </div></section>
  );
}
