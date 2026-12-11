/* Generación PDF local, A4, sin dependencias externas.
   Cada página se rasteriza en JPEG (aprox. 150 ppp); se preservan los originales. */
'use strict';
function assembleRcePdf(pages){
 const encoder=new TextEncoder(),chunks=[],offsets=[0];let size=0;
 const append=v=>{const a=typeof v==='string'?encoder.encode(v):v;chunks.push(a);size+=a.byteLength};
 const obj=(n,body,bytes)=>{offsets[n]=size;append(n+' 0 obj\n'+body);if(bytes){append('\nstream\n');append(bytes);append('\nendstream')}append('\nendobj\n')};
 append('%PDF-1.4\n%RCE\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 for(const [i,p] of pages.entries()){
  const n=3+i*3,command=encoder.encode('q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n');
  obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
  obj(n+1,'<< /Type /XObject /Subtype /Image /Width '+p.width+' /Height '+p.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.bytes.length+' >>',p.bytes);
  obj(n+2,'<< /Length '+command.length+' >>',command);
 }
 const start=size;append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(let i=1;i<offsets.length;i++)append(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
async function createRcePdf(root){
 const W=1240,H=1754,M=88,B=H-104,AW=W-M*2,navy='#10243d',muted='#51647a';
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Generación de PDF no disponible');
 let y=M,number=1;const pages=[];
 const shortRef=root.querySelector('.report-meta span')?.textContent||'';
 function font(size,bold=false){ctx.font=(bold?'bold ':'')+size+'px Arial, sans-serif'}
 function paint(text,x,at,size=23,bold=false,color=navy){font(size,bold);ctx.fillStyle=color;ctx.fillText(text,x,at+size)}
 function wrap(text,width,size,bold=false){
  font(size,bold);const lines=[];
  for(const para of String(text??'').split('\n')){
   let line='';
   for(const word of para.split(/\s+/)){
    if(!word)continue;
    if(ctx.measureText(word).width>width){
     if(line){lines.push(line);line=''}
     for(const ch of Array.from(word)){if(line&&ctx.measureText(line+ch).width>width){lines.push(line);line=''}line+=ch}
    }else if(line&&ctx.measureText(line+' '+word).width>width){lines.push(line);line=word}else line+=(line?' ':'')+word;
   }
   lines.push(line);
  }
  return lines;
 }
 function init(){ctx.fillStyle='white';ctx.fillRect(0,0,W,H);y=M;
  if(number>1){paint('Incidencias RCE · '+shortRef,M,y,21,true);y+=43;ctx.fillStyle=navy;ctx.fillRect(M,y,AW,3);y+=24}}
 init();
 async function flush(){
  ctx.fillStyle='#d5dfe9';ctx.fillRect(M,H-80,AW,2);paint(shortRef,M,H-67,17,false,muted);paint('Página '+number,W-M-110,H-67,17,false,muted);
  const blob=await new Promise((ok,no)=>canvas.toBlob(v=>v?ok(v):no(Error('No se pudo generar página')),'image/jpeg',.9));
  pages.push({width:W,height:H,bytes:new Uint8Array(await blob.arrayBuffer())});number++;init();
 }
 async function ensure(height){if(y+height>B&&y>M)await flush()}
 async function text(t,{size=23,bold=false,color=navy,indent=0,gap=8,center=false}={}){
  const lines=wrap(t,AW-indent,size,bold),lineH=Math.ceil(size*1.35);
  for(const l of lines){await ensure(lineH);font(size,bold);paint(l,center?M+(AW-ctx.measureText(l).width)/2:M+indent,y,size,bold,color);y+=lineH}y+=gap;
 }
 async function decoded(im){if(!im)return; if(im.decode)await im.decode();else if(!im.complete)await new Promise((ok,no)=>{im.onload=ok;im.onerror=no});if(!im.naturalWidth)throw Error('No se ha podido leer una fotografía o el isotipo')}
 function fitImage(im,x,top,width,height){const k=Math.min(width/im.naturalWidth,height/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;ctx.drawImage(im,x+(width-w)/2,top,w,h)}
 try{
  for(const node of Array.from(root.children)){
   const cls=node.classList;
   if(cls.contains('report-brand')){
    const im=node.querySelector('img');await decoded(im);await ensure(112);if(im)fitImage(im,M,y,90,90);
    paint('Incidencias RCE',M+112,y,36,true);paint('Unidad de Carreteras del Estado en Almería',M+112,y+45,23,false,muted);y+=107;ctx.fillStyle=navy;ctx.fillRect(M,y,AW,4);y+=21;
   }else if(node.tagName==='H1'){await text(node.textContent,{size:31,bold:true,center:true,gap:12})}
   else if(node.tagName==='H2'){await ensure(108);ctx.fillStyle='#edf2f7';ctx.fillRect(M,y,AW,46);ctx.fillStyle=navy;ctx.fillRect(M,y,6,46);paint(node.textContent,M+17,y+7,23,true);y+=58}
   else if(cls.contains('report-meta')){await text(Array.from(node.children).map(x=>x.textContent).join('     ·     '),{size:21,bold:true})}
   else if(cls.contains('report-grid')){
    const items=Array.from(node.children),cw=(AW-32)/3;
    for(let i=0;i<items.length;i+=3){
     const row=items.slice(i,i+3).map(item=>({label:wrap(item.querySelector('dt').textContent,cw,19),value:wrap(item.querySelector('dd').textContent,cw,23,true)}));
     const rh=Math.max(...row.map(a=>a.label.length*26+a.value.length*31))+12;await ensure(rh);
     for(const [k,a] of row.entries()){const x=M+k*(cw+16);let top=y;for(const l of a.label){paint(l,x,top,19,false,muted);top+=26}for(const l of a.value){paint(l,x,top,23,true);top+=31}}
     y+=rh;
    }
   }else if(cls.contains('report-rows')){
    for(const item of Array.from(node.children)){await text(item.querySelector('dt').textContent,{size:21,bold:true,gap:1});await text(item.querySelector('dd').textContent,{size:22,gap:6})}
   }else if(cls.contains('report-photo-row')){
    const figures=Array.from(node.querySelectorAll('figure')),cw=(AW-24)/2,images=[];
    for(const fig of figures){const im=fig.querySelector('img');await decoded(im);images.push(im)}
    const height=330, captions=figures.map(fig=>wrap(Array.from(fig.querySelector('figcaption').children).map(x=>x.textContent).join('\n'),cw,18)),ch=Math.max(...captions.map(a=>a.length))*25;
    // Keep pictures and captions together when possible. Long captions continue on later pages, never clipped.
    await ensure(height+Math.min(ch,150)+24);
    for(const [k,im] of images.entries()){const x=M+k*(cw+24);ctx.fillStyle='#f8fafc';ctx.fillRect(x,y,cw,height);fitImage(im,x,y,cw,height)}
    y+=height+6;
    for(let i=0;i<Math.max(...captions.map(a=>a.length));i++){await ensure(25);for(const [k,lines] of captions.entries())if(lines[i]!==undefined)paint(lines[i],M+k*(cw+24),y,18,i===0);y+=25}y+=18;
   }else if(cls.contains('report-signature')){
    const name=node.querySelector('p')?.textContent||'—';await ensure(160);await text('El vigilante de carreteras',{size:23,bold:true,center:true,gap:4});y+=60;ctx.fillStyle='#94a3b8';ctx.fillRect(M+AW*.2,y,AW*.6,2);y+=8;await text(name,{size:22,center:true,gap:2});await text('Firma pendiente',{size:18,color:muted,center:true})
   }else if(cls.contains('report-geo')||cls.contains('report-end')){
    for(const p of node.children)await text(p.textContent,{size:18,color:muted,gap:3})
   }else{
    await text(node.textContent,{size:cls.contains('report-description')?24:cls.contains('report-category')?24:19,bold:cls.contains('report-category')||cls.contains('report-priority'),color:cls.contains('report-status')||cls.contains('report-fineprint')?muted:navy,center:cls.contains('report-status')})
   }
  }
  await flush();return assembleRcePdf(pages);
 }finally{canvas.width=1;canvas.height=1}
}
