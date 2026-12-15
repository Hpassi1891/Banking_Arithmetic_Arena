const fs=require('fs'),path=require('path'),vm=require('vm');const dir=path.join(__dirname,'..','src','js');
const files=['01-config','02-util','03-gen-a','04-gen-b','05-gen-c','06-gen-d','07-gen-di','08-charts','09-bank','10-engine'];
let src=files.map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n')+'\nglobalThis.__x={GEN,DI_KINDS};';
const ctx={console,Math};ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__x;
for(const t of process.argv.slice(2)){X.GEN[t].forEach((fn,i)=>{let r=null;for(let k=0;k<50&&!r;k++){try{r=fn(3)}catch(e){}}
 if(!r){console.log(t,i,'NULL');return;}
 console.log(`[${t}#${i}] ${r.q.replace(/<br>/g,' | ').replace(/<[^>]+>/g,'')}  => ${r.o[r.a]}   (${r.o.join(' ; ')})\n   ${r.s.join(' ').slice(0,170)}`);});}
