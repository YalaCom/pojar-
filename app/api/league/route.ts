import { env } from 'cloudflare:workers';
import { getChatGPTUser, chatGPTSignInPath, chatGPTSignOutPath } from '../../chatgpt-auth';
import { league } from './season.mjs';

export const dynamic='force-dynamic';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
async function handle(request:Request) {
  try {
    const url=new URL(request.url);
    const user=await getChatGPTUser();
    if(!env.DB)return json({error:'Рейтинг временно недоступен.'},503);
    let params;
    if(request.method==='POST'){
      if(!request.headers.get('content-type')?.startsWith('application/json')||
        (request.headers.has('origin') && new URL(request.headers.get('origin')!).host!==url.host))return json({error:'Недопустимый запрос.'},403);
      const raw=await request.text();
      if(raw.length>4096)return json({error:'Слишком большой запрос.'},413);
      params=JSON.parse(raw);
      if(!params || typeof params.action!=='string')return json({error:'Неверный запрос.'},400);
    }else params={action:'view',season:url.searchParams.get('season')};
    const result=await league(env.DB,user?.userId,params);
    return json({...result,signIn:chatGPTSignInPath('/#players'),signOut:chatGPTSignOutPath('/')});
  }catch(e:any){
    if(e.status>=400&&e.status<=409)return json({error:e.message},e.status);
    if(e instanceof SyntaxError)return json({error:'Неверный запрос.'},400);
    console.error('League:',e.name,e.message);
    return json({error:'Не удалось обновить рейтинг. Попробуй ещё раз.'},500);
  }
}
export {handle as GET,handle as POST};
