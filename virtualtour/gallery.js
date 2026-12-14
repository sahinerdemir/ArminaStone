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
uniform float lift;uniform vec3 eye;uniform vec4 view;uniform vec2 lens;
varying vec3 w,tint;varying vec2 st;varying float k;
void main(){w=pos;if(lift>0.)w.y=min(5.02,w.y+lift);tint=col;st=uv;k=kind;vec3 q=w-eye;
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
// Matte concrete. Each light pool is fixed under a physical fixture.
float dx=grid(p.x,3.);
float dz=grid(p.y-1.,3.65);
float pool=exp(-.64*dx*dx-.43*dz*dz);
c+=vec3(1.,.97,.91)*(.018+.058*pool)*(.75+2.*n);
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
function box(x,y,z,W,H,D,col,rot=0,tilt=0,yaw=0){
let p=[];for(let i=0;i<8;i++){let a=(i&1?.5:-.5)*W,b=(i&2?.5:-.5)*H,d=(i&4?.5:-.5)*D;let u=a*cos(rot)-b*sin(rot);p.push([x+u*cos(yaw)-d*sin(yaw),y+b*cos(rot)+a*sin(rot)+d*tilt,z+u*sin(yaw)+d*cos(yaw)])}
function f(a,b,c,d,l){quad(p[a],p[b],p[c],p[d],col.map(v=>v*l))}
f(0,1,3,2,.88);f(4,5,7,6,.88);f(0,4,6,2,.73);f(1,5,7,3,.73);f(0,1,5,4,.56);f(2,3,7,6,1.18)}
function front(x,y,z,w,h,col,k){quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,k)}
for(let z=-4;z<26;z+=2)for(let x=-10;x<10;x+=2)quad([x,0,z],[x+2,0,z],[x+2,0,z+2],[x,0,z+2],white,-1);
quad([-10,7,-4],[10,7,-4],[10,7,26],[-10,7,26],[.21,.2,.19],-5);
front(0,3.5,26,20,7,wall,-2);
for(let s of [-1,1])box(s*6.175,3.5,-4.09,7.65,7,.2,wall);
box(0,6,-4.09,4.7,2,.2,wall);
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
// Empty semi-trailer backed up to the raised loading dock.
const aluminum=[.77,.78,.77],rubber=[.075,.08,.085],red=[1,.105,.06];
// Small sky panels avoid oversized primitives when looking beyond the dock.
for(let x=-14;x<=14;x+=4)for(let y=1;y<=21;y+=4)
  box(x,y,-20,4.02,4.02,.08,[.92,1.02,1.13]);
box(0,-1.28,-12,40,.12,16,[.47,.48,.48]);
box(0,.79,-19,38,4,.3,[.55,.58,.6]);
for(let j=-9;j<=9;j++)box(j*1.8,.8,-18.7,.075,4,.12,steel);

box(0,4.75,-4.65,4.9,.12,1.55,steel);
box(0,5,-3.89,5.1,.17,.22,black);
box(0,.018,-4.23,2.62,.035,.68,steel);
const trailerBack=-17.8;
box(0,1.46,trailerBack,2.56,2.9,.14,[.58,.58,.56]);
// Reverse the logo's horizontal UVs for the wall facing the showroom.
front(0,1.64,trailerBack+.075,-1.88,.47,white,-3);
for(let j=0;j<16;j++)box((j-7.5)*.155,.005,-11.15,.153,.05,13.48,[.49+.02*(j%3),.37+.018*(j%4),.25]);
box(0,2.85,-11.15,2.56,.1,13.5,[.64,.63,.58]);
for(let j=0;j<19;j++){
 const z=-4.55-j*.72;
 box(0,2.784,z,2.47,.041,.048,steel);
 for(let s of [-1,1]){
 const shade=.72-.019*j;
 box(s*1.245,1.42,z,.09,2.82,.72,[shade,shade*.98,shade*.92]);
 box(s*1.192,1.42,z,.035,2.82,.051,steel);
 for(let y of [.38,1.25])box(s*1.16,y,z,.034,.081,.72,[.35,.34,.32]);
 }}
