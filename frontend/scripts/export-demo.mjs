// Run while the local Node/MySQL backend is running. No admin login required.
import { writeFile, mkdir, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const api = process.env.DEMO_SOURCE_API || 'http://localhost:5000/api/v1';
const root = api.replace(/\/+$/, '');
const get = async (path) => {
  const response = await fetch(root + path, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(path + ': HTTP ' + response.status);
  const body = await response.json();
  if (!body.success || body.data == null) throw new Error('Invalid response: ' + path);
  return body;
};
const pick = (row, fields) => Object.fromEntries(fields.filter(k => Object.hasOwn(row,k)).map(k=>[k,row[k]]));
function image(value) {
  if (!value) return null;
  const url = new URL(value, root + '/');
  if (url.origin === new URL(root).origin && url.pathname.startsWith('/uploads/')) return url.pathname + url.search;
  if (value.startsWith('/uploads/')) return value;
  if (url.protocol === 'https:') return url.href;
  return null;
}
const productFields = ['id','product_code','name','slug','description','base_price','image','status','is_featured','is_bestseller','created_at','category_id','category_name','rating','review_count'];
async function main() {
  const products = [];
  for (let page = 1; ; page++) {
    const result = await get('/products?limit=50&page=' + page);
    for (const row of result.data) {
      if (!['ACTIVE','OUT_OF_STOCK'].includes(row.status)) continue;
      const {data:detail} = await get('/products/' + row.id);
      products.push({
        ...pick({...detail,...row},productFields),
        image: image(row.image || detail.image),
        sizes: (detail.sizes || []).map(s=>pick(s,['id','size_name','extra_price'])),
        addons: (detail.addons || []).map(a=>pick(a,['id','name','price'])),
        reviews: [] // Never export customer names or comments.
      });
    }
    if (!result.pagination || page >= result.pagination.totalPages) break;
  }
  const categories = (await get('/categories')).data.filter(x=>x.status==='ACTIVE').map(row=>({
    ...pick(row,['id','name','slug','description','display_order','status']),image:image(row.image)
  }));
  const branches = (await get('/branches')).data.filter(x=>x.status==='ACTIVE').map(row=>({
    ...pick(row,['id','branch_code','name','address','phone','email','opening_time','closing_time','status']),image:image(row.image)
  }));
  const settings = {};
  for (const slot of ['logo','hero','images/story','images/closing','images/menuHero','images/storyHero','images/storyCraft','images/storesHero','images/reservationHero']) {
    settings[slot]=image((await get('/settings/'+slot)).data.url);
  }
  if (!products.length || !categories.length || !branches.length) throw new Error('Empty catalogue: refusing to overwrite existing snapshot.');
  const data={source:'Public catalogue snapshot from local API',products,categories,branches,settings};
  const dir=new URL('../public/',import.meta.url);
  await mkdir(dir,{recursive:true});
  const temp=new URL('demo-data.tmp',dir);
  const dest=new URL('demo-data.json',dir);
  await writeFile(temp,JSON.stringify(data,null,2)+'\n');
  await rename(temp,dest);
  console.log('Exported '+products.length+' products, '+categories.length+' categories, '+branches.length+' branches.');
  console.log('Products with image: '+products.filter(p=>p.image).length+'/'+products.length);
  console.log('Branches with image: '+branches.filter(b=>b.image).length+'/'+branches.length);
  console.log(fileURLToPath(dest));
}
main().catch(error=>{console.error(error.message); process.exitCode=1;});
