(() => {
'use strict';
const $=id=>document.getElementById(id), canvas=$('world');
const mobileLayout=window.matchMedia('(max-width: 720px), (pointer: coarse) and (max-width: 1024px)');
const partsToggle=$('toggleParts'),garageContent=$('garageContent');
partsToggle.addEventListener('click',()=>{
 const expanded=partsToggle.getAttribute('aria-expanded')==='true';
 garageContent.hidden=expanded;
 partsToggle.setAttribute('aria-expanded',String(!expanded));
 partsToggle.textContent=expanded?'Mostrar peças ↓':'Ocultar peças ↑';
});
mobileLayout.addEventListener('change',()=>{
 if(!mobileLayout.matches){garageContent.hidden=false;partsToggle.setAttribute('aria-expanded','true');partsToggle.textContent='Ocultar peças ↑';}
});
const rotateButton=$('rotateScreen'),orientationHelp=$('orientationHelp');
let orientationTimer=0,openedFullscreen=false;
function orientationNotice(message){
 orientationHelp.textContent=message;orientationHelp.hidden=false;
 clearTimeout(orientationTimer);orientationTimer=setTimeout(()=>{orientationHelp.hidden=true;},6500);
}
function syncOrientationButton(){
 const landscape=window.innerWidth>window.innerHeight;
 const active=Boolean(document.fullscreenElement && openedFullscreen);
 rotateButton.setAttribute('aria-pressed',String(active));
 rotateButton.textContent=active?'↔ Sair da tela cheia':'↔ Horizontal';
 rotateButton.setAttribute('aria-label',active?'Sair da tela cheia':'Jogar na horizontal');
 if(landscape)orientationHelp.hidden=true;
}
rotateButton.addEventListener('click',async()=>{
 if(document.fullscreenElement && openedFullscreen){
   try{screen.orientation?.unlock?.();await document.exitFullscreen();}catch(_){}
   openedFullscreen=false;syncOrientationButton();return;
 }
 try{
   if(!document.documentElement.requestFullscreen)throw Error('fullscreen');
   await document.documentElement.requestFullscreen();
   openedFullscreen=true;
   if(!screen.orientation?.lock)throw Error('orientation');
   await screen.orientation.lock('landscape');
 }catch(_){
   orientationNotice('Gire o celular para a horizontal. Se necessário, ative a rotação automática nas configurações do aparelho.');
 }
 syncOrientationButton();
});
document.addEventListener('fullscreenchange',()=>{
 if(!document.fullscreenElement && openedFullscreen){try{screen.orientation?.unlock?.();}catch(_){}openedFullscreen=false;}
 syncOrientationButton();
});
window.addEventListener('resize',syncOrientationButton);
let gl; try{gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'default'});}catch(_){}
if(!gl){$('error').hidden=false;$('garage').hidden=true;$('orbit').hidden=true;return;}
const vs='attribute vec3 p,n; uniform mat4 model,view,proj; varying vec3 normal,world; varying float depth; void main(){vec4 w=model*vec4(p,1.0);mat3 m=mat3(model); normal=normalize(m[0]*n.x/dot(m[0],m[0])+m[1]*n.y/dot(m[1],m[1])+m[2]*n.z/dot(m[2],m[2]));world=w.xyz;vec4 v=view*w;depth=-v.z;gl_Position=proj*v;}';
const fs='precision mediump float;uniform vec3 color,eye,sky;uniform float glow;varying vec3 normal,world;varying float depth;void main(){vec3 n=normalize(normal),v=normalize(eye-world),l=normalize(vec3(-.48,.85,.55));float d=max(dot(n,l),0.0);float s=pow(max(dot(reflect(-l,n),v),0.0),42.0);float rim=pow(1.0-max(dot(n,v),0.0),3.0);float fill=max(dot(n,normalize(vec3(.7,.3,-.6))),0.0);vec3 c=color*(.36+.62*d+.19*fill)+vec3(1.0,.91,.77)*s*.40+vec3(.22,.42,.53)*rim*.23;c=mix(c,color*1.15,glow);gl_FragColor=vec4(mix(c,sky,smoothstep(38.0,100.0,depth)*.92),1.0);}';
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
let prog;
try{prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));}catch(e){$('error').hidden=false;$('garage').hidden=true;$('orbit').hidden=true;return;}
gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
const loc={p:gl.getAttribLocation(prog,'p'),n:gl.getAttribLocation(prog,'n')};
for(const k of ['model','view','proj','color','eye','sky','glow'])loc[k]=gl.getUniformLocation(prog,k);
const I=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
function trans(x,y,z){let m=I();m[12]=x;m[13]=y;m[14]=z;return m;}
function scale(x,y,z){let m=I();m[0]=x;m[5]=y;m[10]=z;return m;}
function ry(a){let m=I(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m;}
function rx(a){let m=I(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m;}
function rz(a){let m=I(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m;}
function model(x,y,z,w,h,d,ax=0,ay=0,az=0){return mul(trans(x,y,z),mul(ry(ay),mul(rx(ax),mul(rz(az),scale(w,h,d)))));}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l);};
function look(e,t){let z=norm(sub(e,t)),x=norm(cross([0,1,0],z)),y=cross(z,x),m=I();m[0]=x[0];m[1]=y[0];m[2]=z[0];m[4]=x[1];m[5]=y[1];m[6]=z[1];m[8]=x[2];m[9]=y[2];m[10]=z[2];m[12]=-dot(x,e);m[13]=-dot(y,e);m[14]=-dot(z,e);return m;}
function perspective(f,aspect,n,far){let m=new Float32Array(16),q=1/Math.tan(f/2);m[0]=q/aspect;m[5]=q;m[10]=(far+n)/(n-far);m[11]=-1;m[14]=2*far*n/(n-far);return m;}
const meshes={};
function mesh(name,v){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);meshes[name]={b,n:v.length/6};}
function cube(){let v=[],p=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
for(let q of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]){let n=norm(cross(sub(p[q[1]],p[q[0]]),sub(p[q[2]],p[q[0]])));for(let i of [0,1,2,0,2,3])v.push(...p[q[i]],...n);}mesh('box',v);}
function ball(){let v=[],N=14,M=9;function pt(i,j){let a=i*2*Math.PI/N,b=j*Math.PI/M,n=[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)];return [...n.map(x=>x*.5),...n];}for(let j=0;j<M;j++)for(let i=0;i<N;i++)for(let q of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])v.push(...pt(...q));mesh('ball',v);}
function cylinder(cone=false){let v=[],N=18;for(let i=0;i<N;i++){let a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N,pa=[Math.cos(a)*.5,-.5,Math.sin(a)*.5],pb=[Math.cos(b)*.5,-.5,Math.sin(b)*.5],qa=cone?[0,.5,0]:[pa[0],.5,pa[2]],qb=cone?[0,.5,0]:[pb[0],.5,pb[2]],na=norm([Math.cos(a),cone ? 0.5 : 0,Math.sin(a)]),nb=norm([Math.cos(b),cone ? 0.5 : 0,Math.sin(b)]);for(let [p,n] of [[pa,na],[qa,na],[qb,nb],[pa,na],[qb,nb],[pb,nb],[pa,[0,-1,0]],[pb,[0,-1,0]],[[0,-.5,0],[0,-1,0]]])v.push(...p,...n);if(!cone)for(let p of [qa,qb,[0,.5,0]])v.push(...p,0,1,0);}mesh(cone?'cone':'cyl',v);}
function ring(){let v=[],N=28,M=6;function pt(i,j){let a=i*2*Math.PI/N,b=j*2*Math.PI/M,c=Math.cos(b),s=Math.sin(b),r=.42+.08*c;return [r*Math.cos(a),.08*s,r*Math.sin(a),c*Math.cos(a),s,c*Math.sin(a)];}for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(let q of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])v.push(...pt(...q));mesh('ring',v);}
// Rounded panels with smooth bevels and flat centers.
function roundedBox(){
 let v=[],r=.14,coords=[-.5,-.46,-.40,-.5+r,.5-r,.40,.46,.5];
 for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){
  let u=(axis+1)%3,w=(axis+2)%3;
  function vertex(i,j){
   let p=[0,0,0];p[axis]=sign*.5;p[u]=coords[i];p[w]=coords[j];
   let q=p.map(n=>Math.max(-.5+r,Math.min(.5-r,n)));
   let n=norm(sub(p,q));return [...q.map((a,k)=>a+n[k]*r),...n];
  }
  for(let i=0;i<coords.length-1;i++)for(let j=0;j<coords.length-1;j++)
   for(let [a,b] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])v.push(...vertex(a,b));
 }
 mesh('panel',v);
}
// Smooth formed shells, with a wider crown and a tapered lower edge.
function formedShell(name,profile){
 const N=32,rows=profile.map(([y,w,d,z=0])=>Array.from({length:N},(_,i)=>{
  let a=i*2*Math.PI/N,c=Math.cos(a),s=Math.sin(a);
  const curve=v=>Math.sign(v)*Math.pow(Math.abs(v),.66);
  return [w*.5*curve(c),y,d*.5*curve(s)+z];
 }));
 let vertices=[];
 function vertex(j,i){
  i=(i+N)%N;
  let p=rows[j][i],around=sub(rows[j][(i+1)%N],rows[j][(i+N-1)%N]);
  let up=sub(rows[Math.min(j+1,rows.length-1)][i],rows[Math.max(j-1,0)][i]);
  let n=norm(cross(up,around));
  if(n[0]*p[0]+n[2]*p[2]<0)n=n.map(v=>-v);
  return [...p,...n];
 }
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++)
  for(let [r,k] of [[j,i],[j+1,i],[j+1,i+1],[j,i],[j+1,i+1],[j,i+1]])vertices.push(...vertex(r,k));
 for(let j of [0,rows.length-1]){
  let normal=j===0?[0,-1,0]:[0,1,0],center=[0,profile[j][0],profile[j][3]||0];
  for(let i=0;i<N;i++)for(let p of [center,rows[j][i],rows[j][(i+1)%N]])vertices.push(...p,...normal);
 }
 mesh(name,vertices);
}
cube();ball();cylinder();cylinder(true);ring();roundedBox();
formedShell('helmet',[[-.50,.72,.73],[-.44,.87,.88],[-.28,.97,.98],[-.02,1,1],[.22,.97,.97],[.39,.84,.83],[.48,.59,.59],[.50,.38,.38]]);
formedShell('hull',[[-.50,.70,.72],[-.42,.83,.84],[-.20,.95,.94],[.14,1,1],[.36,.95,.95],[.48,.80,.81],[.50,.68,.70]]);
const colors=new Map();function rgb(s){if(!colors.has(s)){let h=s.slice(1);colors.set(s,new Float32Array([0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)));}return colors.get(s);}
let lastMesh='';
function draw(shape,color,m,glow=0){let g=meshes[shape];if(lastMesh!==shape){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.enableVertexAttribArray(loc.p);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(loc.n);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,24,12);lastMesh=shape;}gl.uniformMatrix4fv(loc.model,false,m);gl.uniform3fv(loc.color,rgb(color));gl.uniform1f(loc.glow,glow);gl.drawArrays(gl.TRIANGLES,0,g.n);}
function obj(shape,c,x,y,z,w,h,d,ax=0,ay=0,az=0,glow=0){draw(shape,c,model(x,y,z,w,h,d,ax,ay,az),glow);}
const B=(c,x,y,z,w,h,d,ay=0,g=0)=>obj('box',c,x,y,z,w,h,d,0,ay,0,g);
const S=(c,x,y,z,w,h,d,g=0)=>obj('ball',c,x,y,z,w,h,d,0,0,0,g);
const C=(c,x,y,z,w,h,d,g=0)=>obj('cyl',c,x,y,z,w,h,d,0,0,0,g);
const palettes={mint:
 {shell:'#48b9ab',light:'#a0e6d3',dark:'#237986',accent:'#ffcb62'},
 orange:{shell:'#ef854a',light:'#ffd193',dark:'#a34e40',accent:'#65e3e0'},
 purple:{shell:'#9472d1',light:'#d8c3ff',dark:'#544885',accent:'#ffd267'}
};
const options={
 drive:[['wheels','🛞','Rodas'],['tracks','⚙️','Esteiras']],
 body:[['light','🧱','Leve'],['armor','🛡️','Blindado']],
 sensor:[['camera','📷','Câmera'],['radar','📡','Radar']],
 tool:[['claw','🦾','Garra'],['tray','📦','Bandeja']],
 suspension:[['rigid','','Fixa'],['spring','','Com molas']],
 power:[['standard','','Compacta'],['extended','','Reforçada']],
 antenna:[['beacon','','Sinalizador'],['twin','','Duas antenas']],
 paint:[['mint','🟢','Verde-água'],['orange','🟠','Laranja'],['purple','🟣','Roxo']]
};
// Ícones vetoriais locais para as peças da bancada.
const partArt={
 wheels:'<circle cx="20" cy="20" r="16" fill="#233c50" stroke="#9fc3cf" stroke-width="2.5"/><circle cx="20" cy="20" r="11" fill="#56778a" stroke="#b8d7db" stroke-width="2"/><path d="M20 10v20M10 20h20m-17-7 14 14m0-14L13 27" stroke="#d6ebe7" stroke-width="2.5" stroke-linecap="round"/><circle cx="20" cy="20" r="4" fill="#ffc86c" stroke="#304759" stroke-width="1.5"/><path d="m14 5 2 4m8-4-1 4m11 6-4 2m3 9-4-2m-15 11 2-4m8 4-1-4M5 15l4 2m-4 8 4-1" stroke="#87aab7" stroke-width="2" stroke-linecap="round"/>',
 tracks:'<rect x="3" y="9" width="34" height="23" rx="11" fill="#263e51" stroke="#a9ccd4" stroke-width="2"/><rect x="7" y="13" width="26" height="15" rx="7" fill="#587b8b"/><g fill="#ffc76c" stroke="#30495b" stroke-width="1.5"><circle cx="12" cy="20.5" r="4"/><circle cx="20" cy="20.5" r="4"/><circle cx="28" cy="20.5" r="4"/></g><path d="M12 10v3m8-4v3m8-2v3m-16 16v3m8-3v3m8-4v3" stroke="#a9ccd4" stroke-width="2"/>',
 light:'<path d="m5 14 15-8 15 8-15 9z" fill="#a5e3d4" stroke="#385970" stroke-width="2"/><path d="M5 14v13l15 8 15-8V14l-15 9z" fill="#4b9caa" stroke="#385970" stroke-width="2"/><path d="M20 23v12" stroke="#385970" stroke-width="2"/>',
 armor:'<path d="m20 3 14 5v12c0 8-7 13-14 17C13 33 6 28 6 20V8z" fill="#7198ae" stroke="#c5dce4" stroke-width="2"/><path d="m20 9 9 3v8c0 5-4 9-9 12-5-3-9-7-9-12v-8z" fill="#33556b"/><path d="m15 20 4 4 7-9" fill="none" stroke="#ffcf70" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
 camera:'<rect x="4" y="11" width="32" height="23" rx="5" fill="#56798a" stroke="#bfd9e0" stroke-width="2"/><path d="m10 11 3-5h12l4 5" fill="#83b4bf" stroke="#385970" stroke-width="2"/><circle cx="20" cy="22" r="8" fill="#203c52" stroke="#a6dce2" stroke-width="2"/><circle cx="20" cy="22" r="4" fill="#63e3e1"/>',
 radar:'<path d="M20 22v11m-9 2h18" stroke="#bcd9e0" stroke-width="3" stroke-linecap="round"/><path d="M7 15q12 21 25 0z" fill="#6eaaba" stroke="#c4e0e3" stroke-width="2"/><path d="m19 21 5-11m-4-2q4-5 9-2m-8 8q7-8 14-4" fill="none" stroke="#ffd071" stroke-width="2.5" stroke-linecap="round"/>',
 claw:'<path d="M20 4v10m-6 3 6-4 6 4-6 6z" fill="#72a7b8" stroke="#b8d9e1" stroke-width="2.5" stroke-linecap="round"/><path d="m14 18-7 7 3 9 6-5m10-11 7 7-3 9-6-5" fill="none" stroke="#ffc86c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 tray:'<path d="m4 18 16-8 16 8-16 9z" fill="#ffce74" stroke="#b77b45" stroke-width="2"/><path d="M4 18v6l16 9 16-9v-6l-16 9z" fill="#a57045" stroke="#e9b76a" stroke-width="2"/><path d="m10 18 10-5 10 5-10 6z" fill="#d89b53"/>',
 mint:'<circle cx="20" cy="20" r="14" fill="#48b9ab" stroke="#b0efe0" stroke-width="2.5"/><path d="M12 16q3-6 10-7" fill="none" stroke="#d7fff1" stroke-width="3" stroke-linecap="round"/>',
 orange:'<circle cx="20" cy="20" r="14" fill="#ef854a" stroke="#ffd193" stroke-width="2.5"/><path d="M12 16q3-6 10-7" fill="none" stroke="#ffe1bd" stroke-width="3" stroke-linecap="round"/>',
 purple:'<circle cx="20" cy="20" r="14" fill="#9472d1" stroke="#d8c3ff" stroke-width="2.5"/><path d="M12 16q3-6 10-7" fill="none" stroke="#f0e4ff" stroke-width="3" stroke-linecap="round"/>'
};
partArt.rigid=partArt.light;partArt.spring='<path d="M13 5h14M13 35h14M20 6v28" stroke="#accbd5" stroke-width="3"/><path d="m13 10 14 5-14 5 14 5-14 5" fill="none" stroke="#ffc86c" stroke-width="3" stroke-linejoin="round"/>';
partArt.standard='<rect x="8" y="9" width="24" height="25" rx="5" fill="#5e899a" stroke="#bcd9e0" stroke-width="2"/><path d="M16 6h8v4" fill="#ffc86c"/><path d="m22 14-8 10h6l-2 7 9-12h-6z" fill="#ffcf70"/>';
partArt.extended=partArt.standard+'<path d="M5 15v14m30-14v14" stroke="#ffc86c" stroke-width="3" stroke-linecap="round"/>';
partArt.beacon=partArt.radar;partArt.twin='<path d="m13 33 1-21m13 21-2-23" stroke="#bcd9e0" stroke-width="3"/><g fill="#ffc86c"><circle cx="14" cy="10" r="5"/><circle cx="25" cy="8" r="5"/></g>';
const build={drive:'wheels',body:'light',sensor:'camera',tool:'claw',suspension:'rigid',power:'standard',antenna:'beacon',paint:'mint'};
const treadTravel=[0,0],wheelTravel=[0,0];

