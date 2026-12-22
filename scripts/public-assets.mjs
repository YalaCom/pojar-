import {mkdirSync,cpSync} from 'node:fs';
mkdirSync('public',{recursive:true});
for (const file of ['assets','index.html','app.js','portal.js','arcade.js','league.js','style.css','portal.css','league.css']) cpSync(file,'public/'+file,{recursive:true});
