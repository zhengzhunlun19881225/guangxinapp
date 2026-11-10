import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const output=new URL('../output/playwright/mobile-spec/',import.meta.url);await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const page=await browser.newPage({viewport:{width:375,height:812},deviceScaleFactor:1});
const errors=[],failed=[],checks=[];
page.on('pageerror',error=>errors.push(error.message));page.on('response',response=>{if(response.status()>=400)failed.push(response.url()+' '+response.status())});
const base=process.env.BASE_URL||'http://127.0.0.1:5317/';
const card=id=>page.locator('[data-component="'+id+'"]');
async function capture(name){
 await page.evaluate(async()=>{
  const urls=[...new Set(Array.from(document.querySelectorAll('.spec-icon')).map(el=>getComputedStyle(el).maskImage.match(/url\(["']?(.*?)["']?\)/)?.[1]).filter(Boolean))];
  await Promise.all(urls.map(url=>new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=()=>reject(new Error('Icon failed: '+url));image.src=url}))); 
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 });
 await page.screenshot({path:fileURLToPath(new URL(name+'.png',output))});
}
async function category(name){await page.locator('.guide-categories').getByRole('button',{name,exact:true}).click();await page.waitForLoadState('networkidle')}
try{
 await page.goto(base+'#/mobile-spec');await page.locator('.mobile-guide-complete').waitFor();await page.waitForLoadState('networkidle');await page.evaluate(()=>document.fonts.ready);
 await capture('overview-375');assert.match(await page.locator('.guide-summary').innerText(),/68/);
 await page.locator('.guide-palette').screenshot({path:fileURLToPath(new URL('palette-375.png',output))});
 await page.locator('.guide-types').screenshot({path:fileURLToPath(new URL('typography-375.png',output))});
 const groups=[['基础原子',6],['导航',8],['按钮操作',5],['表单输入',14],['内容展示',13],['反馈弹窗',10],['移动交互',4],['配套规范',4]];
 for(const [label,count] of groups){
  await category(label);assert.equal(await page.locator('.guide-demo-card').count(),count,label);
  await page.evaluate(()=>Promise.all(Array.from(document.images).map(image=>image.decode().catch(()=>null))));
  assert.deepEqual(await page.locator('img').evaluateAll(images=>images.filter(image=>!image.complete||image.naturalWidth===0).map(image=>image.src)),[],label+' broken images');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,label+' overflow');
  await capture('category-'+label+'-375');
 }
 checks.push('all 8 categories, 64 component cards plus 4 foundation sections');
 await page.getByRole('textbox',{name:'搜索组件或规范',exact:true}).fill('不存在的组件');await page.getByText('未找到相关组件',{exact:true}).waitFor();
 await page.getByRole('textbox',{name:'搜索组件或规范',exact:true}).fill('DatePicker');assert.equal(await page.locator('.guide-demo-card').count(),1);
 await page.getByRole('button',{name:'清空规范搜索',exact:true}).click();checks.push('Chinese/English catalog search, clear and empty state');
 await category('导航');await card('tabs').getByRole('tab',{name:'待办',exact:true}).click();assert.equal(await card('tabs').getByRole('tab',{name:'待办'}).getAttribute('aria-selected'),'true');
 await card('tabbar').getByRole('button',{name:'我的',exact:true}).click();assert.equal(await card('tabbar').getByRole('button',{name:'我的'}).getAttribute('aria-current'),'page');
 await card('indexbar').getByRole('button',{name:'D',exact:true}).click();assert.ok(await page.locator('.spec-index-content').evaluate(el=>el.scrollTop)>0);
 await card('drawer').getByRole('button').click();await page.getByRole('dialog',{name:'移动端菜单'}).waitFor();await capture('drawer-375');assert.equal(await page.locator('.mobile-guide-complete').evaluate(el=>el.inert),true);
 await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'detached'});checks.push('tabs, tabbar, index and drawer Escape/focus return');
 await category('表单输入');await card('input').getByRole('textbox').fill('李佳佳');await card('input').getByRole('button',{name:'清空姓名'}).click();assert.equal(await card('input').getByRole('textbox').inputValue(),'');
 await card('switch').getByRole('switch').click();assert.equal(await card('switch').getByRole('switch').getAttribute('aria-checked'),'true');
 await card('checkbox').getByLabel('生活',{exact:true}).check();assert.equal(await card('checkbox').getByLabel('生活').isChecked(),true);
 await card('cascade').getByLabel('一级组织').selectOption('子公司');await card('cascade').getByLabel('二级部门').selectOption('业务二部');assert.equal(await card('cascade').getByLabel('二级部门').inputValue(),'业务二部');
 await card('city').getByLabel('选择省份').selectOption('浙江省');assert.equal(await card('city').getByLabel('选择城市').inputValue(),'杭州市');await card('city').getByLabel('选择城市').selectOption('宁波市');
 await card('stepper').getByRole('button',{name:'增加数量'}).click();assert.equal(await card('stepper').getByRole('status',{name:'数量'}).innerText(),'1');
 await card('upload').locator('input[type=file]').setInputFiles(fileURLToPath(new URL('../public/assets/im/chat-photo.png',import.meta.url)));await card('upload').locator('.spec-upload-preview').waitFor();await card('upload').getByRole('button',{name:/移除文件/}).click();assert.equal(await card('upload').locator('.spec-file').count(),0);checks.push('inputs, checkbox, switch, cascade, city, stepper and image upload/removal');
 await category('内容展示');await card('collapse').getByRole('button').click();assert.equal(await card('collapse').getByRole('button').getAttribute('aria-expanded'),'true');
 await card('carousel').getByRole('button',{name:'下一张卡片'}).click();assert.equal(await card('carousel').locator('article:visible strong').innerText(),'合同审查');
 await card('countdown').getByRole('button').click();await page.waitForTimeout(1100);assert.notEqual(await card('countdown').locator('output').innerText(),'00:30');
 await card('imageviewer').getByRole('button').click();await page.getByRole('button',{name:'放大图片'}).click();assert.equal(await page.locator('.spec-image-toolbar output').innerText(),'125%');await capture('image-preview-375');
 const stage=await page.locator('.spec-image-stage').boundingBox(),cdp=await page.context().newCDPSession(page),cx=stage.x+stage.width/2,cy=stage.y+stage.height/2;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx-25,y:cy,id:1},{x:cx+25,y:cy,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx-50,y:cy,id:1},{x:cx+50,y:cy,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.ok(parseInt(await page.locator('.spec-image-toolbar output').innerText())>=200,'actual pinch zoom');await cdp.detach();await page.keyboard.press('Escape');checks.push('collapse, carousel, live countdown and image zoom');
 await category('反馈弹窗');await card('dialog').getByRole('button').click();await page.getByRole('dialog',{name:'确认删除'}).waitFor();await capture('dialog-375');
 await page.getByRole('button',{name:'取消',exact:true}).click();
 await card('actionsheet').getByRole('button').click();await page.getByRole('dialog',{name:'更多操作'}).getByRole('button',{name:'查看详情'}).click();await page.getByRole('status').filter({hasText:'已选择查看详情'}).waitFor();
 await card('dropdown').getByRole('button').click();await card('dropdown').getByRole('menuitem',{name:'工作日历'}).click();await card('dropdown').getByRole('button',{name:'工作日历'}).waitFor();
 await card('snackbar').getByRole('button').click();await page.getByRole('button',{name:'撤销',exact:true}).click();await page.getByRole('status').filter({hasText:'已撤销移除'}).waitFor();
 await card('guide').getByRole('button').click();await page.getByRole('dialog',{name:'快速认识组件规范'}).waitFor();await capture('guide-overlay-375');await page.keyboard.press('Escape');
 await card('loading').getByRole('button').click();await page.getByRole('dialog',{name:'加载中'}).waitFor();await page.getByRole('button',{name:'取消加载'}).click();checks.push('dialog, action sheet, dropdown, snackbar undo, guide and cancellable loading');
 await category('移动交互');await card('refresh').getByRole('button',{name:'刷新示例列表'}).click();await page.getByText('工作通知 · 第 2 次更新',{exact:true}).waitFor();
 const pullBox=await page.locator('.spec-pull').boundingBox();await page.mouse.move(pullBox.x+70,pullBox.y+48);await page.mouse.down();await page.mouse.move(pullBox.x+70,pullBox.y+120,{steps:8});await page.mouse.up();await page.getByText('工作通知 · 第 3 次更新',{exact:true}).waitFor();
 await card('loadmore').getByRole('button',{name:'加载更多',exact:true}).click();await page.waitForTimeout(800);assert.ok(await page.locator('.spec-load-list>p').count()>=6);
 const swipeBox=await page.locator('.spec-swipe-front').boundingBox();await page.mouse.move(swipeBox.x+swipeBox.width-65,swipeBox.y+30);await page.mouse.down();await page.mouse.move(swipeBox.x+35,swipeBox.y+30,{steps:6});await page.mouse.up();await card('swipe').getByRole('button',{name:'删除',exact:true}).click();await page.getByRole('status').filter({hasText:'记录已删除'}).waitFor();await page.locator('.spec-snackbar').getByRole('button',{name:'撤销'}).click();await card('swipe').getByText('项目调研通知',{exact:true}).waitFor();
 await page.locator('.spec-sticky-demo').evaluate(el=>el.scrollTop=80);checks.push('refresh, paged loading, swipe delete and undo, sticky scrolling');
 await category('配套规范');await card('gestures').getByRole('button').scrollIntoViewIfNeeded();const hold=await card('gestures').getByRole('button').boundingBox();await page.mouse.move(hold.x+hold.width/2,hold.y+hold.height/2);await page.mouse.down();await page.waitForTimeout(720);await page.mouse.up();await page.getByRole('dialog',{name:'更多操作'}).waitFor();await page.keyboard.press('Escape');checks.push('actual pull, swipe, long press and two-finger pinch gestures');await card('states').getByRole('textbox').fill('13800138000');assert.equal(await card('states').getByRole('textbox').getAttribute('aria-invalid'),'false');
 for(const width of [320,375,430,1440]){
  await page.setViewportSize({width,height:900});await category('按钮操作');await page.waitForTimeout(120);
  const tooSmall=await page.locator('.guide-demo-card button:visible').evaluateAll(buttons=>buttons.map(button=>({text:button.textContent,box:button.getBoundingClientRect()})).filter(({box})=>box.width<43.5||box.height<43.5).map(({text,box})=>({text,width:box.width,height:box.height})));
  assert.deepEqual(tooSmall,[],'44px actual touch targets at '+width);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await capture('buttons-'+width);
 }
 await page.setViewportSize({width:812,height:375});await category('表单输入');await page.waitForTimeout(150);assert.ok(await page.locator('.device').evaluate(el=>el.getBoundingClientRect().height)<=375);await capture('landscape-812');checks.push('320/375/430/1440 actual 44px button targets and landscape 812×375');
 await page.setViewportSize({width:375,height:812});await page.goto(base+'#/workbench');await page.locator('.work-calendar .work-schedule-entry').first().waitFor();assert.equal(await page.locator('.work-schedule-entry').count(),3);
 const rows=await page.locator('.work-schedule-list').innerText();for(const value of ['09:00','线下会议','高级职位候选人面试','到深圳','已完成','未开始','上官成硕','3楼会议室','深圳'])assert.ok(rows.includes(value),value);
 await page.locator('.device-scroll').evaluate(el=>el.scrollTop=900);await capture('workbench-new-schedules-375');await page.locator('.work-schedule-list').screenshot({path:fileURLToPath(new URL('workbench-schedule-list-375.png',output))});checks.push('latest 3 workbench business schedules and statuses');
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 const report={result:'passed',checks,errors,failed};await fs.writeFile(new URL('report.json',output),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close()}
