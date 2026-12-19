import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
const here=path.dirname(fileURLToPath(import.meta.url))
const read=p=>fs.readFileSync(path.join(here,p),'utf8')
const banner=read('../src/template.html').match(/<svg viewBox="0 0 68 36"[\s\S]*?<\/svg>/)[0]
const js=(await build({absWorkingDir:here,entryPoints:['main.js'],format:'iife',write:false,bundle:true,minify:true,loader:{'.deflate':'binary'},target:'es2021',legalComments:'eof'})).outputFiles[0].text
let css=read('stage.css')
for(const font of ['space','plex'])css=css.replace('__'+font+'__','data:font/woff2;base64,'+fs.readFileSync(path.join(here,'../assets/'+font+'.woff2')).toString('base64'))
const base=read('stage.html').replace('/*logo*/',banner).replace('/*style*/',()=>css).replace('/*app*/',()=>js.replaceAll('</script','<\\/script'))
fs.writeFileSync(path.join(here,'Projects.html'),base.replace('/*size*/','html,body{background:#050810}#stage{height:100dvh}').replace('/*mode*/',''))
if(process.argv[2]){
  const preview=base.replace('/*size*/','#stage{height:clamp(574px,62vw,900px);border-radius:var(--radius,12px)}')
  const mode=process.argv[3]||'0'
  fs.writeFileSync(path.join(process.argv[2],'projects-inline.html'),preview.replace('/*mode*/','data-inline'))
  fs.writeFileSync(path.join(process.argv[2],'projects-check.html'),preview.replace('/*mode*/','data-inline data-test="'+mode+'"'))
}