for(let s of [-1,1]){
 box(s*2.42,2.51,-3.9,.16,5,.28,black);
 box(s*1.265,1.445,-4.42,.115,2.89,.16,aluminum);
 box(s*1.176,1.42,-4.422,.04,2.8,.11,rubber);
 // Rear doors folded out toward the dock jambs.
 const slope=.76;
 const yaw=-s*Math.atan(slope);
 box(s*1.77,1.43,-4.42-.45*slope,.9*Math.hypot(1,slope),2.78,.065,[.76,.77,.74],0,0,yaw);
 for(const x of [1.35,1.74,2.19]){
  box(s*x,1.43,-4.378-(x-1.32)*slope,.042,2.78,.045,steel,0,0,yaw);
 }
 for(let y of [.22,.93,1.86,2.65]){
 box(s*1.323,y,-4.30,.072,.155,.1,steel);
 box(s*1.423,y,-4.39,.19,.06,.14,aluminum)}
 for(let y of [.14,2.72])box(s*2.18,y,-5.01,.08,.14,.04,red);
 box(s*1.485,.015,-4.57,.19,.08,.1,red);
}
box(0,2.87,-4.42,2.65,.155,.18,aluminum);
box(0,2.785,-4.414,2.44,.036,.145,rubber);
for(let x of [-1.19,-.135,0,.135,1.19])box(x,2.87,-4.316,.091,.051,.032,red);
box(0,3,-4.59,2.63,.06,.51,white);
for(let j=-4;j<=4;j++)box(j*.28,.04,-4.38,.14,.042,.07,j%2?red:white);
const doorFirst=mesh.length/9;

