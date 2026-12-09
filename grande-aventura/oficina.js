'use strict';
const $ = id => document.getElementById(id);
const kit = Oficina.settings();
let model = kit.model ?? 0, color = kit.color, rim = kit.rim;
function drawBubbles(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 32, size / 32);
  for (const [cx, cy, radius] of [[11,20,9],[23,8,6],[26,24,4]]) {
    ctx.beginPath();
    ctx.arc(cx,cy,radius,0,2*Math.PI);
    ctx.fillStyle='#a2eafb'; ctx.fill();
    ctx.lineWidth=1.5; ctx.strokeStyle='#236574'; ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx-radius*.3,cy-radius*.3,radius*.25,0,2*Math.PI);
    ctx.fillStyle='white'; ctx.fill();
  }
  ctx.restore();
}
function choices(parent, labels, active, change) {
  $(parent).replaceChildren(...labels.map((label, id) => {
    const b = document.createElement('button');
    b.textContent = label;
    if (parent === 'models' && id === 0) {
      const icon = document.createElement('canvas');
      icon.width = icon.height = 64;
      icon.style.cssText = 'display:inline-block;flex:none;width:1.3em;height:1.3em';
      icon.setAttribute('aria-hidden','true');
      drawBubbles(icon.getContext('2d'),0,0,64);
      b.prepend(icon);
    }
    b.setAttribute('aria-pressed', String(id === active));
    b.onclick = () => { change(id); render(); $(parent).children[id].focus(); };
    return b;
  }));
}
function draw() {
  const c = $('preview').getContext('2d');
  c.clearRect(0,0,670,355);
  function oval(x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
  function panel(points, fill){c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
  oval(348,268,249,15,'#bdd4c8');
  c.lineWidth=6;c.strokeStyle='#314e56';c.beginPath();c.moveTo(383,210);c.lineTo(399,168);c.lineTo(412,160);c.stroke();
  panel([[208,212],[198,138],[220,130],[250,187],[305,192],[307,217]],'#345459');
  if(model===0){oval(187,170,45,42,'#8edfe4');oval(179,154,13,8,'#e1ffff');}
  if(model===1)panel([[139,204],[108,116],[218,184],[257,204]],'#ffc856');
  if(model===2){panel([[181,209],[131,152],[197,176],[241,203]],'#96daaa');oval(150,150,23,23,'#ffe572');}
  panel([[139,186],[244,183],[279,200],[371,201],[410,177],[497,187],[552,215],[543,238],[171,244],[127,224]],Oficina.colors[color]);
  panel([[142,223],[329,229],[550,210],[542,234],[175,244]],'#24515b');
  oval(518,198,15,7,'#fff3a1');
  for(const x of [208,470]){oval(x,236,42,42,'#21383e');oval(x,236,27,27,Oficina.rims[rim]);oval(x,236,10,10,'#39525c');}
  if(model===0) drawBubbles(c,300,187,31);
  else {c.font='36px system-ui';c.fillText(Oficina.models[model].icon,300,211);}
}
function render() {
  const stats = Oficina.stats(), saved = Oficina.settings();
  const allowed = Oficina.available(model,stats,saved.first);
  $('balance').textContent = '⚙️ ' + stats.gears + ' engrenagens';
  function requirement(id) {
    if(stats.phases<10 && id!==2)return 'Largada · '+stats.phases+'/10 fases';
    if(Oficina.available(id,stats,saved.first))return 'Disponível';
    return 'Faltam ' + ((id===2?144:112)-stats.gears) + ' engrenagens';
  }
  $('name').textContent = Oficina.models[model].name;
  $('effect').textContent = 'Turbo · ' + Oficina.models[model].effect;
  choices('models', Oficina.models.map((m,i)=>(i===0?'':m.icon+' ')+m.name+' · '+requirement(i)),model,i=>{model=i;$('feedback').textContent='';});
  choices('colors',['Turquesa','Coral','Lilás'],color,i=>color=i);
  choices('rims',['Ouro','Prata','Menta'],rim,i=>rim=i);
  $('equip').disabled = !allowed;
  $('equip').textContent = allowed?'Usar este kart':requirement(model);
  $('race').hidden = stats.phases<10;
  draw();
}
$('equip').onclick = () => {
  const saved = Oficina.settings();
  if(!Oficina.available(model,Oficina.stats(),saved.first))return;
  // A primeira escolha entre os dois modelos define o presente da largada.
  const first = saved.first ?? String(model===2?0:model);
  const ok = Oficina.save('primeiro',first) && Oficina.save('modelo',model) && Oficina.save('cor',color) && Oficina.save('roda',rim);
  $('feedback').textContent = ok ? Oficina.models[model].name+' pronto para a largada!' : 'O navegador não conseguiu guardar seu kart.';
  render();
};
render();
