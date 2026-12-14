'use strict';
const $=s=>document.querySelector(s),C=$('#world'),gl=C.getContext('webgl',{antialias:true,alpha:false}),err=$('#error'),P=$('#panel'),K=$('#catalog'),hint=$('#hint'),pi=Math.PI,{sin,cos,abs,min,max}=Math,cl=(n,a,b)=>max(a,min(b,n));
const data=[
['Calacatta Gold','Marble','Italy','Warm gold and graphite veins cross a luminous ivory ground.'],
['Grigio Carnico','Marble','Italy','Fractured white lines contrast with a deep charcoal base.'],
['Noce Travertine','Travertine','Italy','Horizontal bands in honey and walnut reveal the stone’s layers.'],
['Taj Mahal','Quartzite','Brazil','Soft, translucent ivory with fine champagne veining.'],
['Silver Wave','Marble','India','Thin ribbons of silver and graphite trace a flowing pattern.'],
['Verde Alpi','Marble','Italy','Ochre veins branch across a deep moss green field.'],
['Crema Marfil','Marble','Spain','A quiet cream surface with delicate amber threads.'],
['Patagonia Verde','Quartzite','Brazil','Jade and ivory fragments form a bold natural mosaic.'],
['Blue Roma','Quartzite','Brazil','Cool blue-grey crystals with warm mineral accents.'],
['Nero Portoro','Marble','Italy','Golden seams punctuate a nearly black ground.'],
['Calacatta Viola','Marble','Italy','Broad burgundy veins frame islands of milky white.'],
['Dune','Sandstone','India','Soft sand and caramel layers sweep across the slab.']];
const side=i=>i%2?1:-1,Z=i=>3.5+Math.floor(i/2)*3.65,sw=(el,i)=>el.style.backgroundPosition=(.5+i%3*49.5)+'% '+(.4+Math.floor(i/3)*33.06)+'%';
if(!gl){err.textContent='Please open this gallery in a browser with WebGL enabled.';throw Error('WebGL')}
const prog=gl.createProgram();
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){err.textContent=gl.getShaderInfoLog(s);throw Error(err.textContent)}gl.attachShader(prog,s)}
shader(gl.VERTEX_SHADER,`attribute vec3 pos,col;attribute vec2 uv;attribute float kind;
uniform vec3 eye;uniform vec4 view;uniform vec2 lens;
varying vec3 w,tint;varying vec2 st;varying float k;
void main(){w=pos;tint=col;st=uv;k=kind;vec3 q=pos-eye;
float z=dot(q.xz,view.yx);
float d=z*view.w+q.y*view.z;
gl_Position=vec4((q.x*view.x-q.z*view.y)*lens.x,(q.y*view.w-z*view.z)*lens.y,d*1.0015-.100075,d);}`);
shader(gl.FRAGMENT_SHADER,`precision highp float;
varying vec3 w,tint;varying vec2 st;varying float k;
uniform sampler2D stone,signs;uniform vec3 eye;
float hash(vec2 p){vec3 x=fract(p.xyx*.1031);x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);}
float noise(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);p=floor(p);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
float grid(float p,float spacing){return abs(fract(p/spacing+.5)-.5)*spacing;}
void main(){
vec3 c=tint;float dist=length(w-eye);vec3 ray=(w-eye)/dist;
float light=.96+.04*cos(w.z*1.72)+.02*cos(w.x*2.);
if(k>-.5){
float i=floor(k+.5);
vec2 a=vec2(mod(i,3.),3.-floor(i/3.));
c=texture2D(stone,(a+.015+.97*st)/vec2(3.,4.)).rgb;
float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
c*=tint*(.88+.15*st.y+.04*cos(w.z*1.73))*(.83+.17*smoothstep(0.,.12,st.y));
c+=.1*(1.-smoothstep(.0,.004,edge));
vec3 r=reflect(ray,normalize(vec3(-sign(w.x),.13,0.)));
vec3 g=w+r*(6.5-w.y)/max(.001,r.y);
float lamp=1.-smoothstep(.08,.19,grid(g.x,3.));
lamp*=1.-smoothstep(.38,.53,grid(g.z-1.,3.65));
c+=.32*lamp*smoothstep(.07,.25,r.y)+.12*pow(1.-abs(ray.x),3.);
}else if(k> -1.5){
vec2 p=w.xz;float n=noise(p*1.8)*.055+noise(p*8.)*.04+noise(p*46.)*.035+hash(p*250.)*.023;
float ax=abs(p.x);c=vec3(.655,.62,.58)+n;
c*=.68+.32*(1.-smoothstep(1.4,2.35,ax));
c*=.74+.26*smoothstep(0.,1.,min(w.z+4.,26.-w.z));
if(abs(ax-1.53)<.039)c=vec3(.99,.77,.175);
if(min(grid(w.z,4.),grid(w.x+2.,4.))<.006)c*=.79;
vec2 ref=p+(p-eye.xz)*6.5/eye.y;
float stripe=exp(-2.5*pow(grid(ref.x,3.),2.));
c+=vec3(1.,.96,.87)*(.055+.24*stripe)*(.48+.52*exp(-1.8*pow(grid(ref.y-1.,3.65),2.)))*(.5+4.*n);
}else if(k> -2.5){
vec2 p=vec2(w.x+w.z,w.y);c*=.89+.06*noise(p*2.)+.055*noise(p*12.)+.03*hash(p*50.);
c*=.7+.3*smoothstep(0.,.65,w.y);c+=.19*exp(-.26*(w.y-3.6)*(w.y-3.6))*(.6+.4*cos(w.x*1.8));
if(grid(p.x,2.4)<.006)c*=.88;
}else if(k> -3.5){vec4 s=texture2D(signs,st);if(s.a<.4)discard;c=s.rgb;}
else if(k> -4.5){c=mix(vec3(.99,.96,.84),vec3(.67,.8,.91),st.y);float h=.14+.12*noise(vec2(w.z*2.,1.))+.08*noise(w.zy*9.);if(st.y<h)c=vec3(.34,.43,.23)+noise(w.zy*18.)*.3;}
else if(k> -5.5){c*=.83+.15*step(.35,fract(w.x*10.));}
else c*=light;
c=mix(c,vec3(.85,.8,.73),.0028*dist);
gl_FragColor=vec4(c,1.);}`);
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
const mesh=[],white=[1,1,1],black=[.135,.132,.128],steel=[.24,.235,.23],wall=[.77,.725,.675],yellow=[1,.68,.05];
function quad(a,b,c,d,color,k=-6){let v=[a,b,c,d];for(let j of [0,1,2,0,2,3])mesh.push(...v[j],...color,j==1||j==2?1:0,j>1?1:0,k)}
function box(x,y,z,W,H,D,col,rot=0,tilt=0){
let p=[];for(let i=0;i<8;i++){let a=(i&1?.5:-.5)*W,b=(i&2?.5:-.5)*H,d=(i&4?.5:-.5)*D;p.push([x+a*cos(rot)-b*sin(rot),y+b*cos(rot)+a*sin(rot)+d*tilt,z+d])}
function f(a,b,c,d,l){quad(p[a],p[b],p[c],p[d],col.map(v=>v*l))}
f(0,1,3,2,.88);f(4,5,7,6,.88);f(0,4,6,2,.73);f(1,5,7,3,.73);f(0,1,5,4,.56);f(2,3,7,6,1.18)}
function front(x,y,z,w,h,col,k){quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,k)}
for(let z=-4;z<26;z+=2)for(let x=-10;x<10;x+=2)quad([x,0,z],[x+2,0,z],[x+2,0,z+2],[x,0,z+2],white,-1);
quad([-10,7,-4],[10,7,-4],[10,7,26],[-10,7,26],[.21,.2,.19],-5);
for(const z of [-4,26])front(0,3.5,z,20,7,wall,-2);
front(0,3.65,25.96,6.4,1.6,white,-3);
for(let s of [-1,1]){
const x=s*10;
function sidewall(y,Y,k){quad([x,y,-4],[x,y,26],[x,Y,26],[x,Y,-4],wall,k)}
sidewall(0,3.35,-2);sidewall(3.35,5.05,-4);sidewall(5.05,7,-2);
for(let j=-4;j<=26;j+=1.25)box(x,4.2,j,.12,1.77,.065,black);
for(let j=-4;j<=26;j+=5)box(x*.977,3.5,j,.32,7,.3,black);
for(let h of [3.35,5.05,5.85])box(.985*x,h,11,.25,.13,30,black);
box(.946*x,5.98,11,.13,.12,30,[.82,.39,.105]);
}
for(let z=-3;z<26;z+=2.5){
for(let y of [6.2,6.87])box(0,y,z,20,.085,.095,black);
for(let x=-9.5;x<10;x++)box(x,6.53,z,1.2,.045,.05,black,x%2===.5||x%2===-1.5?.57:-.57);
}
for(let x=-9;x<=9;x+=1.5){
box(x,6.1,11,.07,.1,30,black);
if(x%3===0)for(let z=-2.65;z<26;z+=3.65){box(x,6.03,z,.54,.11,1.3,steel);box(x,5.96,z,.49,.04,1.24,[1.85,1.85,1.8])}}
for(let i=0;i<12;i++){
let s=side(i),z=Z(i);
for(let j of [-1.18,1.18]){
box(s*2.46,.054,z+j,1.17,.105,.165,steel);
box(s*2.31,1,z+j,.087,1.98,.09,black,-s*.13);
box(s*2.74,.99,z+j,.08,2.05,.09,black,s*.32);
box(s*2,.136,z+j,.09,.18,.15,black)}
box(s*2.15,.122,z,.26,.12,3.25,black);
box(s*2.143,1.07,z,.05,1.824,3.2,wall,-s*.132);
function point(u,v){return [s*(1.995+.24*v),.17+1.8*v,z+s*(1.6-u*3.2)]}
quad(point(0,0),point(1,0),point(1,1),point(0,1),white,i);
}
// Dock door with segmented steel leaves, rubber seals, rails, glazing and bollards.
box(0,2.55,-3.87,5.2,5.1,.17,black);
for(let j=0;j<10;j++){
box(0,.25+j*.49,-3.76,4.64,.473,.1,[.59,.615,.62]);
for(let dy of [-.14,.14])box(0,.25+j*.49+dy,-3.70,4.6,.013,.02,[.48,.5,.52])}
for(let x of [-1.68,-.56,.56,1.68]){
box(x,1.72,-3.66,.98,.36,.08,black);box(x,1.72,-3.61,.89,.274,.04,[.88,.94,1])}
for(let s of [-1,1]){
box(s*2.42,2.5,-3.63,.12,5,.15,steel);
box(s*2.61,.57,-3.03,.19,1.14,.19,yellow);
for(let h of [.67,.93])box(s*2.61,h,-3.03,.2,.095,.2,black);
box(s*2.61,.06,-3.03,.36,.12,.36,steel);
box(s*2.98,1.35,-3.76,.23,.55,.21,steel);
box(s*2.98,1.45,-3.63,.11,.11,.08,[.2,1,.39])}
box(0,5.35,-3.7,1.25,.28,.15,[.09,.51,.28]);
for(let x of [-.3,0,.3])for(let a of [-1,1])box(x+.05*a,5.35,-3.6,.14,.034,.04,white,a*.72);
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
for(let [n,l,o] of [['pos',3,0],['col',3,3],['uv',2,6],['kind',1,8]]){let a=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,l,gl.FLOAT,false,36,o*4)}
const loc=n=>gl.getUniformLocation(prog,n),E=loc('eye'),V=loc('view'),L=loc('lens');
function tex(pic,n,name){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic);for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.uniform1i(loc(name),n)}
const logo=document.createElement('canvas');logo.width=1536;logo.height=384;let ctx=logo.getContext('2d');ctx.textAlign='center';ctx.fillStyle='#211d1a';ctx.shadowBlur=12;ctx.shadowOffsetY=9;ctx.shadowColor='#0007';ctx.font='bold 155px Arial';ctx.fillText('A R M I N A',768,185);ctx.font='bold 73px Arial';ctx.fillText('S T O N E',768,308);tex(logo,1,'signs');
const start=()=>[0,1.55,0,0,-.055],cam=start();
let anim=null,selected=-1,returnTo=null,dirty=true,ready=false,drag=null,clock=0,lx=1,ly=1;
const img=new Image();img.onload=()=>{tex(img,0,'stone');ready=dirty=true;err.hidden=true};img.onerror=()=>err.textContent='Stone textures could not load.';img.src='/virtualtour/stone.jpg';
function resize(){const scale=min(devicePixelRatio||1,2,Math.sqrt(3300000/(innerWidth*innerHeight)));C.width=Math.round(innerWidth*scale);C.height=Math.round(innerHeight*scale);gl.viewport(0,0,C.width,C.height);ly=1.66;lx=ly*innerHeight/innerWidth;if(lx>1.33){lx=1.33;ly=lx*innerWidth/innerHeight}dirty=true}
resize();window.addEventListener('resize',()=>{resize();if(selected>=0)inspect(selected)});
function render(){let [x,y,z,a,b]=cam;gl.clearColor(.29,.28,.27,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(E,x,y,z);gl.uniform4f(V,cos(a),sin(a),sin(b),cos(b));gl.uniform2f(L,lx,ly);gl.drawArrays(gl.TRIANGLES,0,mesh.length/9)}
const pressed=new Map();
function release(){pressed.clear();drag=null}
function down(id,key){if(anim||selected>=0||!K.hidden||$('#zoom').open)return;pressed.set(id,key);hint.hidden=true}
function move(dt){
 const keys=new Set(pressed.values());
 const speed=1.82*(keys.has('up')-keys.has('down'));
 const spin=pi*.56*(keys.has('right')-keys.has('left'));
 if(!speed&&!spin)return;
 const angle=cam[3]+spin*dt*.5;
 cam[3]+=spin*dt;
 cam[0]=cl(cam[0]+speed*dt*sin(angle),-1.58,1.58);
 cam[2]=cl(cam[2]+speed*dt*cos(angle),-1.15,23.85);
 dirty=true;
}
function tween(goal,duration,end){let from=cam.slice();goal=goal.slice();goal[3]=from[3]+Math.atan2(sin(goal[3]-from[3]),cos(goal[3]-from[3]));anim={goal,from,duration,end,elapsed:0}}
function frame(ms){const dt=min(.05,(ms-clock)/1000);clock=ms;
if(anim){let a=anim;a.elapsed+=dt;let r=cl(a.elapsed/a.duration,0,1),f=r*r*(3-2*r);for(let j=0;j<5;j++)cam[j]=a.from[j]+f*(a.goal[j]-a.from[j]);dirty=true;if(r>=1){anim=null;a.end?.()}}
else if(pressed.size)move(dt);
if(ready&&dirty){render();dirty=false}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
function pick(px,py){
let [x,y,z,a,b]=cam,u=(2*px/innerWidth-1)/lx,v=(1-2*py/innerHeight)/ly;
let dx=cos(a)*u+sin(a)*(cos(b)-v*sin(b)),dy=sin(b)+v*cos(b),dz=-sin(a)*u+cos(a)*(cos(b)-v*sin(b));
for(let i=0;i<12;i++){let s=side(i),r=(1.995+(y-.17)*.24/1.8-s*x)/(s*dx-dy*.24/1.8);if(r>0&&abs(z+dz*r-Z(i))<1.61&&y+dy*r>=.16&&y+dy*r<=1.98)return i}return -1}
const saved=new Set();function saveText(){$('#save').textContent=saved.has(selected)?'♥   Saved to favorites':'♡   Save to favorites'}
function inspect(i){
release();hint.hidden=true;if(selected<0)returnTo=cam.slice();selected=i;K.hidden=true;P.hidden=false;let s=side(i),mobile=innerWidth<=850;
let d=cl(max(lx*1.65/(mobile?.85:.59),ly*1.02/(mobile?.47:.8)),1.95,3.65);
let offset=mobile?0:.38*d/lx;
let goal=[s*(2.1-d),1.28,Z(i)-s*offset,s*pi/2,-.2/d-(mobile?Math.atan(.47/ly):0)];
tween(goal,cl(.85+abs(goal[2]-cam[2])*.085,.85,2.8));
let [name,type,origin,desc]=data[i];$('#sku').textContent='Sample / AS–'+String(i+1).padStart(3,'0');$('#name').textContent=$('#caption').textContent=name;$('#desc').textContent=desc;
sw($('#detail'),i);sw($('#zoom .swatch'),i);
$('#spec').innerHTML=[['Material',type],['Origin',origin],['Dimensions','320 × 180 cm'],['Thickness','3 cm'],['Finish',i===2||i===11?'Honed':'Polished'],['Availability',i%4===2?'On request':'In stock']].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('');P.scrollTop=0;saveText()}
function closePanel(){P.hidden=K.hidden=true;if(selected>=0){selected=-1;tween(returnTo,cl(.84+abs(returnTo[2]-cam[2])*.08,.84,2.65));returnTo=null}}
function catalog(){release();hint.hidden=true;K.hidden=false;$('#grid').replaceChildren();data.forEach(([name],i)=>{let el=document.createElement('button');el.innerHTML='<div class="swatch"></div>'+(saved.has(i)?'♥ ':'')+name;sw(el.firstChild,i);el.onclick=()=>inspect(i);$('#grid').append(el)})}
$('#collection').onclick=catalog;$('#save').onclick=()=>{saved.has(selected)?saved.delete(selected):saved.add(selected);saveText()};$('#detail').onclick=()=>$('#zoom').showModal();document.querySelectorAll('.close').forEach(b=>b.onclick=closePanel);
$('#fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
$('#home').onclick=()=>{P.hidden=K.hidden=true;selected=-1;release();hint.hidden=true;tween(start(),1.65)};
for(const key of ['left','up','down','right']){
 const b=$('#'+key);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(e.pointerId,key)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>pressed.delete(e.pointerId);
 b.oncontextmenu=e=>e.preventDefault();
}
C.onpointerdown=e=>{if(selected>=0||!K.hidden){closePanel();return}if(anim)return;C.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cam[3],cam[4]];hint.hidden=true};
C.onpointermove=e=>{if(!drag){C.style.cursor=pick(e.clientX,e.clientY)>=0?'pointer':'grab';return}
cam[3]=drag[2]+(drag[0]-e.clientX)*3.6/innerWidth;cam[4]=cl(drag[3]+(e.clientY-drag[1])*2.1/innerHeight,-.82,.82);dirty=true};
C.onpointerup=e=>{if(!drag)return;if(Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<7){let i=pick(e.clientX,e.clientY);if(i>=0)inspect(i)}drag=null};
C.onpointercancel=()=>drag=null;
const bindings={w:'up',a:'left',s:'down',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'};
window.onkeydown=e=>{
 const k=e.key.toLowerCase();
 if($('#zoom').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(k==='escape'){release();closePanel();return}
 if(!Object.hasOwn(bindings,k)||selected>=0||!K.hidden)return;
 e.preventDefault();if(!e.repeat)down(k,bindings[k])
};
window.onkeyup=e=>pressed.delete(e.key.toLowerCase());
window.onblur=release;
document.onvisibilitychange=release;
