import {useLayoutEffect,useState,type FocusEvent} from 'react';
import PreviewKeyboard from './PreviewKeyboard';

type TextField = HTMLInputElement | HTMLTextAreaElement;

function editableField(target: EventTarget | null): target is TextField {
  return (target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement && target.type === 'text')) &&
    !target.readOnly && !target.disabled;
}

export default function useFormKeyboard() {
  const [field,setField]=useState<TextField|null>(null);
  const device=field?.closest<HTMLElement>('.device');

  useLayoutEffect(()=>{
    field?.scrollIntoView({block:'nearest',inline:'nearest'});
  },[field]);

  function onFocus(event:FocusEvent<HTMLFormElement>) {
    if(navigator.maxTouchPoints>0 && matchMedia('(pointer:coarse)').matches)return;
    setField(editableField(event.target)?event.target:null);
  }

  function onBlur(event:FocusEvent<HTMLFormElement>) {
    if(!event.currentTarget.contains(event.relatedTarget) || !editableField(event.relatedTarget)){
      setField(null);
    }
  }

  function close() {
    field?.blur();
    setField(null);
  }

  function insert(key:string) {
    if(!field || document.activeElement!==field)return;
    const value=field.value;
    const start=field.selectionStart??value.length;
    const end=field.selectionEnd??start;
    const deleting=key==='Backspace';
    const from=deleting&&start===end
      ?start-(Array.from(value.slice(0,start)).at(-1)?.length??0)
      :start;
    const inserted=deleting?'':key;
    const next=value.slice(0,from)+inserted+value.slice(end);
    if(next===value)return;
    if(!deleting && field.maxLength>=0 && next.length>field.maxLength)return;

    // Use the native setter so React detects the value change from the input event.
    const prototype=field instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype,'value')?.set?.call(field,next);
    field.setSelectionRange(from+inserted.length,from+inserted.length);
    field.dispatchEvent(new Event('input',{bubbles:true}));
  }

  const multiline=field instanceof HTMLTextAreaElement;
  const keyboard=device&&<PreviewKeyboard device={device} insert={insert} close={close} canSend
    formAction={multiline?'换行':'完成'} send={multiline?()=>insert('\n'):close}/>;

  return {onFocus,onBlur,keyboard,keyboardOpen:!!device,close};
}
