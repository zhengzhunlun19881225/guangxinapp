import {SceneAction,type SceneProps} from "../components/SceneAction";
const img = "/assets/portal-background/overview-chart.png";

export default function LeaderScenePortalIllustration({onAction}: SceneProps) {
  return (
    <div className="relative size-full" data-node-id="0:8001" data-name="位图">
      <img alt="" className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full" src={img} />
    </div>
  );
}
