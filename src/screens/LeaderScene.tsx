const img = "/assets/figma/1c7fc862-b078-4de5-98d3-cd51a5a0f51f.png";
const imgTopHeaderSection = "/assets/figma/22733795-0bdc-428d-903a-27d953ae7f71.svg";
const imgBattery = "/assets/figma/0fc82551-ee8e-4f04-85c4-26c028d2266d.svg";
const imgWifi = "/assets/figma/2d576c95-7864-4ad7-83b4-757093128fcd.svg";
const imgCellularConnection = "/assets/figma/45c71c45-15eb-4966-a031-2c79dee7acb4.svg";

export default function LeaderScene() {
  return (
    <div className="bg-[#f2f3f7] relative size-full" data-node-id="0:7975" data-name="我的门户-普通">
      <div className="absolute h-[960.942px] left-0 overflow-clip top-[-0.18px] w-[375px]" data-node-id="0:8621" data-name="背景">
        <div className="-translate-y-1/2 absolute bg-[#f7f8fa] h-[960.942px] left-0 shadow-[0px_0px_34px_0px_rgba(0,0,0,0.12)] top-1/2 w-[375px]" data-node-id="0:8623" data-name="PhoneShellContainer" />
        <div className="absolute h-[249.038px] left-0 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-34px_-34px] mask-size-[443px_1028.942px] overflow-clip top-0 w-[375.238px]" data-node-id="0:8624" style={{ maskImage: `url("${imgTopHeaderSection}")` }} data-name="TopHeaderSection">
          <div className="absolute h-[249.038px] left-0 top-0 w-[375px]" data-node-id="0:8625" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 375 249.04' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='1'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(38.942 0 0 25.911 318.75 24.904)'><stop stop-color='rgba(255,210,208,1)' offset='0'/><stop stop-color='rgba(255,233,231,1)' offset='0.35'/><stop stop-color='rgba(252,247,246,1)' offset='0.7'/><stop stop-color='rgba(247,248,250,1)' offset='1'/></radialGradient></defs></svg>\")" }} data-name="TopHeaderSection" />
          <div className="absolute flex inset-[0.07%_0_15.2%_0] items-center justify-center" data-node-id="0:8626" style={{ containerType: "size" }}>
            <div className="-scale-x-100 flex-none h-[100cqh] w-[100cqw]">
              <div className="opacity-40 relative size-full" data-name="位图">
                <img alt="" className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full" src={img} />
              </div>
            </div>
          </div>
          <div className="absolute contents inset-[6.7%_3.97%_87.28%_4.13%]" data-node-id="0:8627" data-name="导航:30/状态栏StatusBar/黑色字备份 2">
            <div className="absolute inset-[6.7%_3.97%_87.28%_4.13%] overflow-clip" data-node-id="0:8628">
              <div className="absolute h-[15px] left-0 overflow-clip right-0 top-0" data-node-id="0:8629" data-name="iPhone X/Status Bars/Status Bar (Black)">
                <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[15px] left-1/2 overflow-clip top-1/2 w-[344.828px]" data-node-id="0:8630" data-name="iPhone X/Status Bars/Status Bar (Black)">
                  <div className="absolute h-[11.333px] right-0 top-[0.83px] w-[24.328px]" data-node-id="0:8631" data-name="Battery">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBattery} />
                  </div>
                  <div className="absolute inset-[5.54%_8.51%_21.36%_87.06%]" data-node-id="0:8637" data-name="Wifi">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgWifi} />
                  </div>
                  <div className="absolute inset-[7.78%_14.4%_21.11%_80.67%]" data-node-id="0:8641" data-name="Cellular Connection">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCellularConnection} />
                  </div>
                  <div className="absolute h-[15px] left-0 overflow-clip top-0 w-[40px]" data-node-id="0:8644" data-name="Time Style">
                    <p className="[word-break:break-word] absolute font-app leading-[0] left-0 not-italic text-[15px] text-[var(--color-primary)] top-[calc(50%-7.5px)] tracking-[-0.3px] whitespace-nowrap" data-node-id="0:8645">
                      <span className="app-inherit-leading">19:4</span>
                      <span className="app-inherit-leading">1</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
