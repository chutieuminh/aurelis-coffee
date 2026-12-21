// Copy only files referenced by the public snapshot; do not publish all uploads.
import { readFile,mkdir,copyFile,stat } from 'node:fs/promises';
import { basename,extname } from 'node:path';
const data=JSON.parse(await readFile(new URL('../public/demo-data.json',import.meta.url),'utf8'));
const refs=[...data.products.map(x=>x.image),...data.categories.map(x=>x.image),...data.branches.map(x=>x.image),...Object.values(data.settings)];
const destination=new URL('../public/uploads/',import.meta.url);
await mkdir(destination,{recursive:true});
const names=new Set();
for(const ref of refs) {
  if (!ref || !ref.startsWith('/uploads/')) continue;
  const path=new URL(ref,'https://demo.invalid').pathname;
  const name=decodeURIComponent(path.slice('/uploads/'.length));
  if(name!==basename(name) || !/^[\w.-]+$/.test(name) || !['.jpg','.jpeg','.png','.webp','.gif','.svg','.avif'].includes(extname(name).toLowerCase())) throw new Error('Invalid asset reference: '+ref);
  names.add(name);
}
for(const name of names) {
  const from=new URL('../../backend/uploads/'+encodeURIComponent(name),import.meta.url);
  if (!(await stat(from)).isFile()) throw new Error('Not a file: '+name);
  await copyFile(from,new URL(encodeURIComponent(name),destination));
}
console.log('Prepared '+names.size+' referenced upload files.');
