import {readLocal} from '../data';
import {assistantScope} from './assistantScope';

export type SkillVersion = { name: string; slug?: string; description: string; prompt: string };

export type AssistantSkill = SkillVersion & {
  id: string;
  enabled: boolean;
  author: string;
  scripted?: boolean;
  versions: SkillVersion[];
};

export function skillSlug(skill:AssistantSkill){
  if(skill.slug)return skill.slug;
  if(!/^[a-f0-9]{8}-[a-f0-9-]{27}$/i.test(skill.id))return skill.id;
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.name)?skill.name:'skill-'+skill.id.slice(0,8);
}

export const assistantSkills: AssistantSkill[] = [
  {
    id: 'mix-news-aggregator',
    name: 'mix-news-aggregator',
    description: '国内外厂商情报聚合：从 13 个国民级热榜（百度／知乎／微博／B站／抖音／头条／虎嗅／36氪／IT之家／掘金／澎湃／少数派／CSDN）与 8 个科技信源整理资讯，标明时间和来源。',
    prompt: '请根据我提供的新闻材料整理当日科技简报，并标明发布时间和来源。',
    enabled: false, author: '本人维护', scripted: true, versions: [],
  },
  {
    id: 'ppt-master',
    name: '商务 PPT 制作',
    description: '用户要做 PPT / 幻灯片 / 演示文稿，尤其是技术介绍、汇报、分享类成品（不是纯 Markdown 文档）时。',
    prompt: '请根据我提供的材料制作一份商务风格 PPT 大纲。',
    enabled: true, author: '数字员工沉淀', versions: [],
  },
  {
    id: 'single-line-file-parallel-write-and-concat',
    name: '并行写单行结果文件并由组长按序拼接汇总',
    description: '需要多名成员并行各写一个单行结果文件（如「任务号：算式=结果」格式），再由组长按源文件顺序拼接为汇总文件并做一致性、字节级与数值校验时。',
    prompt: '请按源文件顺序整理每个成员提交的单行结果，拼接为汇总内容，并检查格式一致性及数值。',
    enabled: true, author: '复盘沉淀', versions: [],
  },
];

export function readAssistantSkills(id?:string){
  const saved=readLocal<AssistantSkill[]>(assistantScope(id)+'skills',[]);
  const savedById=new Map(saved.map(skill=>[skill.id,skill]));
  return [
    ...assistantSkills.map(skill=>savedById.get(skill.id)||skill),
    ...saved.filter(skill=>!assistantSkills.some(defaultSkill=>defaultSkill.id===skill.id)),
  ];
}

const zipEndSignature = 0x06054b50;
const zipIndexSignature = 0x02014b50;
const zipFileSignature = 0x04034b50;
const markdownLimit = 512 * 1024;

/** Read just the skill description and instructions from a local ZIP. */
export async function readAssistantSkillZip(file: File): Promise<SkillVersion> {
  if (file.size > 200 * 1024 * 1024) throw new Error('ZIP 文件不能超过 200MB');
  const tailStart = Math.max(0, file.size - 65557);
  const tail = new DataView(await file.slice(tailStart).arrayBuffer());
  let end = tail.byteLength - 22;
  for (; end >= 0; end--) {
    if (tail.getUint32(end, true) === zipEndSignature && end + 22 + tail.getUint16(end + 20, true) === tail.byteLength) break;
  }
  if (end < 0) throw new Error('无法读取 ZIP 文件');
  const indexStart = tail.getUint32(end + 16, true);
  const indexSize = tail.getUint32(end + 12, true);
  if (indexStart + indexSize > tailStart + end || indexSize > 10 * 1024 * 1024) throw new Error('无法读取 ZIP 文件目录');
  const index = new DataView(await file.slice(indexStart, indexStart + indexSize).arrayBuffer());
  const decoder = new TextDecoder();
  for (let cursor = 0; cursor + 46 <= index.byteLength;) {
    if (index.getUint32(cursor, true) !== zipIndexSignature) break;
    const nameSize = index.getUint16(cursor + 28, true);
    const entryEnd = cursor + 46 + nameSize + index.getUint16(cursor + 30, true) + index.getUint16(cursor + 32, true);
    if (entryEnd > index.byteLength) break;
    const path = decoder.decode(new Uint8Array(index.buffer, cursor + 46, nameSize));
    if (/(?:^|\/)SKILL\.md$/i.test(path)) {
      return readMarkdown(file, index, cursor, path, indexStart);
    }
    cursor = entryEnd;
  }
  throw new Error('ZIP 内未找到 SKILL.md');
}

async function readMarkdown(file: File, index: DataView, cursor: number, path: string, indexStart: number): Promise<SkillVersion> {
  const method = index.getUint16(cursor + 10, true);
  const packed = index.getUint32(cursor + 20, true);
  const unpacked = index.getUint32(cursor + 24, true);
  const offset = index.getUint32(cursor + 42, true);
  if (packed > markdownLimit || unpacked > markdownLimit) throw new Error('SKILL.md 不能超过 512KB');
  if (index.getUint16(cursor + 8, true) & 1) throw new Error('请使用未加密的 ZIP');
  const header = new DataView(await file.slice(offset, offset + 30).arrayBuffer());
  if (header.byteLength < 30 || header.getUint32(0, true) !== zipFileSignature) throw new Error('无法读取 SKILL.md');
  const start = offset + 30 + header.getUint16(26, true) + header.getUint16(28, true);
  if (start + packed > indexStart || (method !== 0 && method !== 8)) throw new Error('无法读取此 ZIP 的压缩格式');
  const blob = file.slice(start, start + packed);
  const stream = method === 8 ? blob.stream().pipeThrough(new DecompressionStream('deflate-raw')) : blob.stream();
  const reader = stream.getReader();
  const textDecoder = new TextDecoder();
  let size = 0;
  let markdown = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > markdownLimit || size > unpacked) throw new Error('SKILL.md 超出有效大小');
      markdown += textDecoder.decode(value, { stream: true });
    }
    markdown += textDecoder.decode();
  } finally {
    await reader.cancel();
  }
  if (size !== unpacked || !markdown.trim()) throw new Error('SKILL.md 内容为空或不完整');
  const frontMatter = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  const name = frontMatter?.[1].match(/^name:\s*(.+)$/m)?.[1] || path.split('/').at(-2) || file.name.replace(/\.zip$/i, '');
  const prompt = markdown.slice(frontMatter?.[0].length || 0).trim();
  const description = frontMatter?.[1].match(/^description:\s*(.+)$/m)?.[1] || prompt.split(/\r?\n/).find(line => line.trim()) || '';
  return { name: name.trim().slice(0, 80), description: description.trim().slice(0, 300), prompt: prompt || description };
}
