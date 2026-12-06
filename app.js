
try{if(self!==top){document.documentElement.style.display="none";top.location=self.location}}catch(e){document.documentElement.style.display="none"}
const URLS="https://hooircbrikwwfosatwoc.supabase.co",KEYS="sb_publishable_5ualZd65JzEY4jQPCRguIA_2lD_QuHe";
const sb=supabase.createClient(URLS,KEYS,{auth:{persistSession:true,autoRefreshToken:true,storage:window.sessionStorage}});
const $=id=>document.getElementById(id);
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let P=null,F={},M={},SES=[],NM={},tm=null,admin=false;
const emptyM=()=>({front:[],back:[],side:[]});
const fdt=d=>d?d.split("-").reverse().join("/"):"sem data";
// ---------- login ----------
$("lb").onclick=async()=>{
 const u=$("lu").value,p=$("lp").value,e=$("le");e.textContent="";
 if(!u||!p){e.textContent="Informe usuário e senha";return}
 $("lb").disabled=true;
 try{
  const r=await fetch(URLS+"/functions/v1/login",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEYS},body:JSON.stringify({username:u,password:p})});
  const j=await r.json();
  if(!r.ok||!j.access_token){e.textContent=j.error||"Usuário ou senha incorretos";$("lb").disabled=false;return}
  await sb.auth.setSession({access_token:j.access_token,refresh_token:j.refresh_token});
  $("lp").value="";await boot();
 }catch(x){e.textContent="Não foi possível falar com o servidor. Abra o app pelo endereço publicado (Netlify), não dentro do Claude, e confira sua internet."}
 $("lb").disabled=false};