for(let j=0;j<10;j++){
box(0,.25+j*.49,-3.76,4.72,.49,.1,[.59,.615,.62]);
for(let dy of [-.14,.14])box(0,.25+j*.49+dy,-3.70,4.6,.013,.02,[.48,.5,.52])}
for(let x of [-1.68,-.56,.56,1.68]){
box(x,1.72,-3.66,.98,.36,.08,black);box(x,1.72,-3.61,.89,.274,.04,[.88,.94,1])}
const doorEnd=mesh.length/9;
for(let s of [-1,1]){
box(s*2.42,2.5,-3.63,.12,5,.15,steel);
box(s*2.61,.57,-3.03,.19,1.14,.19,yellow);
for(let h of [.67,.93])box(s*2.61,h,-3.03,.2,.095,.2,black);
box(s*2.61,.06,-3.03,.36,.12,.36,steel);
box(s*2.98,1.35,-3.76,.36,.58,.21,steel);
box(s*2.98,1.45,-3.63,.22,.22,.08,[.16,1.26,.41])}
box(0,5.35,-3.7,1.25,.28,.15,[.09,.51,.28]);
for(let x of [-.3,0,.3])for(let a of [-1,1])box(x+.05*a,5.35,-3.6,.14,.034,.04,white,a*.72);
const dockThreshold=-3.48;
const trailerHalfWidth=1.04;
let door=0,doorTarget=0;
const liftUniform=gl.getUniformLocation(prog,'lift');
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
function render(){let [x,y,z,a,b]=cam;gl.clearColor(.29,.28,.27,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(E,x,y,z);gl.uniform4f(V,cos(a),sin(a),sin(b),cos(b));gl.uniform2f(L,lx,ly);gl.uniform1f(liftUniform,0);
gl.drawArrays(gl.TRIANGLES,0,doorFirst);
gl.drawArrays(gl.TRIANGLES,doorEnd,mesh.length/9-doorEnd);
if(door<1){gl.uniform1f(liftUniform,5.03*door*door*(3-2*door));gl.drawArrays(gl.TRIANGLES,doorFirst,doorEnd-doorFirst)}}
const pressed=new Map();
const joystick=$('#joystick');
const joystickLayout=matchMedia('(max-width:850px), (pointer:coarse)');
let stickPointer=null, stickX=0, stickY=0;
function resetJoystick(){
 const pointer=stickPointer;
 stickPointer=null;
 stickX=stickY=0;
 joystick.style.removeProperty('--stick-x');
 joystick.style.removeProperty('--stick-y');
 if(pointer!==null&&joystick.hasPointerCapture(pointer))joystick.releasePointerCapture(pointer);
}
function updateMovementHint(){
 if(!hint.textContent.includes('loading door')){
  hint.textContent=joystickLayout.matches?'Drag joystick to move · Drag scene to look':'Hold arrows or WASD to move · Drag to look';
 }
}
updateMovementHint();
joystickLayout.addEventListener('change',()=>{resetJoystick();updateMovementHint()});
function release(){pressed.clear();drag=null;resetJoystick()}
function down(id,key){if(anim||selected>=0||!K.hidden||$('#zoom').open)return;pressed.set(id,key);hint.hidden=true}
function move(dt){
 const keys=new Set(pressed.values());
 const speed=1.82*cl(keys.has('up')-keys.has('down')-stickY,-1,1);
 const spin=pi*.56*cl(keys.has('right')-keys.has('left')+stickX,-1,1);
 if(!speed&&!spin)return;
 const angle=cam[3]+spin*dt*.5;
 cam[3]+=spin*dt;
 const nextX=cam[0]+speed*dt*sin(angle);
 const nextZ=cam[2]+speed*dt*cos(angle);
 const canEnter=door===1&&doorTarget===1&&abs(nextX)<=trailerHalfWidth;
 const insideDock=cam[2]<dockThreshold;
 const minZ=insideDock||canEnter?trailerBack+.28:dockThreshold;
 cam[2]=cl(nextZ,minZ,23.85);
 const limit=cam[2]<dockThreshold?trailerHalfWidth:1.58;
 cam[0]=cl(nextX,-limit,limit);
 dirty=true;
}
function tween(goal,duration,end){let from=cam.slice();goal=goal.slice();goal[3]=from[3]+Math.atan2(sin(goal[3]-from[3]),cos(goal[3]-from[3]));anim={goal,from,duration,end,elapsed:0}}
function frame(ms){const dt=min(.05,(ms-clock)/1000);clock=ms;
if(anim){let a=anim;a.elapsed+=dt;let r=cl(a.elapsed/a.duration,0,1),f=r*r*(3-2*r);for(let j=0;j<5;j++)cam[j]=a.from[j]+f*(a.goal[j]-a.from[j]);dirty=true;if(r>=1){anim=null;a.end?.()}}
else if(pressed.size||stickX||stickY)move(dt);
if(door!==doorTarget){door+=cl(doorTarget-door,-dt/3.2,dt/3.2);dirty=true}
if(ready&&dirty){render();dirty=false}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
function pick(px,py){
let [x,y,z,a,b]=cam,u=(2*px/innerWidth-1)/lx,v=(1-2*py/innerHeight)/ly;
let dx=cos(a)*u+sin(a)*(cos(b)-v*sin(b)),dy=sin(b)+v*cos(b),dz=-sin(a)*u+cos(a)*(cos(b)-v*sin(b));
for(let i=0;i<12;i++){let s=side(i),r=(1.995+(y-.17)*.24/1.8-s*x)/(s*dx-dy*.24/1.8);if(r>0&&abs(z+dz*r-Z(i))<1.61&&y+dy*r>=.16&&y+dy*r<=1.98)return i}
if(dz<-.001){
 const t=(-3.59-z)/dz,hitX=abs(x+t*dx),hitY=y+t*dy;
 const pad=cl(19*t*2/(ly*innerHeight),.22,.48);
 if(t>0&&abs(hitX-2.98)<pad&&abs(hitY-1.45)<pad)return 12;
}
return -1}
function inspect(i){
release();hint.hidden=true;if(selected<0)returnTo=cam.slice();selected=i;K.hidden=true;P.hidden=false;let s=side(i),mobile=innerWidth<=850;
let d=cl(max(lx*1.65/(mobile?.85:.59),ly*1.02/(mobile?.47:.8)),1.95,3.65);
let offset=mobile?0:.38*d/lx;
let goal=[s*(2.1-d),1.28,Z(i)-s*offset,s*pi/2,-.2/d-(mobile?Math.atan(.47/ly):0)];
tween(goal,cl(.85+abs(goal[2]-cam[2])*.085,.85,2.8));
let [name,type,origin,desc]=data[i];$('#sku').textContent='Sample / AS–'+String(i+1).padStart(3,'0');$('#name').textContent=$('#caption').textContent=name;$('#desc').textContent=desc;
sw($('#zoom .swatch'),i);
$('#spec').innerHTML=[['Material',type],['Origin',origin],['Dimensions','320 × 180 cm'],['Thickness','3 cm'],['Finish',i===2||i===11?'Honed':'Polished'],['Availability',i%4===2?'On request':'In stock']].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('');P.scrollTop=0;const request='Please send a quote for '+name+' ('+type+', '+origin+'), 320 × 180 cm, 3 cm thick. Please confirm availability and pricing for a similar slab.\r\n\r\nProject location: \r\nQuantity: \r\nContact name: ';
$('#quote').href='mailto:info@arminastone.com?subject='+encodeURIComponent('Quote request — '+name)+'&body='+encodeURIComponent(request)}
function closePanel(){P.hidden=K.hidden=true;if(selected>=0){selected=-1;tween(returnTo,cl(.84+abs(returnTo[2]-cam[2])*.08,.84,2.65));returnTo=null}}
function catalog(){release();hint.hidden=true;K.hidden=false;$('#grid').replaceChildren();data.forEach(([name],i)=>{let el=document.createElement('button');el.innerHTML='<div class="swatch"></div>'+name;sw(el.firstChild,i);el.onclick=()=>inspect(i);$('#grid').append(el)})}
$('#collection').onclick=catalog;$('#detail').onclick=()=>$('#zoom').showModal();document.querySelectorAll('.close').forEach(b=>b.onclick=closePanel);
$('#fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
$('#home').onclick=$('#mobile-home').onclick=()=>{P.hidden=K.hidden=true;selected=-1;release();hint.hidden=true;tween(start(),1.65)};
for(const key of ['left','up','down','right']){
 const b=$('#'+key);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(e.pointerId,key)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>pressed.delete(e.pointerId);
 b.oncontextmenu=e=>e.preventDefault();
}
function updateJoystick(e){
 const rect=joystick.getBoundingClientRect();
 const radius=(rect.width-36)/2;
 const x=e.clientX-rect.left-rect.width/2;
 const y=e.clientY-rect.top-rect.height/2;
 const distance=Math.hypot(x,y);
 const visualScale=radius/max(radius,distance);
 joystick.style.setProperty('--stick-x',x*visualScale+'px');
 joystick.style.setProperty('--stick-y',y*visualScale+'px');
 const deadZone=radius*.15;
 const strength=cl((distance-deadZone)/(radius-deadZone),0,1);
 stickX=x*strength/max(1,distance);
 stickY=y*strength/max(1,distance);
}
joystick.onpointerdown=e=>{
 if(e.button!==0||stickPointer!==null||anim||selected>=0||!K.hidden||$('#zoom').open)return;
 e.preventDefault();
 stickPointer=e.pointerId;
 joystick.setPointerCapture(e.pointerId);
 hint.hidden=true;
 updateJoystick(e);
};
joystick.onpointermove=e=>{if(e.pointerId===stickPointer)updateJoystick(e)};
joystick.onpointerup=joystick.onpointercancel=joystick.onlostpointercapture=e=>{
 if(e.pointerId===stickPointer)resetJoystick();
};
joystick.oncontextmenu=e=>e.preventDefault();
C.onpointerdown=e=>{if(selected>=0||!K.hidden){closePanel();return}if(anim)return;C.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cam[3],cam[4]];hint.hidden=true};
C.onpointermove=e=>{if(!drag){let hit=pick(e.clientX,e.clientY);C.style.cursor=hit>=0?'pointer':'grab';
if(hit===12){hint.hidden=false;hint.textContent=doorTarget?'Close loading door':'Open loading door'}
else if(hint.textContent.includes('loading door'))hint.hidden=true;return}
cam[3]=drag[2]+(drag[0]-e.clientX)*3.6/innerWidth;cam[4]=cl(drag[3]+(e.clientY-drag[1])*2.1/innerHeight,-.82,.82);dirty=true};
C.onpointerup=e=>{if(!drag)return;if(Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<7){let i=pick(e.clientX,e.clientY);if(i===12){if(cam[2]>=dockThreshold)doorTarget=1-doorTarget;hint.hidden=true}else if(i>=0)inspect(i)}drag=null};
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
