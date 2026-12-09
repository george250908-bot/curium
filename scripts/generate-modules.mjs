import { readFile, mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
const root = process.cwd();
const entries = JSON.parse(await readFile(join(root, 'src/data/catalog.json'), 'utf8'));
const halls = {
  math: { title:'数学与算法馆', color:'#c94e32', note:'规律，正藏在每一步里', number:'01', descriptor:'从排序到分形：让抽象结构变得可见。' },
  physics: { title:'物理与工程馆', color:'#41667c', note:'看不见的力，正在发生', number:'02', descriptor:'从摆动到扩散：把自然规律放进实验台。' },
  finance: { title:'金融与市场馆', color:'#49745e', note:'把风险和时间画出来', number:'03', descriptor:'从复利到盘口：拆开市场运行的直觉。' },
  daily: { title:'概率与日常馆', color:'#a27a31', note:'小概率，常常就在身边', number:'04', descriptor:'从生日悖论到交通流：看随机如何塑造日常。' }
};
const imports = [];
for (const entry of entries) {
  const path = join(root, 'src/exhibits', entry.hall, `${entry.id}.js`);
  await mkdir(dirname(path), {recursive:true});
  const hall = halls[entry.hall];
  try { await access(path); console.warn(`Keeping existing module: ${path}`); imports.push(`import e${imports.length} from './${entry.hall}/${entry.id}.js';`); continue; } catch {}
  await writeFile(path, `export default Object.freeze(${JSON.stringify({...entry, hallTitle:hall.title, hallNote:hall.note, hallDescriptor:hall.descriptor, color:hall.color, number:hall.number})});\n`);
  imports.push(`import e${imports.length} from './${entry.hall}/${entry.id}.js';`);
}
const groups = Object.keys(halls).map(key => `export const ${key}Exhibits = Object.freeze(allExhibits.filter(item => item.hall === '${key}'));`).join('\n');
await writeFile(join(root, 'src/exhibits/index.js'), `${imports.join('\n')}\nexport const allExhibits = Object.freeze([${imports.map((_,i)=>`e${i}`).join(',')}]);\n${groups}\nexport const halls = ${JSON.stringify(halls)};\n`);
console.log(`Generated ${entries.length} exhibit modules across ${Object.keys(halls).length} halls.`);