$("lp").onkeydown=e=>{if(e.key==="Enter")$("lb").click()};
$("bOut").onclick=async()=>{await sb.auth.signOut();location.reload()};
$("bAdm").onclick=viewAdmin;
async function boot(){
 const{data:{session}}=await sb.auth.getSession();
 if(!session){$("vL").classList.remove("hide");$("vA").classList.add("hide");return}
 const{data:pr}=await sb.from("profiles").select("username,is_admin").eq("user_id",session.user.id).maybeSingle();
 admin=!!(pr&&pr.is_admin);
 $("who").textContent="Olá, "+(pr?pr.username:"fisioterapeuta");
 $("bAdm").classList.toggle("hide",!admin);
 $("vL").classList.add("hide");$("vA").classList.remove("hide");
 viewList();
}
// ---------- lista de pacientes ----------
async function viewList(){
 P=null;const m=$("main");
 m.innerHTML='<div class="card"><h2>Pacientes</h2><div class="g"><div class="w2"><input id="q" placeholder="Buscar paciente"></div></div><div style="display:flex;gap:8px"><input id="nn" maxlength="120" placeholder="Nome do novo paciente" style="margin-top:10px"><button class="btn" id="na" style="white-space:nowrap">+ Novo</button></div><div class="err" id="ne"></div></div><div id="pl"><p class="sub">Carregando...</p></div>';
 const{data,error}=await sb.from("patients").select("id,nome,updated_at").order("updated_at",{ascending:false});
 const draw=()=>{const q=$("q").value.toLowerCase();const l=(data||[]).filter(x=>x.nome.toLowerCase().includes(q));
  $("pl").innerHTML=error?'<p class="err">Não foi possível carregar os pacientes.</p>':l.length?l.map(x=>'<button class="pt" data-id="'+x.id+'"><span>'+esc(x.nome)+'</span><small>'+fdt(x.updated_at.slice(0,10))+'</small></button>').join(""):'<p class="sub">Nenhum paciente encontrado.</p>';
  [].forEach.call($("pl").querySelectorAll("[data-id]"),b=>b.onclick=()=>openP(b.dataset.id))};
 $("q").oninput=draw;draw();
 $("na").onclick=async()=>{const n=$("nn").value.trim();if(!n)return;
  const{data:r,error:e}=await sb.from("patients").insert({nome:n,ficha:{nome:n}}).select("id").single();
  if(e){$("ne").textContent="Não foi possível criar o paciente.";return}openP(r.id)};
}
// ---------- paciente ----------
const SEC=[
["👤","Paciente",[["nome","Nome completo","t",2],["nasc","Nascimento","d"],["tel","Telefone","tel"],["prof","Profissão","t"],["civil","Estado civil","t"],["end","Endereço do atendimento","t",2],["emerg","Contato de emergência","t"],["med","Médico de referência","t"],["dx","Diagnóstico clínico","t",2]]],
["📝","Anamnese",[["queixa","Queixa principal","a",2],["hda","História da moléstia atual","a",2],["tempo","Há quanto tempo tem dor","t"],["dorloc","Local da dor","t"],["circ","Circunstâncias de início","t",2],["eva0","EVA em repouso (0–10)","n"],["eva1","EVA em movimento (0–10)","n"],["prev","Doenças prévias e cirurgias","a",2],["fx","Fraturas, pinos e placas","t"],["fam","Antecedentes familiares","t"],["meds","Medicamentos em uso","a",2],["fisio","Fisioterapia anterior e resultados","t",2],["loc","Locomoção","t"],["ativ","Atividade física","t"],["trab","Postura e movimentos no trabalho","t",2],["queda","Queda nos últimos 12 meses","c",2],["obj","Objetivo do paciente","a",2]]],
["🗺️","Mapa da dor"],
["🏠","Ambiente",[["a1","Espaço adequado para atendimento","c",2],["a2","Piso antiderrapante, sem tapetes soltos","c",2],["a3","Escadas com corrimão","c",2],["a4","Boa iluminação","c",2],["a5","Banheiro com barras de apoio","c",2],["a6","Cuidador presente nos atendimentos","c",2],["risc","Riscos e adaptações sugeridas","a",2]]],
["🩺","Exame físico",[["alt","Altura (m)","t"],["peso","Peso (kg)","t"],["pa","PA (mmHg)","t"],["fc","FC (bpm)","t"],["spo2","SpO₂ (%)","t"],["tug","TUG (s)","t"],["berg","Berg (/56)","t"],["insp","Inspeção","a",2],["palp","Palpação","a",2],["adm","ADM (articulação, lado, valor)","a",2],["forca","Força muscular (0–5)","a",2],["test","Testes especiais","a",2],["sens","Sensibilidade e miótomos","a",2],["compl","Exames complementares","a",2]]],
["🎯","Plano",[["diag","Diagnóstico fisioterapêutico","a",2],["objs","Objetivos (curto, médio e longo prazo)","a",2],["cond","Conduta (músculos, segmentos, articulações)","a",2],["freq","Sessões por semana","n"],["reav","Reavaliação em","d"],["exe","Exercícios domiciliares","a",2],["alta","Critérios de alta","a",2]]],
["📈","Evolução"],
["🔒","Termos",[["ta","Consente tratamento de dados e imagem clínica","c",2],["tad","Data do consentimento","d"],["tb","Autoriza divulgação da imagem (opcional)","c",2],["tb1","Foto","c"],["tb2","Vídeo","c"],["tb3","Rosto identificável","c"],["tbw","Onde pode ser publicado","t"],["tbp","Prazo","s"],["rev","Consentimento revogado","c",2]]]
];
function smooth(p){ // curva fechada suave (Catmull-Rom -> Bezier)
 const n=p.length,t=0.16;let d="M"+p[0][0]+" "+p[0][1];
 for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];
  d+="C"+(b[0]+(c[0]-a[0])*t).toFixed(1)+" "+(b[1]+(c[1]-a[1])*t).toFixed(1)+" "+(c[0]-(e[0]-b[0])*t).toFixed(1)+" "+(c[1]-(e[1]-b[1])*t).toFixed(1)+" "+c[0]+" "+c[1]}
 return d+"Z"}
