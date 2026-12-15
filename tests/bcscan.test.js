// The label photo reader: runs the app's own barcode-finding code on a made-up label image (no real data).
const fs=require('fs'),path=require('path'),{PNG}=require('pngjs'),Z=require('@zxing/library/umd/index.min.js');
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');const i=html.indexOf('/*BC-START*/'),j=html.indexOf('/*BC-END*/');
const {bcScanLum}=new Function(html.slice(i,j)+';return{bcScanLum}')();
const im=PNG.sync.read(fs.readFileSync(path.join(__dirname,'fixtures','label-synthetic.png')));
const lum=max=>{const s=Math.min(1,max/Math.max(im.width,im.height)),w=Math.round(im.width*s),h=Math.round(im.height*s),L=new Uint8ClampedArray(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sx=Math.min(im.width-1,Math.floor(x/s)),sy=Math.min(im.height-1,Math.floor(y/s)),k=(sy*im.width+sx)*4;L[y*w+x]=(im.data[k]*77+im.data[k+1]*150+im.data[k+2]*29)>>8}return{L,w,h}};
const t=Date.now(),r=bcScanLum(Z,lum(900),lum(2600));
T('finds the serial barcode',r.includes('SN4417XQ29'));T('finds the part number',r.includes('PN-100-2231'));T('finds the MAC',r.includes('00:1A:2B:3C:4D:5E'));T('under 5 s',Date.now()-t<5000);
