export const personalAssistantId='personal';

export function assistantScope(id=personalAssistantId){
  return id===personalAssistantId?'im-assistant-':'im-assistant-'+id+'-';
}
