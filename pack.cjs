'use strict';
const fs=require('node:fs'),path=require('node:path');
const file=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const code=file('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+file('style.css').replace(/url\((\w+\.webp)\)/g,(_,p)=>'url(data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,p)).toString('base64')+')')+'</style>')
 .replace(/<script src="([\w.]+)"><\/script>/g,(_,f)=>'<script>\n'+file(f)+'\n</script>');
fs.writeFileSync(process.argv[2]||'Thien-Vuc-3D.html',code);
