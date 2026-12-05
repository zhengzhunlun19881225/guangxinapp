import {useRef,useState} from 'react';
import {Upload} from 'lucide-react';
import {assets} from '../assets';
import AppNavBar,{NavBackIcon} from '../components/AppNavBar';
import {personalAvatar} from './assistantProfile';
import './assistant-avatar.css';

const presets=[
  ['general','万能助手'],['programmer','程序员'],['developer','研发工程师'],['architect','架构师'],
  ['tester','测试工程师'],['operations','运维工程师'],['system-admin','系统管理员'],['researcher','研究员'],
  ['analyst','分析师'],['data-analyst','数据分析'],['writer','写作'],['translator','翻译'],
  ['assistant','助理'],['secretary','秘书'],['administration','行政'],['reception','前台'],
  ['hr','HR'],['accountant','财务会计'],['legal','法务'],['ceo','CEO'],['intern','实习生'],
].map(([id,label])=>({id,label,src:id==='general'?personalAvatar:'/assets/im/assistant-portraits/'+id+'.webp'}));

async function resizePortrait(file:File){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){
    throw new Error('请选择 10MB 以内的 JPG、PNG 或 WebP 图片');
  }
  const bitmap=await createImageBitmap(file);
  try{
    const edge=Math.min(bitmap.width,bitmap.height);
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=240;
    const context=canvas.getContext('2d');
    if(!context)throw new Error('无法读取图片');
    context.drawImage(bitmap,(bitmap.width-edge)/2,(bitmap.height-edge)/2,edge,edge,0,0,240,240);
    return canvas.toDataURL('image/webp',.86);
  }finally{bitmap.close()}
}

type Props={avatar:string;back:()=>void;save:(avatar:string)=>boolean};

export default function AssistantAvatarPage({avatar,back,save}:Props){
  const [selection,setSelection]=useState(avatar);
  const [custom,setCustom]=useState(presets.some(item=>item.src===avatar)?'':avatar);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const input=useRef<HTMLInputElement>(null);
  const choices=custom?[...presets,{id:'custom',label:'自定义头像',src:custom}]:presets;

  async function upload(file?:File){
    if(!file)return;
    setLoading(true);
    setError('');
    try {
      const img=await resizePortrait(file);
      setCustom(img);
      setSelection(img);
    }catch(error){
      setError(error instanceof Error?error.message:'图片读取失败，请重试');
    }finally{setLoading(false)}
  }

  return <section className="assistant-avatar-page">
    <div className="chat-status" aria-hidden="true"><time>19:41</time><div>
      <img src={assets.chat.imgCellularConnection} alt=""/><img src={assets.chat.imgWifi} alt=""/><img src={assets.chat.imgBattery} alt=""/>
    </div></div>
    <AppNavBar className="assistant-avatar-nav" label="头像选择导航" title="选择头像"
      left={<button type="button" aria-label="返回助理资料" onClick={back}><NavBackIcon/></button>}
      right={<button type="button" disabled={loading||selection===avatar} onClick={()=>{
        if(!save(selection))setError('头像保存失败，请重试');
      }}>保存</button>}/>
    {error&&<p className="assistant-avatar-error" role="alert">{error}</p>}
    <ul className="assistant-avatar-grid" aria-label="职业头像">
      {choices.map(item=><li key={item.id}>
        <button type="button" aria-pressed={selection===item.src} onClick={()=>{setSelection(item.src);setError('')}}>
          <img src={item.src} alt="" width="56" height="56"/><span>{item.label}</span>
        </button>
      </li>)}
      <li>
        <button type="button" className="assistant-avatar-upload" disabled={loading} onClick={()=>input.current?.click()}>
          <span className="assistant-avatar-upload-icon"><Upload size={20}/></span><span>{loading?'读取中…':'上传图片'}</span>
        </button>
        <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={event=>{
          void upload(event.currentTarget.files?.[0]);event.currentTarget.value='';
        }}/>
      </li>
    </ul>
  </section>;
}
