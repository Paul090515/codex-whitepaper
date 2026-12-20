import fs from 'node:fs';
import path from 'node:path';
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const dark='#172945', green='#1155bd', gold='#b8dcff', ink='#172945';
const txt=(x,y,t,size=26,color=ink,weight=500,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${color}">${e(t)}</text>`;
const box=(x,y,w,h,color,r=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
export function draw(root,c,n){
 const number=String(n).padStart(2,'0');
 let out=`<svg xmlns="http://www.w3.org/2000/svg" width="760" height="396" viewBox="0 0 760 396" role="img" aria-labelledby="t d"><title id="t">${e(c.fig)}</title><desc id="d">${e(c.rows.map(r=>r.join(' ')).join('。'))}</desc><g font-family="PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif">`;
 out+=box(0,0,760,396,'#edf4ff',22)+txt(36,60,c.fig,34,dark,700)+box(639,24,88,46,dark,23)+txt(683,56,number,26,'#fff',600,'middle');
 if(n===6){
  out+=box(24,93,712,277,'#fff');
  const left=55,unit=.87,breakpoint=left+unit*360;
  out+=txt(left,138,'原稿 · 728 px',25,ink,650)+box(left,155,728*unit,43,'#ffdbce',6)+box(left,155,360*unit,43,green,6);
  out+=txt(523,185,'超出 368 px',23,'#8a371c',650,'middle')+txt(left,249,'修复 · 360 px',25,ink,650)+box(left,269,360*unit,43,green,6)+txt(396,299,'含左右各 24 px 内边距',24);
  out+='<path d="M'+breakpoint+' 110V332" stroke="#19365d" stroke-width="2" stroke-dasharray="6 5"/>'+txt(breakpoint,354,'手机可视区右边界',20,dark,600,'middle');
 }else if(n===8){
  for(const [i,[label,note]] of c.rows.entries()){
   const x=25+i*240,hot=i===1;
   out+=box(x,98,230,183,hot?green:'#fff',13)+txt(x+115,156,label,37,hot?'#fff':ink,700,'middle')+txt(x+115,206,note,26,hot?'#fff':ink,600,'middle')+txt(x+115,253,['未满','正好满额','超过'][i],22,hot?'#c9ecff':green,550,'middle');
  }
  out+=box(25,298,710,72,dark)+txt(380,344,'另外再测 0 元收 6 元，负数应报错',26,'#fff',550,'middle');
 }else if([1,2,4,7,10,11,13,15,16,19].includes(n)){
  for(const [i,[label,note]] of c.rows.entries()){
   const y=94+i*94;
   out+=box(25,y,710,82,'#fff')+box(25,y,210,82,i===2?'#b8dcff':'#deebff')+txt(130,y+51,label,label.length>7?24:27,ink,650,'middle')+txt(255,y+51,note,note.length>17?23:27,ink,500);
  }
 }else{
  out+=box(62,133,4,190,'#8db7ec',2);
  for(const [i,[label,note]] of c.rows.entries()){
   const y=94+i*94;
   out+=box(106,y,628,82,'#fff')+box(36,y+13,56,56,i===2?gold:green,28)+txt(64,y+51,i+1,26,i===2?ink:'#fff',600,'middle')+txt(132,y+51,label,label.length>6?24:27,green,650)+txt(335,y+51,note,note.length>14?23:26);
  }
 }
 out+='</g></svg>';
 const rel='assets/guide-'+number+'.svg';fs.writeFileSync(path.join(root,rel),out);
 return '!['+c.fig+']('+rel+')';
}
