import fs from 'node:fs'
import {build} from 'esbuild'
const read=p=>fs.readFileSync(p,'utf8')
const inline=(p,type)=>'data:'+type+';base64,'+fs.readFileSync(p).toString('base64')
const bundle=await build({entryPoints:['src/main.js'],write:false,bundle:true,format:'iife',minify:true,loader:{'.deflate':'binary'},target:'es2021',legalComments:'eof'})
let css=(read('src/style.css')+'\n'+read('src/mail.css')).replace('__PLEX__',inline('assets/plex.woff2','font/woff2')).replace('__SPACE__',inline('assets/space.woff2','font/woff2'))
let html=read('src/template.html')
  .replace('/*BUNDLE*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
  .replaceAll('__CV__',inline('../public/Sulejman-CV.pdf','application/pdf'))
const standalone='html,body{background:#07090b}#frame{height:11600svh}#lens{position:sticky;top:0;height:100dvh}'
fs.writeFileSync('Amman.html',html.replace('/*STYLES*/',()=>css+standalone))
if(process.argv[2]){
  const root=process.argv[2]
  const preview=html.replace('/*STYLES*/',()=>css.replaceAll('14.2vh','116px').replaceAll('11vh','86px').replaceAll('14svh','66px').replaceAll('10vh','57px').replaceAll('6vh','36px')+'\n#lens{height:clamp(570px,62vw,880px);border-radius:var(--radius,12px)}')
  const replay=process.argv[4]==='projects'?' data-start="11.985"':process.argv[4]==='delivery'?' data-start="22.48" data-delivery="3.23"':process.argv[4]==='contact'?' data-start="22.48"':process.argv[4]==='automation'?' data-start="10.44"':process.argv[4]==='brain'?' data-start="5.96"':process.argv[4]==='skills'?' data-start="4.62"':process.argv[4]==='south'?' data-start="2.18"':process.argv[4]==='experience'?' data-start="1"':''
  fs.writeFileSync(root+'/inline.html',preview.replace('<div id="frame">','<div id="frame" data-inline'+replay+'>'))
  const sample=preview.replace('<div id="frame">','<div id="frame" data-inline data-sample="'+(process.argv[3]??0)+'">')
  fs.writeFileSync(root+'/sample.html',sample)
}