const mir=a=>a.map(q=>[200-q[0],q[1]]).reverse();
const BODYR=[[107,52],[108,64],[122,70],[140,76],[147,88],[142,104],[136,120],[129,150],[135,186],[138,214],[132,268],[135,306],[126,352],[126,378],[133,396],[112,398],[112,356],[110,312],[108,272],[106,232],[100,200]];
const ARMR=[[146,80],[155,92],[157,116],[154,140],[158,164],[160,190],[165,206],[163,222],[155,224],[150,210],[147,188],[144,164],[141,144],[139,118],[138,98]];
const SIDE=[[94,52],[96,66],[88,80],[86,104],[88,128],[92,150],[90,172],[82,190],[84,206],[88,236],[90,270],[88,310],[92,352],[88,376],[92,392],[130,396],[134,388],[112,380],[110,350],[113,312],[116,272],[118,236],[122,206],[124,188],[122,168],[120,140],[124,116],[120,90],[112,72],[108,62],[106,52]];
const ARMS=[[98,78],[108,84],[112,110],[112,140],[114,170],[116,196],[118,214],[110,218],[104,200],[100,172],[96,142],[93,112],[92,90]];
const FILL='fill="var(--sil)" stroke="var(--silx)" stroke-width="1.5" stroke-linejoin="round"';
const LN='fill="none" stroke="var(--silx)" stroke-width="1" stroke-linecap="round" opacity=".75"';
function sil(v){
 const t='font-size="12" font-weight="700" fill="var(--mu)"';
 if(v==="side")return '<path d="'+smooth(SIDE)+'" '+FILL+'/><ellipse cx="102" cy="30" rx="18" ry="23" '+FILL+'/><ellipse cx="119" cy="33" rx="3.5" ry="5" '+FILL+'/><path d="'+smooth(ARMS)+'" '+FILL+'/><path d="M91 66Q84 100 90 150Q84 176 84 198" '+LN+'/><path d="M118 262q-4 8 0 16M92 300q-4 14 0 30" '+LN+'/>';
 const body=smooth(BODYR.concat(mir(BODYR))),arm1=smooth(ARMR),arm2=smooth(mir(ARMR));
 let h='<path d="'+body+'" '+FILL+'/><path d="'+arm1+'" '+FILL+'/><path d="'+arm2+'" '+FILL+'/><ellipse cx="100" cy="30" rx="19" ry="24" '+FILL+'/>';
 if(v==="back")h+='<path d="M100 66V196" '+LN+' stroke-dasharray="3 3"/><path d="M104 84Q121 82 127 100Q119 118 106 112M96 84Q79 82 73 100Q81 118 94 112" '+LN+'/><path d="M100 64L128 76L100 130L72 76Z" '+LN+'/><path d="M102 188Q118 176 132 192M98 188Q82 176 68 192M104 216Q120 220 134 214M96 216Q80 220 66 214" '+LN+'/><path d="M116 268Q120 272 124 268M84 268Q80 272 76 268" '+LN+'/>';
 else h+='<path d="M102 70Q118 65 134 74M98 70Q82 65 66 74" '+LN+'/><path d="M104 96Q120 110 138 98M96 96Q80 110 62 98" '+LN+'/><path d="M100 108V188M92 124H108M92 140H108M92 156H108" '+LN+'/><circle cx="100" cy="148" r="1.6" fill="var(--silx)"/><path d="M80 178Q92 190 100 200M120 178Q108 190 100 200" '+LN+'/><ellipse cx="120" cy="272" rx="8" ry="7" '+LN+'/><ellipse cx="80" cy="272" rx="8" ry="7" '+LN+'/><path d="M114 214Q117 244 119 262M86 214Q83 244 81 262" '+LN+'/>';
 const l=v==="back"?["E","D"]:["D","E"];
 return h+'<text x="8" y="20" '+t+'>'+l[0]+'</text><text x="186" y="20" '+t+'>'+l[1]+'</text>';
}