let previewMotion=true;
let tab='drive',changed='',changedAt=-100,mode='garage',level=0,orbit=-.42,drag=null,clock=0,last=0,viewWide=false;
const audioGame=window.OficinaAudio;
const stages=[
 {name:'Vale das Bobinas',sky:'#8cc9e1',floor:'#548f86',tile:'#71a69a',metal:'#315b69',trim:'#ffc76a',glow:'#62f0de',cells:[[-13,20],[13,39],[-8,56]],goal:[0,75]},
 {name:'Fábrica Suspensa',sky:'#a5b8df',floor:'#546c91',tile:'#667da1',metal:'#394969',trim:'#ffab6d',glow:'#82e1ff',cells:[[-12,17],[11,38],[-9,59]],goal:[0,75]},
 {name:'Núcleo Neon',sky:'#726ca7',floor:'#514b78',tile:'#675e91',metal:'#38375d',trim:'#ffd470',glow:'#9bffcc',cells:[[-12,24],[13,44],[-11,63]],goal:[0,75]}
];
function colorVec(h){return rgb(h);}
function robot(x,y,z,angle,scaleFactor=1,assembling=false){
 const p=palettes[build.paint],root=mul(trans(x,y,z),mul(ry(angle),scale(scaleFactor,scaleFactor,scaleFactor)));
 function part(shape,col,a,b,c,w,h,d,ax=0,ay=0,az=0,g=0,key=''){
   let lift=0;if(assembling&&changed===key){let t=Math.max(0,Math.min(1,(clock-changedAt)/.65));lift=(1-t)*(1-t)*.95;}
   draw(shape,col,mul(root,model(a,b+lift,c,w,h,d,ax,ay,az)),g);
 }
 const P=part, dark='#25384b',rubber='#273949',metal='#7797a5',white='#dcebe5';
 // Cylindrical links between mechanical joints, in the robot's local space.
 function link(col,a,b,diam,key='body'){
  let axis=norm(sub(b,a)),u=norm(cross(Math.abs(axis[1])>.9?[1,0,0]:[0,1,0],axis)),v=cross(u,axis);
  let m=I(),len=Math.hypot(...sub(b,a)),mid=a.map((x,i)=>(x+b[i])*.5);
  for(let i=0;i<3;i++){m[i]=u[i]*diam;m[4+i]=axis[i]*len;m[8+i]=v[i]*diam;m[12+i]=mid[i];}
  let lift=assembling&&changed===key?Math.pow(1-Math.max(0,Math.min(1,(clock-changedAt)/.65)),2)*.95:0;
  m[13]+=lift;draw('cyl',col,mul(root,m));
 }

 // Each tread travels around the two sprockets on a closed stadium path.
 if(build.drive==='tracks'){
   const half=.40,r=.225,cy=.30,L=4*half+2*Math.PI*r;
   function trackPoint(distance){
    let t=((distance%L)+L)%L;
    if(t<2*half)return [half-t,cy-r,0,-1];
    t-=2*half;
    if(t<Math.PI*r){let a=t/r;return [-half-r*Math.sin(a),cy-r*Math.cos(a),Math.sin(a),-Math.cos(a)];}
    t-=Math.PI*r;
    if(t<2*half)return [-half+t,cy+r,0,1];
    t-=2*half;let a=t/r;return [half+r*Math.sin(a),cy+r*Math.cos(a),-Math.sin(a),Math.cos(a)];
   }
   for(let side of [-1,1]){
     const si=side<0?0:1,xx=side*.72,phase=treadTravel[si];
     P('panel',rubber,xx,.30,0,.31,.39,.86,0,0,0,0,'drive');
     for(let j of [-1,0,1]){
       let zz=j*.39,diam=j===0?.29:.39,rot=phase/(diam/2);
       P('cyl',metal,side*.88,.30,zz,diam,.075,diam,0,0,Math.PI/2,0,'drive');
       P('cyl',p.dark,side*.925,.30,zz,diam*.72,.035,diam*.72,0,0,Math.PI/2,0,'drive');
       for(let k=0;k<4;k++){
         let a=rot+k*Math.PI/2;
         P('ball',white,side*.95,.30+Math.cos(a)*diam*.23,zz+Math.sin(a)*diam*.23,.035,.055,.055,0,0,0,0,'drive');
       }
       P('cyl',p.accent,side*.96,.30,zz,.095,.04,.095,0,0,Math.PI/2,0,'drive');
     }
     const N=22;
     for(let j=0;j<N;j++){
       let [zz,yy,dy,dz]=trackPoint(j*L/N+phase),a=Math.atan2(-dy,dz);
       P('box','#34495a',xx,yy,zz,.37,.075,L/N*.85,a,0,0,0,'drive');
       P('box','#637888',xx,yy,zz,.32,.088,L/N*.29,a,0,0,0,'drive');
     }
   }
 }else for(let side of [-1,1])for(let end of [-1,1]){
   let rot=wheelTravel[side<0?0:1]/.235;
   P('cyl',rubber,side*.69,.29,end*.37,.47,.24,.47,0,0,Math.PI/2,0,'drive');
   P('cyl',p.dark,side*.83,.29,end*.37,.31,.045,.31,0,0,Math.PI/2,0,'drive');
   for(let k=0;k<5;k++){let a=rot+k*Math.PI*2/5;
    P('ball',metal,side*.86,.29+Math.cos(a)*.105,end*.37+Math.sin(a)*.105,.045,.065,.065,0,0,0,0,'drive');}
   P('cyl',p.accent,side*.87,.29,end*.37,.13,.05,.13,0,0,Math.PI/2,0,'drive');
 }
 P('panel',dark,0,.61,0,1.28,.25,.92,0,0,0,0,'body');
 P('hull',p.shell,0,.98,0,1.15,.73,.86,0,0,0,0,'paint');
 P('box',dark,0,1.00,.425,.47,.24,.10,0,0,0,0,'body');
 for(let j=-1;j<=1;j++)P('ball',j===0?p.accent:p.light,j*.13,1.01,.49,.085,.085,.045,0,0,0,.6,'body');
 if(build.body==='armor')for(let side of [-1,1]){
   P('box',p.dark,side*.53,.98,0,.22,.51,.71,0,0,0,0,'body');
   for(let yy of [.80,1.17])P('ball',p.accent,side*.55,yy,.38,.10,.10,.055,0,0,0,0,'body');
 }
 P('cyl',metal,0,1.34,0,.22,.18,.22,0,0,0,0,'body');
 P('helmet',p.shell,0,1.65,0,1.12,.69,.84,0,0,0,0,'paint');
 P('ball',p.dark,0,1.66,.345,1.00,.51,.27,0,0,0,0,'body');
 P('ball',dark,0,1.67,.39,.91,.42,.21,0,0,0,0,'body');
 // A soft brow and small cheek lights frame the visor.
 P('panel',p.light,0,1.90,.29,.70,.065,.20,0,0,0,0,'body');
 const blink=Math.max(.10,Math.min(1,Math.abs(((clock+1.3)%5.4)-2.7)/.095));
 for(let side of [-1,1]){
   P('cyl',metal,side*.19,1.69,.464,.235,.055,.235,Math.PI/2,0,0,0,'body');
   P('ring',p.accent,side*.19,1.69,.50,.24,.7,.24,Math.PI/2,0,0,.15,'body');
   P('ball',p.light,side*.19,1.69,.50,.17,.22*blink,.09,0,0,0,.7,'body');
   P('ball','#ffffff',side*.19-.025,1.69+.06*blink,.55,.045,.05*blink,.03,0,0,0,.7,'body');
   P('cyl',p.dark,side*.55,1.65,0,.30,.12,.30,0,0,Math.PI/2,0,'body');
   P('cyl',p.accent,side*.62,1.65,0,.19,.05,.19,0,0,Math.PI/2,0,'body');
 }
 // Rear service hatch, vents, fasteners and removable power pack.
 // Rear running lights, recessed seams and grab handles.
 for(let side of [-1,1]){
  P('panel',dark,side*.46,.96,-.41,.15,.38,.14,0,0,0,0,'body');
  P('panel',p.accent,side*.46,1.04,-.49,.09,.13,.045,0,0,0,.55,'body');
  P('panel',metal,side*.38,1.36,-.14,.12,.09,.31,0,0,0,0,'body');
  for(let j=0;j<3;j++)P('box',p.dark,side*.566,.88+j*.105,-.10,.025,.035,.35,0,0,0,0,'body');
 }
 P('panel',p.dark,0,1.00,-.43,.68,.49,.13,0,0,0,0,'body');
 P('panel',dark,0,1.00,-.505,.48,.32,.045,0,0,0,0,'power');
 for(let j=-2;j<=2;j++)P('box',metal,j*.078,1.01,-.535,.035,.19,.025,0,0,0,0,'power');
 for(let side of [-1,1]){
  for(let yy of [.81,1.21])P('ball',white,side*.29,yy,-.51,.065,.065,.035,0,0,0,0,'body');
  P('panel',p.dark,side*.38,1.63,-.38,.11,.28,.09,0,0,0,0,'body');
 }
 P('panel',p.dark,0,1.63,-.405,.48,.27,.045,0,0,0,0,'body');
 for(let j=-1;j<=1;j++)P('box',metal,j*.105,1.63,-.435,.04,.16,.025,0,0,0,0,'body');
 let bw=build.power==='extended'?.82:.53;
 P('panel',p.accent,0,.72,-.42,bw,.16,.27,0,0,0,0,'power');
 if(build.antenna==='beacon'){
  P('cyl',metal,0,2.06,0,.065,.25,.065,0,0,0,0,'antenna');
  P('ball',p.accent,0,2.21,0,.16,.16,.16,0,0,0,.5,'antenna');
 }else for(let side of [-1,1]){
  P('cyl',metal,side*.28,2.10,-.13,.055,.37,.055,0,0,-side*.15,0,'antenna');
  P('ball',p.accent,side*.31,2.29,-.13,.13,.13,.13,0,0,0,.5,'antenna');
 }
 if(build.suspension==='rigid')for(let side of [-1,1])for(let zz of [-.32,.32]){
  P('panel',metal,side*.57,.53,zz,.16,.30,.18,0,0,0,0,'suspension');
  P('cyl',p.accent,side*.67,.53,zz,.10,.04,.10,0,0,Math.PI/2,0,'suspension');
 }
 if(build.suspension==='spring')for(let side of [-1,1])for(let zz of [-.32,.32]){
  P('cyl',metal,side*.58,.54,zz,.10,.35,.10,0,0,0,0,'suspension');
  for(let j=0;j<4;j++)P('ring',p.accent,side*.58,.42+j*.07,zz,.18,.26,.18,0,0,0,0,'suspension');
 }
 if(build.sensor==='camera'){
   P('box',dark,.44,1.98,.20,.24,.19,.22,0,0,0,0,'sensor');
   P('cyl','#63e9ed',.44,1.98,.32,.13,.07,.13,Math.PI/2,0,0,.8,'sensor');
 }else{
   P('cyl',metal,.44,2.05,.12,.07,.34,.07,0,0,0,0,'sensor');
   P('ball',p.accent,.44,2.25,.12,.31,.15,.31,0,0,0,.3,'sensor');
   P('ring',p.light,.44,2.30,.12,.34,.24,.34,0,0,0,.6,'sensor');
 }
 // Recessed battery latch and braided hydraulic lines.
 P('panel',metal,0,1.22,-.50,.26,.065,.09,0,0,0,0,'power');
 P('panel',p.accent,0,1.22,-.555,.12,.045,.035,0,0,0,0,'power');
 for(let side of [-1,1]){
  link(dark,[side*.53,1.28,-.27],[side*.62,1.10,-.39],.075);
  link(dark,[side*.62,1.10,-.39],[side*.56,.76,-.39],.075);
  P('cyl',metal,side*.57,.80,-.39,.105,.12,.105,0,0,0,0,'body');
  P('panel',p.dark,side*.53,1.65,0,.13,.35,.39,0,0,0,0,'body');
  P('cyl',metal,side*.625,1.65,0,.13,.04,.13,0,0,Math.PI/2,0,'body');
 }
 // Curved helmet side trim and small rear lamps.
 for(let side of [-1,1]){
  P('ball',p.light,side*.44,1.48,.26,.12,.065,.13,0,0,0,.35,'body');
  P('panel',p.accent,side*.40,1.81,-.34,.11,.08,.09,0,0,0,.35,'body');
  P('ball',p.light,side*.37,1.87,-.26,.14,.075,.14,0,0,0,0,'body');
 }
 // Layered helmet rim, rear ribs and service-panel fasteners.
 P('panel',p.light,0,1.965,.01,.60,.055,.46,0,0,0,0,'body');
 P('panel',p.dark,0,1.68,-.41,.64,.36,.075,0,0,0,0,'body');
 for(let j=-2;j<=2;j++)P('panel',metal,j*.105,1.68,-.458,.047,.20,.045,0,0,0,0,'body');
 for(let side of [-1,1]){
  for(let yy of [1.53,1.82])P('cyl',white,side*.37,yy,-.43,.064,.035,.064,Math.PI/2,0,0,0,'body');
  // Shoulder bearing, upper arm, elbow joint and telescopic forearm.
  P('cyl',dark,side*.63,1.12,0,.32,.23,.32,0,0,Math.PI/2,0,'body');
  P('cyl',p.accent,side*.76,1.12,0,.19,.055,.19,0,0,Math.PI/2,0,'body');
  link(p.shell,[side*.68,1.08,0],[side*.84,.90,.04],.18);
  P('cyl',dark,side*.84,.90,.04,.19,.20,.19,0,0,Math.PI/2,0,'body');
  P('cyl',metal,side*.95,.90,.04,.10,.04,.10,0,0,Math.PI/2,0,'body');
  link(metal,[side*.84,.88,.04],[side*.89,.72,.10],.115);
  P('panel',p.dark,side*.89,.73,.10,.20,.14,.20,0,0,0,0,'body');
  // Rear shoulder caps and inset chassis bolts.
  P('panel',p.light,side*.44,1.30,-.27,.17,.09,.23,0,0,0,0,'body');
  for(let yy of [.76,1.19])P('cyl',metal,side*.48,yy,-.45,.075,.04,.075,Math.PI/2,0,0,0,'body');
 }
 if(build.tool==='claw'){
   P('cyl',dark,.89,.72,.10,.17,.20,.17,0,0,0,0,'tool');
   for(let side of [-1,1]){
     P('box',p.accent,.90+side*.11,.61,.12,.085,.22,.11,0,0,side*.35,0,'tool');
     P('box',metal,.90+side*.12,.49,.12,.08,.08,.12,0,0,0,0,'tool');
   }
 }else{
   P('box',p.accent,.91,.65,.18,.43,.08,.48,0,0,0,0,'tool');
   P('box',metal,1.10,.71,.18,.05,.12,.48,0,0,0,0,'tool');
 }
}
let scenery=[],solids=[],cells=[],sweeps=[],pads=[],seed=1;
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function put(shape,c,x,y,z,w,h,d,ax=0,ay=0,az=0,g=0){
 scenery.push({shape,c,m:model(x,y,z,w,h,d,ax,ay,az),x,z,r:Math.max(w,d)*.7,g});
}
function pb(c,x,y,z,w,h,d,ay=0,g=0){put('box',c,x,y,z,w,h,d,0,ay,0,g);}
function ps(c,x,y,z,w,h,d,g=0){put('ball',c,x,y,z,w,h,d,0,0,0,g);}
function obstacle(x,z,w,d,h,c){solids.push({x,z,w,d,h});pb(c,x,h/2,z,w,h,d);pb('#a3b7bb',x,h+.04,z,w*.96,.08,d*.96);for(let s of [-1,1])pb('#ffc662',x+s*w*.33,h*.56,z+d*.505,.15,h*.74,.04);}
const gaps=[{lo:22,hi:30,x:-11,w:5},{lo:46,hi:54,x:11,w:5},{lo:62,hi:70,x:-7,w:5}];
let pulseGates=[],safeSpot={x:0,z:3};
function inGap(z){return level===1?gaps.find(g=>z>g.lo&&z<g.hi):null;}
function hasFloor(x,z){let g=inGap(z);return !g||Math.abs(x-g.x)<=g.w/2;}
function gateOpen(i){return Math.sin(clock*1.65+i*2.1)>.08;}
function makeLevel(n){
 level=n;seed=127+n*473;scenery=[];solids=[];sweeps=[];pads=[];pulseGates=[];
 const s=stages[n];cells=s.cells.map(([x,z])=>({x,z,taken:false}));
 // The suspended factory has genuine gaps in its floor.
 if(n===1){
  pb('#354963',0,-6.4,40,66,.45,96);
  let start=-8;
  function slab(x1,x2,z1,z2){
   if(x2<=x1||z2<=z1)return;
   pb(s.floor,(x1+x2)/2,-.26,(z1+z2)/2,x2-x1,.5,z2-z1);
   for(let x=x1+2;x<x2-1;x+=4)for(let z=z1+2;z<z2-1;z+=4)
    pb(s.tile,x,.005,z,Math.min(3.88,x2-x),.025,Math.min(3.88,z2-z));
  }
  for(let g of gaps){
   slab(-33,33,start,g.lo);slab(g.x-g.w/2,g.x+g.w/2,g.lo,g.hi);
   for(let side of [-1,1]){
    pb(s.metal,g.x+side*(g.w/2-.12),-.43,(g.lo+g.hi)/2,.23,.75,g.hi-g.lo);
    pb(s.trim,g.x+side*(g.w/2-.12),.05,(g.lo+g.hi)/2,.14,.07,g.hi-g.lo,0,.3);
    for(let z=g.lo+.6;z<g.hi;z+=1.4){
     pb(s.glow,g.x+side*(g.w/2-.18),.11,z,.20,.10,.38,0,.65);
     pb(s.metal,g.x+side*(g.w/2-.18),-2.8,z,.18,4.8,.22);
    }
   }
   for(let z=g.lo+.5;z<g.hi;z+=1.0)pb(s.trim,g.x,.035,z,2.5,.035,.10,0,.15);
   start=g.hi;
  }
  slab(-33,33,start,88);
 }else{
  pb(s.floor,0,-.27,40,66,.5,96);
  for(let x=-28;x<=28;x+=4)for(let z=-4;z<=84;z+=4){
   if(n===0?(Math.round(x/4)+Math.round(z/4))%2===0:true)
    pb(s.tile,x,-.005,z,3.94,.025,3.94);
  }
 }
 for(let side of [-1,1]){
  pb(s.metal,side*31,.5,40,1.1,1,92);
  pb(s.glow,side*30.42,1.08,40,.12,.12,92,0,.6);
 }
 if(n===0){
  // Vale das Bobinas: slalom between coils and staggered barriers.
  for(let z=0;z<82;z+=8)for(let side of [-1,1]){
   let x=side*(22+random()*2),h=2.5+random()*2;
   put('cyl',s.metal,x,h/2,z,2.1,h,2.1);
   for(let y=.5;y<h;y+=.42)put('ring',s.trim,x,y,z,2.8,.72,2.8,0,0,0,.18);
   ps(s.glow,x,h+.15,z,.8,.5,.8,.6);
  }
  for(let a of [[-8,10,3,2.5,1.7],[8,12,3,2.5,1.7],[-5,28,3,2,1.8],[6,31,3,2.5,1.8],[-5,48,3,2.6,1.6],[6,63,3,2.6,2]])
   obstacle(...a,s.metal);
  for(let [x,z] of [[-10,17],[10,35],[-9,51],[9,68]])obstacle(x,z,7,.7,.75,s.trim);
  for(let [x,z] of [[0,24],[0,44],[0,62]]){
   sweeps.push({x,z});put('cyl',s.metal,x,.20,z,1.2,.4,1.2);put('cyl',s.trim,x,.42,z,.6,.1,.6);
  }
 }else if(n===1){
  // Cranes, suspended trusses and narrow bridges.
  for(let side of [-1,1])for(let z=0;z<82;z+=12){
   let x=side*25;
   pb(s.metal,x,3.4,z,.75,6.8,.75);
   pb(s.trim,x-side*3.2,6.7,z,7,.45,.85);
   pb(s.metal,x-side*6.1,5.5,z,.13,2.4,.13);
   pb(s.tile,x-side*6.1,4.2,z,1.8,.8,1.8);
   ps(s.glow,x-side*6.1,4.7,z,.7,.3,.7,.6);
  }
  for(let z of [12,38,59,76]){
   for(let x of [-19,19]){pb(s.metal,x,3,z,.8,6,.9);pb(s.trim,x,.18,z,1.7,.36,1.7);}
   pb(s.metal,0,6,z,39,.65,.9);pb(s.glow,0,5.64,z,35,.09,.55,0,.7);
  }
  for(let [x,z] of [[-18,17],[18,37],[0,59]])obstacle(x,z,2.4,2.4,1.35,s.metal);
 }else{
  // Neon core: wall openings alternate sides and are protected by timed gates.
  for(let z of [19,39,58]){
   let cx=z===39?11:-11,half=3.4;
   for(let [a,b] of [[-29,cx-half],[cx+half,29]]){
    let x=(a+b)/2,w=b-a;
    obstacle(x,z,w,1.1,2.2,s.metal);
    for(let xx=a+.6;xx<b;xx+=1.5)pb(s.glow,xx,1.2,z-.57,.65,.12,.07,0,.65);
   }
   pulseGates.push({x:cx,z,w:half*2,d:1.1});
   for(let x of [cx-half,cx+half]){put('cyl',s.trim,x,1.35,z,.45,2.7,.45);ps(s.glow,x,2.8,z,.6,.6,.6,.7);}
  }
  for(let side of [-1,1])for(let z=4;z<82;z+=10){
   let x=side*25;
   put('cyl',s.metal,x,.4,z,3,.8,3);
   put('cone',s.glow,x,3,z,1.7,4.5,1.7,0,0,0,.45);
   for(let y of [1.5,2.5,3.5])put('ring',s.trim,x,y,z,2.3,.65,2.3,0,0,0,.6);
  }
 }
 for(let z=0;z<=80;z+=4)for(let x of [-28,28])pb(s.trim,x,.08,z,.36,.12,2.3);
 // Floor arrows identify the route to the next bridge or gate.
 function floorArrow(x,z){
  pb(s.trim,x,.047,z,.14,.035,1.0,0,.22);
  put('box',s.trim,x-.21,.05,z+.35,.13,.035,.53,0,-.70,0,.22);
  put('box',s.trim,x+.21,.05,z+.35,.13,.035,.53,0,.70,0,.22);
 }
 if(n===1)for(let g of gaps)for(let z of [g.lo-5,g.lo-3])floorArrow(g.x,z);
 if(n===2)for(let g of pulseGates)for(let z of [g.z-5,g.z-3])floorArrow(g.x,z);
 if(n===0)for(let [x,z] of [[-4,15],[4,32],[-4,48],[4,64]])floorArrow(x,z);
 const padList=n===0?[[0,13],[8,34],[-8,52],[0,68]]:n===1?[[-11,19],[11,43],[-7,59],[0,74]]:[[0,10],[-11,30],[11,49],[0,70]];
 for(let [x,z] of padList){
  pads.push({x,z,readyAt:0});pb(s.metal,x,.045,z,2.8,.09,2.2);pb(s.trim,x,.10,z,2.55,.045,1.95,0,.25);
  for(let j=-1;j<=1;j++)put('box',s.glow,x+j*.62,.14,z,.16,.045,.85,0,0,0,.7);
 }
 for(let cell of cells){put('cyl',s.metal,cell.x,.10,cell.z,2.3,.2,2.3);put('ring',s.trim,cell.x,.24,cell.z,2.05,.65,2.05,0,0,0,.5);}
 const [gx,gz]=s.goal;
 put('cyl',s.metal,gx,.12,gz,6,.24,6);
 for(let x of [-3,3]){pb(s.metal,x,2.6,gz,.7,5.2,1.1);pb(s.trim,x,2.8,gz+.58,.22,4,.12,0,.5);}
 pb(s.metal,0,5.2,gz,6.7,.7,1.1);pb(s.glow,0,5.2,gz+.59,5.3,.17,.12,0,.8);
}
function garageScene(){
 const steel='#25465b',panel='#36677a',light='#68dfd5',gold='#f7bc62';
 B('#274b5f',0,-.23,0,40,.4,38);
 for(let x=-12;x<=12;x+=3)for(let z=-12;z<=12;z+=3)B((x+z)%6===0?'#315b6a':'#2c5164',x,-.015,z,2.96,.035,2.96);
 B(steel,0,3,-7,30,6,.5);
 for(let x=-12;x<=12;x+=3){
   B(panel,x,2.8,-6.65,2.75,4.8,.18);
   B(light,x,4.8,-6.52,2.2,.10,.08,0,.8);
   B(steel,x,1.2,-6.48,2.1,.12,.08);
 }
 for(let x of [-5,5]){
   B(steel,x,1.0,-2,.5,2,.65);B(gold,x,2.5,-2,.35,1.2,.45);
   B(light,x,3.2,-2,.65,.2,.7,0,.8);
 }
 C('#203d50',0,.12,0,5.8,.24,4.9);
 C('#527c88',0,.27,0,5.45,.12,4.6);
 C('#385f71',0,.35,0,5.12,.10,4.3);
 obj('ring',gold,0,.42,0,4.65,.8,3.85,0,0,0,.45);
 for(let j=0;j<12;j++){let a=j*Math.PI/6;C(light,Math.cos(a)*2.26,.43,Math.sin(a)*1.88,.11,.05,.11,.7);}
 // Workbench trays and spare components
 for(let side of [-1,1]){
   B(steel,side*3.65,.53,0,1.35,1.05,2.2);
   B(panel,side*3.65,1.08,0,1.55,.16,2.35);
   for(let z of [-.65,0,.65]){C(gold,side*3.65,1.22,z,.24,.16,.24);C('#708c97',side*3.65,1.32,z,.12,.05,.12);}
 }
}
const player={x:0,z:3,y:0,angle:0,v:0,vy:0,stamina:1,boost:false};
const keys=new Set(),particles=[];
let hits=0,noticeUntil=0,impactUntil=0,gateNotice=0,dialogKind='',boostTap=0;
function beep(f=500,d=.09){if(audioGame)audioGame.effect(f,d);}
function notice(text,seconds=2.3){$('message').textContent=text;noticeUntil=clock+seconds;}
function burst(x,y,z,c,count=16){for(let i=0;i<count;i++){let a=Math.random()*Math.PI*2,v=1+Math.random()*3;particles.push({x,y,z,vx:Math.cos(a)*v,vy:1+Math.random()*3,vz:Math.sin(a)*v,c,life:.45+Math.random()*.55});}if(particles.length>200)particles.splice(0,particles.length-200);}
function resetPlayer(){safeSpot={x:0,z:3};treadTravel.fill(0);wheelTravel.fill(0);Object.assign(player,{x:0,z:3,y:0,angle:0,v:0,vy:0,stamina:1,boost:false});keys.clear();particles.length=0;hits=0;impactUntil=0;gateNotice=0;boostTap=0;}
const missionTips=[
 'Desvie das bobinas e pule os braços giratórios.',
 'Atravesse as pontes estreitas. Se cair, volte à última plataforma segura.',
 'Espere os portões de energia abrirem e alterne entre as passagens.'
];
function showMissionTip(){$('missionHelp').textContent=missionTips[Number($('mission').value)];}
$('mission').addEventListener('change',showMissionTip);showMissionTip();
function launch(){
 makeLevel(level);resetPlayer();mode='play';dialogKind='';$('garage').hidden=true;$('orbit').hidden=true;$('hud').hidden=false;$('dialog').hidden=true;
 $('levelName').textContent='Expedição '+(level+1)+' · '+stages[level].name;
 $('objective').textContent='Recupere as 3 células de energia';updateHud();
 notice(missionTips[level],4);beep(660,.14);
}
function garage(){
 mode='garage';keys.clear();document.querySelectorAll('[data-key].held').forEach(b=>b.classList.remove('held'));player.boost=false;boostTap=0;particles.length=0;dialogKind='';$('garage').hidden=false;$('orbit').hidden=false;$('hud').hidden=true;$('dialog').hidden=true;orbit=-.42;showMissionTip();
}
function dialog(kind,title,body,action){
 mode=kind;dialogKind=kind;keys.clear();player.boost=false;$('dialogTitle').textContent=title;$('dialogText').textContent=body;$('continue').textContent=action;$('dialog').hidden=false;
}
function pause(){if(mode==='play')dialog('pause','Expedição pausada','Seu explorador está esperando na ilha.','Continuar');else if(mode==='pause')resume();}
function resume(){mode='play';$('dialog').hidden=true;keys.clear();last=0;}
$('launch').onclick=()=>{level=Number($('mission').value);launch();};
$('pause').onclick=pause;$('return').onclick=garage;$('backToWorkshop').onclick=garage;
$('continue').onclick=()=>{if(dialogKind==='pause')resume();else if(dialogKind==='win'){if(level<2){level++;$('mission').value=String(level);showMissionTip();launch();}else garage();}};
$('view').onclick=()=>{viewWide=!viewWide;notice(viewWide?'Câmera aberta':'Câmera próxima');};
function audioLabels(){
 if(!audioGame)return;
 $('sound').textContent=audioGame.fx?'🔊 Efeitos':'🔇 Efeitos';
 $('sound').setAttribute('aria-pressed',String(audioGame.fx));
 $('sound').setAttribute('aria-label','Efeitos sonoros '+(audioGame.fx?'ligados':'desligados'));
 $('music').textContent=audioGame.music?'♫ Música ligada':'♫ Música desligada';
 $('music').setAttribute('aria-pressed',String(audioGame.music));
 $('music').setAttribute('aria-label','Música '+(audioGame.music?'ligada':'desligada'));
}
$('sound').onclick=()=>{if(audioGame){audioGame.setFx(!audioGame.fx);audioLabels();if(audioGame.fx)beep(720);}};
$('music').onclick=()=>{if(audioGame){audioGame.setMusic(!audioGame.music);audioLabels();}};
audioLabels();
const partHelp={
 drive:'Rodas ou esteiras para movimentar o explorador.',
 body:'Escolha a estrutura externa do robô.',
 sensor:'Escolha a peça de observação.',
 tool:'Escolha como carregar os objetos.',
 suspension:'As molas ajudam o robô a saltar um pouco mais alto.',
 power:'A bateria reforçada faz o turbo durar mais.',
 antenna:'Escolha um sinalizador ou duas antenas.',
 paint:'Escolha a cor das peças externas.'
};
function renderParts(){
 $('partHelp').textContent=partHelp[tab];
 $('parts').replaceChildren();
 for(let [value,icon,label] of options[tab]){
   let b=document.createElement('button');b.className=build[tab]===value?'active':'';b.setAttribute('aria-pressed',String(build[tab]===value));
   let i=document.createElement('span');i.className='part-icon';i.setAttribute('aria-hidden','true');i.innerHTML='<svg viewBox="0 0 40 40" focusable="false">'+partArt[value]+'</svg>';b.append(i,document.createTextNode(label));
   b.onclick=()=>{if(build[tab]!==value){build[tab]=value;changed=tab;changedAt=clock;beep(520,.07);$('installed').textContent='Peça instalada · '+label;}renderParts();};
   $('parts').append(b);
 }
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(a=>a.classList.toggle('active',a===b));renderParts();});
renderParts();
$('previewMotion').onclick=()=>{previewMotion=!previewMotion;$('previewMotion').textContent=previewMotion?'Pausar movimento':'Testar movimento';$('previewMotion').setAttribute('aria-pressed',String(previewMotion));};
const binds={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'forward',KeyW:'forward',ArrowDown:'back',KeyS:'back',ShiftLeft:'boost',ShiftRight:'boost'};
function jump(){if(mode==='play'&&player.y>=0&&player.y<.015&&player.vy<=0&&hasFloor(player.x,player.z)){player.vy=build.suspension==='spring'?9.1:8.5;if(audioGame)audioGame.jump();burst(player.x,.18,player.z,'#a9e8d5',5);}}
function boost(){if(mode==='play'&&player.stamina>.12){boostTap=.8;beep(300,.09);}}
window.addEventListener('keydown',e=>{
 if(e.target instanceof HTMLSelectElement||e.target instanceof HTMLButtonElement&&mode==='garage')return;
 if(mode==='play'&&(binds[e.code]||e.code==='Space'||e.code==='KeyP'||e.code==='KeyV'))e.preventDefault();
 if(e.repeat){if(mode==='play'&&binds[e.code])keys.add(binds[e.code]);return;}
 if(e.code==='KeyP'||e.code==='Escape'){pause();return;}
 if(mode!=='play')return;
 if(binds[e.code])keys.add(binds[e.code]);
 if(e.code==='Space')jump();
 if(e.code==='KeyV'){$('view').click();}
});
window.addEventListener('keyup',e=>{if(binds[e.code])keys.delete(binds[e.code]);});
window.addEventListener('blur',()=>{keys.clear();if(mode==='play')pause();});
document.querySelectorAll('[data-key]').forEach(b=>{
 const key=b.dataset.key;
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(key);b.classList.add('held');});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{keys.delete(key);b.classList.remove('held');});
});
document.querySelectorAll('[data-action]').forEach(b=>{
 const act=()=>b.dataset.action==='jump'?jump():boost();
 b.addEventListener('pointerdown',e=>{e.preventDefault();act();});
 b.addEventListener('click',e=>{if(e.detail===0)act();});
});
canvas.addEventListener('pointerdown',e=>{if(mode==='garage'){drag=e.clientX;canvas.setPointerCapture(e.pointerId);}});
canvas.addEventListener('pointermove',e=>{if(drag!==null&&mode==='garage'){orbit+=(e.clientX-drag)*.012;drag=e.clientX;}});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>{drag=null;});
function sweepAngle(i){return clock*(1.15+i*.14)+i*1.8;}
function segmentDistance(px,pz,ax,az,bx,bz){
 let dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz)));
 return Math.hypot(px-ax-t*dx,pz-az-t*dz);
}
function blocked(x,z,y){
 if(x< -29||x>29||z< -3||z>81)return true;
 for(let o of solids)if(y<o.h-.03&&Math.abs(x-o.x)<o.w/2+.38&&Math.abs(z-o.z)<o.d/2+.38)return true;
 for(let i=0;i<pulseGates.length;i++){let g=pulseGates[i];if(!gateOpen(i)&&y<1.8&&Math.abs(x-g.x)<g.w/2+.3&&Math.abs(z-g.z)<g.d/2+.35)return true;}
 for(let i=0;i<sweeps.length;i++){let o=sweeps[i],a=sweepAngle(i),dx=Math.cos(a)*3.4,dz=Math.sin(a)*3.4;
  if(y<.85&&segmentDistance(x,z,o.x-dx,o.z-dz,o.x+dx,o.z+dz)<.65)return true;
 }
 return false;
}
function update(dt){
 if(mode!=='play')return;
 let turn=(keys.has('left')?1:0)-(keys.has('right')?1:0),throttle=(keys.has('forward')?1:0)-(keys.has('back')?1:0);
 let turbo=(keys.has('boost')||boostTap>0)&&player.stamina>.015&&throttle>0;
 if(turbo&&!player.boost&&audioGame)audioGame.turbo();
 boostTap=Math.max(0,boostTap-dt);player.boost=turbo;
 const capacity=build.power==='extended'?1.35:1;
 player.stamina=Math.max(0,Math.min(1,player.stamina+(turbo?-.34/capacity:.16)*dt));
 const top=turbo?11:5.5,desired=throttle*(throttle<0?2.8:top);
 player.v+=(desired-player.v)*Math.min(1,dt*(throttle?4.2:6));
 const oldX=player.x,oldZ=player.z,oldAngle=player.angle;
 player.angle+=turn*dt*(1.9+Math.min(1,Math.abs(player.v)/5)*.5);
 const oldY=player.y;player.vy-=20*dt;player.y+=player.vy*dt;
 let nx=player.x+Math.sin(player.angle)*player.v*dt,nz=player.z+Math.cos(player.angle)*player.v*dt;
 if(!blocked(nx,nz,player.y)){player.x=nx;player.z=nz;}
 else{
   if(!blocked(nx,player.z,player.y))player.x=nx;
   if(!blocked(player.x,nz,player.y))player.z=nz;
   player.v*=-.18;
   if(clock>impactUntil){impactUntil=clock+.65;hits++;beep(180,.08);burst(player.x,.4,player.z,'#ffc86a',8);notice('Obstáculo! Pule ou contorne.',1.4);}
 }
 // Integrate actual displacement, including differential steering and collisions.
 let travel=(player.x-oldX)*Math.sin(player.angle)+(player.z-oldZ)*Math.cos(player.angle);
 let yaw=player.angle-oldAngle;
 for(let i=0;i<2;i++){
  let side=i===0?-1:1,amount=travel-side*.72*yaw;
  treadTravel[i]+=amount;wheelTravel[i]+=amount;
 }
 if(hasFloor(player.x,player.z)&&oldY>=-.06&&player.y<=0&&player.vy<=0){player.y=0;player.vy=0;}
 if(player.y===0&&!inGap(player.z))safeSpot={x:player.x,z:player.z};
 if(player.y< -3){
  Object.assign(player,{x:safeSpot.x,z:safeSpot.z,y:0,vy:0,v:0});
  burst(player.x,.3,player.z,'#82e1ff',12);notice('Voltou à plataforma segura. Procure a ponte!',2.5);
 }
 for(let pad of pads)if(clock>pad.readyAt&&Math.hypot(player.x-pad.x,player.z-pad.z)<1.15&&player.y<.08&&Math.abs(player.v)>1){
   pad.readyAt=clock+3;player.vy=build.suspension==='spring'?10.5:9.8;player.stamina=Math.min(1,player.stamina+.38);
   burst(pad.x,.25,pad.z,stages[level].glow,14);beep(620,.12);notice('Mola de impulso! Turbo recarregado.',1.6);
 }
 for(let cell of cells)if(!cell.taken&&Math.hypot(player.x-cell.x,player.z-cell.z)<1.65&&player.y<2.5){
   cell.taken=true;let n=cells.filter(c=>c.taken).length;burst(cell.x,1.2,cell.z,stages[level].glow,25);beep(720+n*110,.15);
   notice(n===3?'Energia completa! Siga para o portal.':'Célula '+n+' de 3 recuperada!',2.7);updateHud();
 }
 let [gx,gz]=stages[level].goal;
 if(Math.hypot(player.x-gx,player.z-gz)<2.5&&player.y<1){
   if(cells.every(c=>c.taken)){
     burst(gx,2,gz,stages[level].glow,55);beep(980,.3);
     try{localStorage.setItem('miauBitOficina3d'+level,'done');}catch(_){}
     dialog('win','Portal ativado!', 'Expedição '+stages[level].name+' concluída. As três células voltaram ao núcleo.',level<2?'Próxima expedição →':'Concluir expedições');
   }else if(clock>gateNotice){gateNotice=clock+3;notice('O portal precisa das três células de energia.');}
 }
 if((turbo||Math.abs(player.v)>2)&&Math.random()<dt*(turbo?95:15)){
   let f=Math.sin(player.angle),c=Math.cos(player.angle);
   particles.push({x:player.x-f*.7+(Math.random()-.5)*.4,y:player.y+.22,z:player.z-c*.7,vx:-f*(turbo?3:1),vy:.3+Math.random(),vz:-c*(turbo?3:1),c:turbo?'#6af7eb':'#b0d6c3',life:turbo ? 0.4 : 0.24});
 }
 updateHud();
}
function updateHud(){
 let count=cells.filter(c=>c.taken).length;
 $('energy').textContent='Células '+count+'/3 · Turbo '+Math.round(player.stamina*100)+'%';
 $('charge').style.width=(player.stamina*100)+'%';
 $('objective').textContent=count===3?'Alcance o portal de saída':'Recupere as células de energia';
 let targets=cells.filter(c=>!c.taken),target=targets.length?targets.reduce((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)<Math.hypot(b.x-player.x,b.z-player.z)?a:b):{x:stages[level].goal[0],z:stages[level].goal[1]};
 let dx=target.x-player.x,dz=target.z-player.z,turn=Math.atan2(dx,dz)-player.angle;
 $('arrow').style.transform='rotate('+(-turn)+'rad)';
 $('distance').textContent=(targets.length?'Célula':'Portal')+' a '+Math.round(Math.hypot(dx,dz))+' m';
}
function updateParticles(dt){
 for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue;}
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=5*dt;}
}
function drawArena(){
 const s=stages[level],px=player.x,pz=player.z;
 for(let o of scenery){
   if(Math.hypot(o.x-px,o.z-pz)>52+o.r)continue;
   draw(o.shape,o.c,o.m,o.g);
 }
 // Timed energy gates are visible only while closed.
 for(let i=0;i<pulseGates.length;i++){
  let g=pulseGates[i],open=gateOpen(i);
  if(!open){
   for(let y=.28;y<1.85;y+=.28)B(s.glow,g.x,y,g.z,g.w,.045,.075,0,.85);
   for(let x=g.x-g.w/2+.3;x<g.x+g.w/2;x+=.65)B(s.trim,x,.95,g.z,.035,1.7,.06,0,.65);
  }
  for(let side of [-1,1])S(open?'#75f4b8':'#ff875f',g.x+side*g.w/2,2.9,g.z,.32,.32,.32,.9);
 }
 // Rotating arms sweep the route. Their position matches the collision geometry.
 for(let i=0;i<sweeps.length;i++){
   let q=sweeps[i],a=sweepAngle(i),ca=Math.cos(a),sa=Math.sin(a);
   C(s.metal,q.x,.43,q.z,.65,.35,.65);
   B(s.trim,q.x,.68,q.z,7,.22,.27,-a);
   for(let k of [-3,-2,-1,1,2,3])B(s.metal,q.x+ca*k,.81,q.z+sa*k,.27,.06,.29,-a);
   S(s.glow,q.x,.82,q.z,.38,.24,.38,.7);
 }
 for(let cell of cells)if(!cell.taken){
   let bob=Math.sin(clock*2.6+cell.z)*.15,cy=1.18+bob;
   obj('cyl',s.trim,cell.x,cy,cell.z,.65,1.04,.65,0,clock*.5,0,.3);
   obj('cyl',s.glow,cell.x,cy+.55,cell.z,.38,.17,.38,0,0,0,.8);
   obj('ring',s.glow,cell.x,cy,cell.z,1.2,.8,1.2,Math.PI/2,clock*.45,0,.7);
   obj('ring',s.trim,cell.x,.42,cell.z,1.8,.7,1.8,0,0,0,.4);
   for(let j=0;j<3;j++){let h=2.3+((clock*.6+j*.9)%2.7);S(s.glow,cell.x+Math.sin(clock+j)*.15,h,cell.z,.12,.12,.12,.8);}
 }
 let [gx,gz]=s.goal,ready=cells.every(c=>c.taken),portal=ready?s.glow:'#e3a663';
 obj('ring',portal,gx,2.65,gz,5.6,1.6,5.6,Math.PI/2,0,0,.7);
 obj('ring',s.trim,gx,2.65,gz,4.9,1,4.9,Math.PI/2,0,0,.35);
 if(ready){
   for(let j=0;j<8;j++){let a=clock*1.8+j*Math.PI/4;S(s.glow,gx+Math.cos(a)*1.55,2.65+Math.sin(a)*1.55,gz,.20,.20,.20,.9);}
 }else{
   for(let j=-1;j<=1;j++)B('#f3b967',gx+j*.8,2.65,gz,.13,2.6,.12,0,.4);
 }
 // Small autonomous lights travel along the sides of the factory.
 for(let j=0;j<3;j++){
   let x=(j%2?-1:1)*(18+Math.sin(clock*.65+j)*1.6),z=12+j*22+Math.sin(clock*.5+j)*2,y=3.5+Math.sin(clock*1.7+j)*.35;
   S(s.metal,x,y,z,.75,.37,.63);S(s.glow,x,y-.12,z+.20,.27,.15,.14,.7);
   obj('ring',s.trim,x,y,z,.94,.5,.94,0,0,0,.35);
 }
 // Soft contact shadow and the moving explorer.
 C('#3c6268',player.x,.042,player.z,1.55,.025,1.12);
 robot(player.x,player.y+.055,player.z,player.angle);
 if(player.boost){
   let f=Math.sin(player.angle),c=Math.cos(player.angle);
   for(let side of [-1,1])for(let j=1;j<=3;j++)
     S(j===1?'#adfff0':'#5bd7ed',player.x-f*(.7+j*.32)+c*side*.39,player.y+.32,player.z-c*(.7+j*.32)-f*side*.39,.19-j*.025,.19-j*.025,.28,.9);
 }
 for(let p of particles){if(p.life<=0)continue;let k=Math.min(.22,p.life*.28);S(p.c,p.x,p.y,p.z,k,k,k,.8);}
}
const radar=$('radar'),rc=radar.getContext('2d');
function radarDraw(){
 if(!rc)return;
 let w=radar.width,h=radar.height;
 const X=x=>(31-x)/62*w,Y=z=>h-(z+4)/87*h;
 rc.clearRect(0,0,w,h);rc.fillStyle='#122b43';rc.fillRect(0,0,w,h);
 rc.strokeStyle='#345970';rc.lineWidth=1;
 for(let z=0;z<=80;z+=8){rc.beginPath();rc.moveTo(0,Y(z));rc.lineTo(w,Y(z));rc.stroke();}
 rc.fillStyle='#618491';
 for(let o of solids)rc.fillRect(X(o.x+o.w/2),Y(o.z+o.d/2),o.w/62*w,o.d/87*h);
 if(level===1)for(let g of gaps){rc.fillStyle='#293449';rc.fillRect(0,Y(g.hi),w,(g.hi-g.lo)/87*h);rc.fillStyle='#94dcd7';rc.fillRect(X(g.x+g.w/2),Y(g.hi),g.w/62*w,(g.hi-g.lo)/87*h);}
 for(let g of pulseGates){rc.fillStyle='#ffce71';rc.fillRect(X(g.x+g.w/2),Y(g.z+.5),g.w/62*w,Math.max(2,h/87));}
 for(let o of sweeps){rc.fillStyle='#e6ad60';rc.beginPath();rc.arc(X(o.x),Y(o.z),3,0,Math.PI*2);rc.fill();}
 for(let c of cells)if(!c.taken){rc.fillStyle='#76f5df';rc.beginPath();rc.arc(X(c.x),Y(c.z),5,0,Math.PI*2);rc.fill();}
 let [gx,gz]=stages[level].goal;rc.strokeStyle='#ffcf71';rc.lineWidth=3;rc.strokeRect(X(gx)-5,Y(gz)-5,10,10);
 rc.save();rc.translate(X(player.x),Y(player.z));rc.rotate(-player.angle);rc.fillStyle='#fff';rc.beginPath();rc.moveTo(0,-7);rc.lineTo(5,6);rc.lineTo(0,3);rc.lineTo(-5,6);rc.closePath();rc.fill();rc.restore();
}
function render(time){
 clock=time/1000;
 if(audioGame){audioGame.setScene(mode==='play'?'play':mode==='garage'?'garage':'pause');audioGame.motor(mode==='play'?player.v:0,player.boost);}
 let dt=Math.min(.045,last?(time-last)/1000:0);last=time;
 if(mode==='play'){update(dt);updateParticles(dt);}
 else if(mode==='win')updateParticles(dt);
 let d=Math.min(devicePixelRatio||1,1.6),w=Math.max(1,Math.floor(canvas.clientWidth*d)),h=Math.max(1,Math.floor(canvas.clientHeight*d));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 gl.viewport(0,0,w,h);let sky=mode==='garage'?'#79b3c9':stages[level].sky,sv=rgb(sky);
 gl.clearColor(sv[0],sv[1],sv[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let eye,target;
 if(mode==='garage'){
   if(drag===null && previewMotion)orbit+=dt*.085;
   let offset=canvas.clientWidth>800?1.65:0,sa=Math.sin(orbit),ca=Math.cos(orbit);
   eye=[sa*6.4+ca*offset,3.5,ca*6.4-sa*offset];
   target=[ca*offset,1.18,-sa*offset];
 }else{
   let f=Math.sin(player.angle),c=Math.cos(player.angle),dist=viewWide?9:6.1;
   eye=[player.x-f*dist,player.y+(viewWide?5.4:3.3),player.z-c*dist];
   target=[player.x+f*2.1,player.y+1.05,player.z+c*2.1];
 }
 // No celular, desenha a bancada na área livre acima das peças.
 let projectionAspect=w/h;
 if(mode==='garage' && mobileLayout.matches){
   const bounds=canvas.getBoundingClientRect(), panel=$('garage').getBoundingClientRect(), nav=document.querySelector('.top').getBoundingClientRect();
   const landscape=window.innerWidth>window.innerHeight;
   const top=Math.min(bounds.bottom-1,nav.bottom+34);
   const bottom=landscape?bounds.bottom:Math.max(top+1,panel.top-5);
   const pxX=landscape?Math.max(1,Math.floor(w*0.50)):w;
   const pxTop=Math.max(0,Math.min(h-1,Math.floor((top-bounds.top)*h/Math.max(1,bounds.height))));
   const pxBottom=Math.max(pxTop+1,Math.min(h,Math.floor((bottom-bounds.top)*h/Math.max(1,bounds.height))));
   const pxHeight=pxBottom-pxTop;
   gl.viewport(0,h-pxBottom,pxX,pxHeight);
   projectionAspect=pxX/pxHeight;
   // A bancada fica à esquerda quando o painel ocupa a direita.
   if(landscape){
     const sa=Math.sin(orbit),ca=Math.cos(orbit);
     eye=[sa*6.4,3.5,ca*6.4];target=[0,1.18,0];
   }
 }
 gl.uniformMatrix4fv(loc.proj,false,perspective(49*Math.PI/180,projectionAspect,.1,140));
 gl.uniformMatrix4fv(loc.view,false,look(eye,target));gl.uniform3fv(loc.eye,eye);gl.uniform3fv(loc.sky,sv);
 if(mode==='garage'){if(previewMotion)for(let i=0;i<2;i++){treadTravel[i]+=dt*.42;wheelTravel[i]+=dt*.42;}garageScene();C('#294757',0,.43,0,1.6,.025,1.15);robot(0,.45,0,0,1,true);}
 else{drawArena();radarDraw();$('message').style.opacity=clock<noticeUntil?1:0;}
 requestAnimationFrame(render);
}
requestAnimationFrame(render);
})();
