const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve('WebLive'), dest=path.resolve(process.argv[2]||'out/assets/web');
if(dest===root||dest.startsWith(root+path.sep)||fs.existsSync(dest)&&fs.readdirSync(dest).length)throw Error('Destination must be empty and outside WebLive');
const allowed=new Set('.html .js .mjs .css .json .jpg .jpeg .png .webp .svg .mp3 .ogg .wav .ttf .woff .woff2 .glb .gltf .bin .wasm .txt .md .ico .map .b64'.split(' '));
let files=0,bytes=0;
function copy(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){if(entry.name.startsWith('.')||entry.isSymbolicLink())throw Error('Unexpected entry '+entry.name);const p=path.join(dir,entry.name),rel=path.relative(root,p);if(entry.isDirectory()){copy(p);continue;}if(!allowed.has(path.extname(p).toLowerCase())&&entry.name.toUpperCase()!=='LICENSE')throw Error('Unexpected asset '+rel);if(!/^[A-Za-z0-9_./-]+$/.test(rel.split(path.sep).join('/')))throw Error('Unsupported asset path '+rel);const d=path.join(dest,rel);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(p,d);const data=fs.readFileSync(p),out=fs.readFileSync(d);if(!crypto.createHash('sha256').update(data).digest().equals(crypto.createHash('sha256').update(out).digest()))throw Error('Hash mismatch '+rel);files++;bytes+=data.length;}}
copy(root);
for(const f of ['index.html','earth-defense-campaign.js','sd-ui.js','sd-ships.js','vendor/three.module.js','assets/planets/nasa_deep_star_map.jpg',...Array.from({length:5},(_,i)=>'assets/cockpit/skin-0'+(i+1)+'.png.b64')])if(!fs.statSync(path.join(dest,f)).size)throw Error('Missing '+f);
console.log('Web/Quest asset parity PASS: '+files+' files, '+bytes+' bytes');