// ---------- imagens de corpo opcionais: corpo-frente.png, corpo-costas.png, corpo-lateral.png (também .jpg, .svg, .webp) ----------
const BODYIMG={},VF={front:"frente",back:"costas",side:"lateral"};
function probeBody(v){return new Promise(res=>{const ex=["png","jpg","svg","webp"];let i=0;(function nx(){if(i>=ex.length)return res();const im=new Image(),u="corpo-"+VF[v]+"."+ex[i++];im.onload=()=>{BODYIMG[v]=u;res()};im.onerror=nx;im.src=u})()})}
function body(v){
 if(!BODYIMG[v])return sil(v);
 const t='font-size="12" font-weight="700" fill="#555"',l=v==="back"?["E","D"]:["D","E"];
 return '<rect width="200" height="420" rx="14" fill="#f2f5f4"/><image href="'+BODYIMG[v]+'" x="0" y="0" width="200" height="420" preserveAspectRatio="xMidYMid meet"/>'+(v==="side"?"":'<text x="8" y="20" '+t+'>'+l[0]+'</text><text x="186" y="20" '+t+'>'+l[1]+'</text>');
}
const okC=c=>/^#[0-9a-fA-F]{3,8}$/.test(c)?c:"#e5484d";
const okD=d=>typeof d==="string"&&d.length<60000&&/^[ML0-9. \-]+$/.test(d);
const okW=s=>{const w=+s.w;return w>=1&&w<=12?w:4};
const pth=(s,w)=>!s||!okD(s.d)?"":'<path d="'+esc(s.d)+'" stroke="'+okC(s.c)+'" stroke-width="'+(w||okW(s))+'" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>';
const VN={front:"Frente",back:"Costas",side:"Lateral"};
function mapUI(host,st,cb){
 let v="front",col="#e5484d",w=4,cur=null,pts=[];
 host.innerHTML='<div class="tabs"></div><svg class="body" viewBox="0 0 200 420"></svg><div class="tools"></div><p class="sub" style="text-align:center">Desenhe ou circule onde dói. Sugestão: vermelho = dor, laranja = tensão, azul = formigamento.</p>';
 const tb=host.querySelector(".tabs"),sv=host.querySelector("svg"),tl=host.querySelector(".tools");
 const paint=()=>{
  tb.innerHTML=["front","back","side"].map(k=>'<button data-v="'+k+'" class="'+(k===v?"on":"")+'">'+VN[k]+(st[k].length?" ●":"")+'</button>').join("");
  sv.innerHTML=body(v)+st[v].map(s=>pth(s)).join("");
  tl.innerHTML=["#e5484d","#f08c2e","#3b82f6"].map(c=>'<button class="sw'+(c===col?" on":"")+'" data-c="'+c+'" style="background:'+c+'" aria-label="cor"></button>').join("")+'<button data-w="2.5" class="'+(w===2.5?"on":"")+'">Fino</button><button data-w="4" class="'+(w===4?"on":"")+'">Médio</button><button data-w="7" class="'+(w===7?"on":"")+'">Grosso</button><button data-a="u">↩ Desfazer</button><button data-a="x">Limpar vista</button>'};
 host.onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.v)v=b.dataset.v;if(b.dataset.c)col=b.dataset.c;if(b.dataset.w){w=+b.dataset.w;paint();return}
  if(b.dataset.a==="u")st[v].pop();if(b.dataset.a==="x")st[v]=[];
  if(b.dataset.a)cb();paint()};
 const pt=e=>{const r=sv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*200,(e.clientY-r.top)/r.height*420]};
 const d=()=>"M"+pts.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L");
 sv.addEventListener("pointerdown",e=>{e.preventDefault();sv.setPointerCapture(e.pointerId);pts=[pt(e)];cur=document.createElementNS("http://www.w3.org/2000/svg","path");
  [["stroke",col],["stroke-width",w],["fill","none"],["stroke-linecap","round"],["stroke-linejoin","round"],["opacity",".8"]].forEach(a=>cur.setAttribute(a[0],a[1]));sv.appendChild(cur)});
 sv.addEventListener("pointermove",e=>{if(!cur)return;const p=pt(e),l=pts[pts.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>1.2){pts.push(p);cur.setAttribute("d",d())}});
 const end=()=>{if(!cur)return;if(pts.length<2)pts.push([pts[0][0]+.1,pts[0][1]+.1]);st[v].push({c:col,d:d(),w:w});cur=null;cb();paint()};
 sv.addEventListener("pointerup",end);sv.addEventListener("pointercancel",end);paint();
}
const thumbs=m=>["front","back","side"].filter(k=>m&&m[k]&&m[k].length).map(k=>'<svg class="th" viewBox="0 0 200 420">'+body(k)+m[k].map(s=>pth(s,8)).join("")+'</svg>').join("");
function fld(f){const k=f[0],w=f[3]?' class="w2"':"";
 if(f[2]==="c")return'<label class="chk w2"><input type="checkbox" data-k="'+k+'"><span>'+f[1]+'</span></label>';
 let h;
 if(f[2]==="a")h='<textarea maxlength="4000" data-k="'+k+'"></textarea>';
 else if(f[2]==="s")h='<select data-k="'+k+'"><option value="">Selecione</option><option>1 ano</option><option>2 anos</option><option>Até revogar</option></select>';
 else h='<input maxlength="200" data-k="'+k+'" type="'+({d:"date",n:"number",tel:"tel"}[f[2]]||"text")+'">';
 return'<div'+w+'><label>'+f[1]+'</label>'+h+'</div>'}
