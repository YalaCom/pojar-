import html from '../public/index.html?raw';
export function GET(){return new Response(html,{headers:{'Content-Type':'text/html;charset=UTF-8'}})}