async function openP(id){
 $("main").innerHTML='<p class="sub">Carregando...</p>';
 const{data,error}=await sb.from("patients").select("*").eq("id",id).single();
 if(error){$("main").innerHTML='<div class="card"><p class="err">Não foi possível abrir o paciente.</p><button class="btn s" id="bk">Voltar</button></div>';$("bk").onclick=viewList;return}
 P=data;F=data.ficha||{};F.nome=F.nome||data.nome;M=data.mapa||emptyM();NM=emptyM();
 const{data:ss}=await sb.from("sessions").select("*").eq("patient_id",id).order("data",{ascending:true}).order("created_at",{ascending:true});SES=ss||[];
 const m=$("main");
 m.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><button class="link" id="bk">← Pacientes</button><span id="sv"></span></div><div class="nav" id="nv"></div><div id="sc"></div>';
 $("bk").onclick=async()=>{await flush();viewList()};
 const nv=$("nv"),sc=$("sc"),secs=[];
 SEC.forEach((s,i)=>{const b=document.createElement("button");b.textContent=s[0]+" "+s[1];b.onclick=()=>go(i);nv.appendChild(b);
  const el=document.createElement("div");el.className="hide";
  el.innerHTML=s[2]?'<div class="card"><h2>'+s[0]+" "+s[1]+'</h2><div class="g">'+s[2].map(fld).join("")+'</div></div>':"";
  sc.appendChild(el);secs.push(el)});
 const go=i=>{secs.forEach((e,j)=>e.classList.toggle("hide",i!==j));[].forEach.call(nv.children,(b,j)=>b.classList.toggle("on",i===j))};
 [].forEach.call(sc.querySelectorAll("[data-k]"),el=>{const k=el.dataset.k,c=el.type==="checkbox";
  if(F[k]!==undefined){if(c)el.checked=!!F[k];else el.value=F[k]}
  el.addEventListener("input",()=>{F[k]=c?el.checked:el.value;sched()})});
 // mapa
 const mi=SEC.findIndex(s=>s[1]==="Mapa da dor");
 secs[mi].innerHTML='<div class="card"><h2>🗺️ Mapa da dor</h2><p class="sub">Marcação da avaliação inicial.</p><div id="mm"></div><label>Observações do mapa</label><textarea id="mo"></textarea></div>';
 $("mo").value=F.mapobs||"";$("mo").oninput=()=>{F.mapobs=$("mo").value;sched()};
 mapUI($("mm"),M,sched);
 evoUI(secs[SEC.findIndex(s=>s[1]==="Evolução")]);
 go(0);
}
// ---------- salvar ----------
function sched(){clearTimeout(tm);$("sv").textContent="Salvando...";tm=setTimeout(flush,900)}
async function flush(){
 clearTimeout(tm);tm=null;if(!P)return;
 const{error}=await sb.from("patients").update({nome:(F.nome||"").trim()||P.nome,nascimento:F.nasc||null,telefone:F.tel||null,ficha:F,mapa:M,consent_dados:!!F.ta,consent_dados_em:F.tad||null,consent_imagem:!!F.tb,consent_revogado:!!F.rev}).eq("id",P.id);
 const s=$("sv");if(s)s.textContent=error?"Erro ao salvar":"Salvo ✓";
}
window.addEventListener("beforeunload",()=>{if(tm)flush()});
// ---------- evolução ----------
const FC=["😀","🙂","🙂","😐","😐","😕","😣","😣","😖","😫","😭"];
const ecol=v=>"hsl("+(125-v*12)+",62%,42%)";
function evoUI(el){
 el.innerHTML='<div class="card"><h2>📈 Nova sessão</h2><p class="sub">Registre a cada atendimento.</p><div class="g"><div><label>Data</label><input type="date" id="ed"></div><div><label>EVA desta sessão</label><div class="eva"><input type="range" min="0" max="10" value="0" id="ee"><span class="face" id="ef">😀</span><b id="en">0</b></div></div></div><label>Conduta realizada</label><textarea id="ec" maxlength="5000"></textarea><label>Resposta do paciente</label><textarea id="eo" maxlength="5000"></textarea><details style="margin-top:10px"><summary style="cursor:pointer;color:var(--ac);font-weight:600">🗺️ Marcar a dor desta sessão no corpo</summary><div id="em"></div></details><div class="err" id="ex"></div><button class="btn" id="eadd">Salvar sessão</button></div><div class="card"><h2>Evolução da dor (EVA)</h2><div class="sc" id="chart"></div></div><div class="card"><h2>Histórico de sessões</h2><div id="elist"></div></div>';
 const ee=$("ee"),ev=()=>{const v=+ee.value;$("ef").textContent=FC[v];const n=$("en");n.textContent=v;n.style.color=ecol(v)};
 ee.oninput=ev;$("ed").value=new Date().toISOString().slice(0,10);
 const nm=()=>{NM=emptyM();mapUI($("em"),NM,()=>{})};nm();
 $("eadd").onclick=async()=>{const c=$("ec").value.trim();if(!c){$("ex").textContent="Descreva a conduta realizada";return}
  $("ex").textContent="";$("eadd").disabled=true;
  const row={patient_id:P.id,data:$("ed").value||new Date().toISOString().slice(0,10),eva:+ee.value,conduta:c,resposta:$("eo").value.trim()||null,mapa:["front","back","side"].some(k=>NM[k].length)?NM:null};
  const{data,error}=await sb.from("sessions").insert(row).select().single();
  $("eadd").disabled=false;
  if(error){$("ex").textContent="Não foi possível salvar a sessão.";return}
  SES.push(data);$("ec").value="";$("eo").value="";ee.value=0;ev();nm();draw()};
 draw();
}
function draw(){
 const l=$("elist");
 l.innerHTML=SES.length?SES.slice().reverse().map(x=>'<div class="se"><b>'+fdt(x.data)+'</b> <span class="pill" style="background:'+ecol(x.eva)+'">EVA '+x.eva+'</span><br>'+esc(x.conduta)+(x.resposta?'<br><span class="sub">'+esc(x.resposta)+'</span>':"")+'<br>'+thumbs(x.mapa)+'<br><button class="link" data-del="'+x.id+'">Remover sessão</button></div>').join(""):'<p class="sub">Nenhuma sessão ainda. Registre a primeira acima.</p>';
 [].forEach.call(l.querySelectorAll("[data-del]"),b=>b.onclick=async()=>{
  if(b.dataset.arm!=="1"){b.dataset.arm="1";b.textContent="Toque de novo para confirmar";return}
  const{error}=await sb.from("sessions").delete().eq("id",b.dataset.del);
  if(!error){SES=SES.filter(s=>s.id!==b.dataset.del);draw()}});
 const p=SES.map(x=>x.eva),ch=$("chart");
 if(p.length<2){ch.innerHTML='<p class="sub">Com 2 ou mais sessões o gráfico aparece aqui.</p>';return}
 const W=Math.max(320,p.length*64),H=150,st=(W-48)/(p.length-1),xy=p.map((v,i)=>[24+i*st,14+(10-v)*12]);
 ch.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Evolução da dor"><polyline fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round" points="'+xy.map(q=>q.join(",")).join(" ")+'"/>'+xy.map((q,i)=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="5" fill="'+ecol(p[i])+'"/><text x="'+q[0]+'" y="'+(q[1]-10)+'" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">'+p[i]+'</text>').join("")+'</svg>';
}
// ---------- cadastro de usuários (admin) ----------
function viewAdmin(){
 $("main").innerHTML='<div class="card"><button class="link" id="bk">← Pacientes</button><h2 style="margin-top:10px">Cadastrar fisioterapeuta</h2><p class="sub">O usuário entra no app só com o nome de usuário e a senha. O e-mail serve para recuperar a senha.</p><label>E-mail</label><input id="ce" type="email" maxlength="254" autocomplete="off"><label>Nome de usuário</label><input id="cu" maxlength="30" autocomplete="off" autocapitalize="none"><label>Senha provisória</label><input id="cp" type="password" maxlength="200" autocomplete="new-password"><p class="sub">Mínimo de 12 caracteres, com maiúsculas, minúsculas, números e símbolos.</p><div class="err" id="cx"></div><div class="ok" id="co"></div><button class="btn" id="cb">Cadastrar</button></div>';
 $("bk").onclick=viewList;
 $("cb").onclick=async()=>{
  $("cx").textContent="";$("co").textContent="";$("cb").disabled=true;
  try{
   const{data:{session}}=await sb.auth.getSession();
   const r=await fetch(URLS+"/functions/v1/create-user",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEYS,Authorization:"Bearer "+session.access_token},body:JSON.stringify({email:$("ce").value,username:$("cu").value,password:$("cp").value})});
   const j=await r.json();
   if(!r.ok){$("cx").textContent=j.error||"Não foi possível cadastrar";}
   else{$("co").textContent="Usuário “"+j.username+"” cadastrado. Envie a senha provisória por um canal seguro.";$("ce").value="";$("cu").value="";$("cp").value=""}
  }catch(x){$("cx").textContent="Sem conexão. Tente novamente."}
  $("cb").disabled=false};
}
// Encerra a sessão após 15 minutos sem uso (dados de saúde em aparelhos compartilhados)
let idle=null;
const IDLE_MS=15*60*1000;
function resetIdle(){clearTimeout(idle);idle=setTimeout(async()=>{try{await flush()}catch(e){}await sb.auth.signOut();location.reload()},IDLE_MS)}
["pointerdown","keydown","touchstart"].forEach(ev=>window.addEventListener(ev,resetIdle,{passive:true}));
resetIdle();
Promise.all(["front","back","side"].map(probeBody)).then(boot);
