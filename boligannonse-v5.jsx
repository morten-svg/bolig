import { useState, useRef } from "react";

/* ── TOKENS ─────────────────────────────────────────────────── */
const C = {
  ink:"#0D1B2A", slate:"#3E5060", mist:"#8FA3B1", fog:"#EDF1F4",
  paper:"#F7F9FB", white:"#FFFFFF",
  green:"#1B6B4A", greenLight:"#E6F2EC",
  gold:"#C47D2B", goldLight:"#FDF3E3",
  finn:"#06BEFB", finnLight:"#E5F8FF",
  hjem:"#E8411A", hjemLight:"#FEF0EC",
  word:"#2B579A", wordLight:"#EEF2FF",
  red:"#B83232", cover:"#F5C518",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:${C.paper};font-family:'DM Sans',sans-serif}
  @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes shimmer{0%,100%{opacity:.35}50%{opacity:1}}
  .fu{animation:fadeUp .4s ease both}
  input,textarea,select{font-family:'DM Sans',sans-serif}
  .imgcard{transition:transform .15s,box-shadow .15s,opacity .15s;cursor:grab}
  .imgcard.drag-over{transform:scale(1.04);box-shadow:0 8px 28px rgba(27,107,74,.3);border-color:#1B6B4A!important}
  .imgcard.dragging{opacity:.35;transform:scale(.96)}
  .imgcard .hover-actions{opacity:0;transition:opacity .18s}
  .imgcard:hover .hover-actions{opacity:1}
`;

/* ── ATOMS ───────────────────────────────────────────────────── */
const Lbl = ({c}) => <label style={{display:"block",fontSize:11,fontWeight:700,letterSpacing:1.3,textTransform:"uppercase",color:C.mist,marginBottom:6}}>{c}</label>;
const Divider = () => <div style={{height:1,background:C.fog,margin:"26px 0"}}/>;
const Pill = ({bg,color,children}) => <span style={{background:bg,color,padding:"3px 12px",borderRadius:20,fontSize:11,fontWeight:700,letterSpacing:.9,textTransform:"uppercase"}}>{children}</span>;
const Spin = ({size=14,color=C.green}) => <div style={{width:size,height:size,border:`2px solid rgba(0,0,0,.08)`,borderTop:`2px solid ${color}`,borderRadius:"50%",animation:"spin .7s linear infinite",flexShrink:0}}/>;

function Field({label,value,onChange,type="text",placeholder,half,readOnly}) {
  const [f,setF]=useState(false);
  return (
    <div style={{marginBottom:16,width:half?"calc(50% - 8px)":"100%"}}>
      <Lbl c={label}/>
      <input type={type} value={value} onChange={e=>onChange&&onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly}
        onFocus={()=>setF(true)} onBlur={()=>setF(false)}
        style={{width:"100%",padding:"11px 14px",border:`1.5px solid ${f?C.green:"#D4DCE1"}`,borderRadius:8,fontSize:14,outline:"none",color:C.ink,background:readOnly?"#F3F5F7":C.white,transition:"border-color .2s"}}/>
    </div>
  );
}
function TArea({label,value,onChange,placeholder,rows=4}) {
  const [f,setF]=useState(false);
  return (
    <div style={{marginBottom:16}}>
      <Lbl c={label}/>
      <textarea value={value} onChange={e=>onChange&&onChange(e.target.value)} placeholder={placeholder} rows={rows}
        onFocus={()=>setF(true)} onBlur={()=>setF(false)}
        style={{width:"100%",padding:"11px 14px",border:`1.5px solid ${f?C.green:"#D4DCE1"}`,borderRadius:8,fontSize:14,outline:"none",resize:"vertical",color:C.ink,background:C.white,transition:"border-color .2s"}}/>
    </div>
  );
}
function Sel({label,value,onChange,opts}) {
  return (
    <div style={{marginBottom:16}}>
      <Lbl c={label}/>
      <select value={value} onChange={e=>onChange(e.target.value)}
        style={{width:"100%",padding:"11px 14px",border:"1.5px solid #D4DCE1",borderRadius:8,fontSize:14,outline:"none",color:C.ink,background:C.white}}>
        {opts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </div>
  );
}
function Btn({children,onClick,disabled,variant="primary",icon,full,sm}) {
  const v={
    primary:{bg:C.green,color:C.white,border:"none"},
    secondary:{bg:"transparent",color:C.slate,border:`1.5px solid #C8D5DC`},
    gold:{bg:C.gold,color:C.white,border:"none"},
    ghost:{bg:C.fog,color:C.slate,border:"none"},
  }[variant]||{bg:C.green,color:C.white,border:"none"};
  return (
    <button onClick={onClick} disabled={disabled}
      style={{background:disabled?"#C8D5DC":v.bg,color:disabled?C.white:v.color,border:v.border,borderRadius:8,
        padding:sm?"8px 16px":"12px 22px",fontWeight:700,fontSize:sm?12:13,cursor:disabled?"not-allowed":"pointer",
        display:"inline-flex",alignItems:"center",gap:6,opacity:disabled?.6:1,width:full?"100%":"auto",
        justifyContent:"center",transition:"opacity .15s",letterSpacing:.3}}
      onMouseEnter={e=>{if(!disabled)e.currentTarget.style.opacity=".85";}}
      onMouseLeave={e=>{e.currentTarget.style.opacity="1";}}>
      {icon&&<span>{icon}</span>}{children}
    </button>
  );
}

/* ── STORAGE ─────────────────────────────────────────────────── */
async function saveJob(id,data){try{await window.storage.set(`job:${id}`,JSON.stringify(data));return true;}catch{return false;}}
async function loadJob(id){try{const r=await window.storage.get(`job:${id}`);return r?JSON.parse(r.value):null;}catch{return null;}}
function makeId(){return Math.random().toString(36).slice(2,8).toUpperCase();}
function fileToDataURL(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});}
function dataURLtoB64Mime(dataURL){const[h,b64]=dataURL.split(",");return{b64,mt:h.match(/:(.*?);/)?.[1]||"image/jpeg"};}

/* ── AI CAPTIONS ─────────────────────────────────────────────── */
async function generateCaptions(imgs) {
  const uc=[];
  for(const img of imgs){const{b64,mt}=dataURLtoB64Mime(img.dataURL);uc.push({type:"image",source:{type:"base64",media_type:mt,data:b64}});}
  uc.push({type:"text",text:`Se på de ${imgs.length} boligbildene og skriv én kort, selgende norsk bildetekst per bilde (maks 12 ord). Svar KUN med JSON-array:\n["tekst 1","tekst 2",...]`});
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:600,messages:[{role:"user",content:uc}]})});
  const d=await r.json();
  if(d.error)throw new Error(d.error.message);
  const t=d.content?.map(b=>b.text||"").join("").trim();
  try{return JSON.parse(t.replace(/```json|```/g,"").trim());}catch{return imgs.map((_,i)=>`Bilde ${i+1}`);}
}

/* ── EXPORT ──────────────────────────────────────────────────── */
async function doExport(images,captions,coverIndex,results,adresse) {
  const lines=[`BOLIGANNONSE – ${adresse}`,`Eksportert: ${new Date().toLocaleDateString("nb-NO")}`,`Forsidebilde: Bilde ${coverIndex+1}`,""," === BILDETEKSTER ==="];
  images.forEach((img,i)=>lines.push(`Bilde ${i+1}${i===coverIndex?" [FORSIDEBILDE]":""}: ${captions[i]||""}`));
  ["finn","hjem","pdf","word"].forEach(k=>{if(results[k]){lines.push("","=== "+k.toUpperCase()+" ANNONSE ===");lines.push(results[k]);}});
  // Download text
  const tb=new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"});
  const ta=document.createElement("a");ta.href=URL.createObjectURL(tb);ta.download=`MeglerAI-${adresse.replace(/[^a-zA-Z0-9æøåÆØÅ]/g,"-").slice(0,36)}.txt`;ta.click();
  // Download images with delay
  for(let i=0;i<images.length;i++){
    await new Promise(r=>setTimeout(r,250));
    const ext=images[i].dataURL.includes("png")?"png":"jpg";
    const a=document.createElement("a");a.href=images[i].dataURL;
    a.download=`${String(i+1).padStart(2,"0")}${i===coverIndex?"-FORSIDEBILDE":""}.${ext}`;a.click();
  }
}

/* ── DRAG-DROP GALLERY ───────────────────────────────────────── */
function Gallery({images,captions,coverIndex,onReorder,onCaption,onCover,onRemove,generating,isBroker}) {
  const dragRef=useRef(null);
  const [overIdx,setOverIdx]=useState(null);

  function dragStart(e,i){dragRef.current=i;e.dataTransfer.effectAllowed="move";}
  function dragOver(e,i){e.preventDefault();setOverIdx(i);}
  function drop(e,i){e.preventDefault();if(dragRef.current!==null&&dragRef.current!==i)onReorder(dragRef.current,i);dragRef.current=null;setOverIdx(null);}
  function dragEnd(){dragRef.current=null;setOverIdx(null);}

  if(!images||images.length===0)return null;
  return (
    <div style={{marginBottom:22}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10,flexWrap:"wrap",gap:6}}>
        <Lbl c={`${images.length} bilde${images.length!==1?"r":""} – dra for å sortere`}/>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {generating&&<div style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:C.gold,fontWeight:600}}><Spin size={12} color={C.gold}/>AI skriver bildetekster…</div>}
          {isBroker&&images.length>0&&<span style={{fontSize:11,color:C.mist,fontWeight:600}}>⭐ Klikk bilde for å sette som forsidebilde</span>}
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(175px,1fr))",gap:12}}>
        {images.map((img,i)=>{
          const isCover=i===coverIndex;
          return (
            <div key={img.id} className={`imgcard${overIdx===i?" drag-over":""}`}
              draggable onDragStart={e=>dragStart(e,i)} onDragOver={e=>dragOver(e,i)} onDrop={e=>drop(e,i)} onDragEnd={dragEnd}
              style={{borderRadius:12,overflow:"hidden",border:`2px solid ${isCover?C.cover:C.fog}`,background:C.white,
                boxShadow:isCover?"0 0 0 3px rgba(245,197,24,.35), 0 4px 16px rgba(13,27,42,.1)":"0 2px 8px rgba(13,27,42,.06)",
                userSelect:"none",position:"relative"}}>
              {/* Image */}
              <div style={{position:"relative",paddingBottom:"68%",background:C.fog}}>
                <img src={img.dataURL} alt="" draggable={false}
                  style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",pointerEvents:"none"}}/>
                {isCover&&<div style={{position:"absolute",top:6,left:6,background:C.cover,color:C.ink,borderRadius:20,padding:"2px 10px",fontSize:10,fontWeight:800,letterSpacing:.7,textTransform:"uppercase"}}>⭐ Forside</div>}
                <div style={{position:"absolute",top:isCover?28:6,left:6,background:"rgba(13,27,42,.6)",color:"#fff",borderRadius:20,padding:"2px 8px",fontSize:10,fontWeight:700}}>#{i+1}</div>
                <div style={{position:"absolute",top:6,right:6,background:"rgba(13,27,42,.5)",color:"#fff",borderRadius:6,padding:"2px 6px",fontSize:12,cursor:"grab"}}>⠿</div>
                {/* Hover actions overlay */}
                <div className="hover-actions" style={{position:"absolute",bottom:0,left:0,right:0,background:"linear-gradient(transparent,rgba(13,27,42,.82))",padding:"22px 8px 8px",display:"flex",gap:5}}>
                  {isBroker&&!isCover&&(
                    <button onClick={()=>onCover(i)} style={{flex:1,background:C.cover,color:C.ink,border:"none",borderRadius:6,padding:"5px 2px",fontSize:10,fontWeight:800,cursor:"pointer",letterSpacing:.5}}>⭐ Forsidebilde</button>
                  )}
                  <button onClick={()=>onRemove(i)} style={{background:"rgba(184,50,50,.9)",color:"#fff",border:"none",borderRadius:6,padding:"5px 10px",fontSize:12,cursor:"pointer",fontWeight:700}}>✕</button>
                </div>
              </div>
              {/* Caption */}
              <div style={{padding:"8px 10px 6px"}}>
                {generating&&!captions[i]
                  ?<div style={{height:11,background:C.fog,borderRadius:4,animation:"shimmer 1.4s ease infinite"}}/>
                  :<textarea value={captions[i]||""} onChange={e=>onCaption(i,e.target.value)} placeholder="Bildetekst…" rows={2}
                      style={{width:"100%",border:"none",outline:"none",fontSize:11,color:C.ink,lineHeight:1.5,resize:"none",fontFamily:"'DM Sans',sans-serif",background:"transparent"}}/>
                }
              </div>
              {isCover&&<div style={{height:3,background:C.cover}}/>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── DROP ZONE ───────────────────────────────────────────────── */
function DropZone({label,icon,accept,multiple,count,onFiles,hint,dim}) {
  const ref=useRef();const [drag,setDrag]=useState(false);
  return (
    <div style={{marginBottom:18}}>
      {label&&<Lbl c={label}/>}
      <div onClick={()=>ref.current.click()}
        onDrop={e=>{e.preventDefault();setDrag(false);onFiles(Array.from(e.dataTransfer.files));}}
        onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)}
        style={{border:`2px dashed ${drag?C.green:dim?"#D4DCE155":"#C8D5DC"}`,borderRadius:12,padding:"18px 16px",textAlign:"center",cursor:"pointer",
          background:drag?C.greenLight:dim?"transparent":C.fog,transition:"all .2s"}}>
        <input ref={ref} type="file" accept={accept} multiple={multiple} style={{display:"none"}} onChange={e=>onFiles(Array.from(e.target.files))}/>
        <div style={{fontSize:20,marginBottom:3}}>{icon}</div>
        <div style={{fontWeight:600,fontSize:13,color:C.slate}}>{hint}</div>
        <div style={{fontSize:12,color:C.mist,marginTop:2}}>Dra og slipp eller klikk</div>
        {count>0&&<div style={{marginTop:6,fontSize:12,color:C.green,fontWeight:600}}>✓ {count} fil{count!==1?"er":""} lagt til</div>}
      </div>
    </div>
  );
}

/* ── ROLE SELECTOR ───────────────────────────────────────────── */
function RoleSelector({onSelect,onLoadJob}) {
  const [code,setCode]=useState("");const [loading,setLoading]=useState(false);const [err,setErr]=useState("");
  async function open(){if(!code.trim())return;setLoading(true);setErr("");const d=await loadJob(code.trim().toUpperCase());setLoading(false);if(d)onLoadJob(d);else setErr("Fant ingen jobb med denne koden.");}
  return (
    <div className="fu" style={{maxWidth:540,margin:"0 auto",textAlign:"center"}}>
      <div style={{fontSize:11,fontWeight:700,letterSpacing:2,color:C.mist,textTransform:"uppercase",marginBottom:12}}>Hvem er du?</div>
      <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:36,color:C.ink,marginBottom:8,fontWeight:700}}>Velg din rolle</h2>
      <p style={{color:C.mist,fontSize:14,marginBottom:28,lineHeight:1.6}}>Fotograf sorterer bilder med drag & drop. Megler velger forsidebilde og eksporterer alt.</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:26}}>
        {[
          {role:"photographer",icon:"📸",title:"Fotograf",desc:"Last opp, sorter og beskriv bilder. AI lager bildetekster. Send jobbkode.",bb:C.goldLight,bc:C.gold,badge:"Starter"},
          {role:"broker",icon:"🏡",title:"Megler",desc:"Ta imot fra fotograf, velg forsidebilde, fyll inn nøkkeltall og eksporter.",bb:C.greenLight,bc:C.green,badge:"Fullfører"},
        ].map(({role,icon,title,desc,badge,bb,bc})=>(
          <div key={role} onClick={()=>onSelect(role)}
            style={{background:C.white,border:`2px solid ${C.fog}`,borderRadius:16,padding:"24px 16px",cursor:"pointer",textAlign:"left",transition:"all .2s"}}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.green;e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 8px 24px rgba(27,107,74,.12)";}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.fog;e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
            <div style={{fontSize:28,marginBottom:10}}>{icon}</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:700,color:C.ink,marginBottom:6}}>{title}</div>
            <div style={{fontSize:13,color:C.slate,lineHeight:1.55,marginBottom:12}}>{desc}</div>
            <span style={{background:bb,color:bc,padding:"2px 10px",borderRadius:20,fontSize:11,fontWeight:700,letterSpacing:.8,textTransform:"uppercase"}}>{badge}</span>
          </div>
        ))}
      </div>
      <div style={{background:C.white,border:`1.5px solid ${C.fog}`,borderRadius:14,padding:"16px 20px",textAlign:"left"}}>
        <div style={{fontWeight:700,fontSize:13,color:C.ink,marginBottom:2}}>📬 Åpne jobb fra fotograf</div>
        <div style={{fontSize:13,color:C.mist,marginBottom:10}}>Lim inn jobbkoden du mottok.</div>
        <div style={{display:"flex",gap:8}}>
          <input value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="F.eks. AB12CD" onKeyDown={e=>e.key==="Enter"&&open()}
            style={{flex:1,padding:"10px 14px",border:`1.5px solid ${err?"#e57373":"#D4DCE1"}`,borderRadius:8,fontSize:14,outline:"none",fontFamily:"'DM Sans',sans-serif",letterSpacing:2,fontWeight:700,color:C.ink}}/>
          <Btn onClick={open} disabled={!code.trim()||loading} icon={loading?"⏳":"→"}>Åpne</Btn>
        </div>
        {err&&<div style={{marginTop:8,fontSize:13,color:C.red}}>{err}</div>}
      </div>
    </div>
  );
}

/* ── PHOTOGRAPHER FORM ───────────────────────────────────────── */
function PhotographerForm() {
  const [images,setImages]=useState([]);
  const [captions,setCaptions]=useState([]);
  const [generating,setGenerating]=useState(false);
  const [docs,setDocs]=useState([]);
  const [adresse,setAdresse]=useState("");
  const [generelt,setGenerelt]=useState("");const [romRom,setRomRom]=useState("");const [ute,setUte]=useState("");const [stemning,setStemning]=useState("");
  const [saving,setSaving]=useState(false);const [jobId,setJobId]=useState("");const [done,setDone]=useState(false);

  async function addImgs(files) {
    const toAdd=files.slice(0,Math.max(0,12-images.length));
    const loaded=[];
    for(const f of toAdd){try{const dataURL=await fileToDataURL(f);loaded.push({id:Math.random().toString(36).slice(2),dataURL,name:f.name});}catch{}}
    if(!loaded.length)return;
    const all=[...images,...loaded];
    const caps=[...captions,...new Array(loaded.length).fill("")];
    setImages(all);setCaptions(caps);
    setGenerating(true);
    try{const newCaps=await generateCaptions(loaded);setCaptions(p=>{const u=[...p];loaded.forEach((_,i)=>{u[images.length+i]=newCaps[i]||"";});return u;});}catch{}finally{setGenerating(false);}
  }
  function reorder(from,to){
    setImages(p=>{const a=[...p];const[x]=a.splice(from,1);a.splice(to,0,x);return a;});
    setCaptions(p=>{const a=[...p];const[x]=a.splice(from,1);a.splice(to,0,x);return a;});
  }
  function editCap(i,v){setCaptions(p=>{const n=[...p];n[i]=v;return n;});}
  function remove(i){setImages(p=>p.filter((_,j)=>j!==i));setCaptions(p=>p.filter((_,j)=>j!==i));}

  async function submit(){
    setSaving(true);
    const id=makeId();
    await saveJob(id,{id,adresse,generelt,romRom,ute,stemning,images:images.map(i=>i.dataURL),captions,docNames:docs.map(d=>d.name),createdAt:new Date().toISOString(),status:"awaiting_broker"});
    setJobId(id);setSaving(false);setDone(true);
  }

  if(done)return(
    <div className="fu" style={{textAlign:"center",padding:"20px 0"}}>
      <div style={{fontSize:44,marginBottom:14}}>✅</div>
      <h3 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,color:C.ink,marginBottom:8}}>Lastet opp!</h3>
      <p style={{color:C.slate,fontSize:14,marginBottom:24,lineHeight:1.6}}>{images.length} bilder med AI-bildetekster lagret. Send jobbkoden til megler.</p>
      <div style={{background:C.ink,color:C.white,borderRadius:16,padding:"24px 32px",display:"inline-block",marginBottom:20}}>
        <div style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",opacity:.5,marginBottom:6}}>Jobbkode</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:48,fontWeight:700,letterSpacing:8}}>{jobId}</div>
      </div>
      <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
        <Btn onClick={()=>navigator.clipboard.writeText(jobId)} icon="📋" variant="secondary">Kopier kode</Btn>
        <Btn onClick={()=>navigator.clipboard.writeText(`Jobbkode for boligannonse (MeglerAI): ${jobId}`)} icon="📤" variant="secondary">Del som tekst</Btn>
      </div>
    </div>
  );

  return(
    <div className="fu">
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}><Pill bg={C.goldLight} color={C.gold}>📸 Fotograf</Pill></div>
      <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:30,color:C.ink,marginBottom:6}}>Last opp og sorter bilder</h2>
      <p style={{color:C.mist,fontSize:14,marginBottom:20,lineHeight:1.6}}>AI lager bildetekster automatisk. Dra bildene for å sortere dem. Megler velger forsidebilde.</p>
      <Field label="Boligens adresse *" value={adresse} onChange={setAdresse} placeholder="Storgata 12, 0123 Oslo"/>
      <DropZone label="Boligbilder *" icon="🖼" accept="image/*" multiple hint={images.length>0?`Legg til flere bilder (${images.length}/12)`:"Last opp boligbilder – AI lager bildetekster"} count={0} onFiles={addImgs}/>
      {images.length>0&&<Gallery images={images} captions={captions} coverIndex={-1} onReorder={reorder} onCaption={editCap} onCover={()=>{}} onRemove={remove} generating={generating} isBroker={false}/>}
      <DropZone label="Takstrapport / vedlegg" icon="📄" accept=".pdf,application/pdf" multiple hint="Takstrapport, tilstandsrapport (PDF)" count={docs.length} onFiles={setDocs}/>
      <Divider/>
      <TArea label="Generell beskrivelse (valgfritt)" value={generelt} onChange={setGenerelt} placeholder="Lyst og luftig leilighet med store vinduer mot syd…" rows={3}/>
      <TArea label="Rom for rom (valgfritt)" value={romRom} onChange={setRomRom} placeholder="Stue: 28 m²…&#10;Kjøkken: Åpen løsning…&#10;Bad: Flislagt, gulvvarme…" rows={5}/>
      <TArea label="Uteområde / balkong" value={ute} onChange={setUte} placeholder="Sydvendt balkong 12 m²…" rows={2}/>
      <TArea label="Stemning og nabolag" value={stemning} onChange={setStemning} placeholder="Rolig og familievennlig nabolag…" rows={2}/>
      <div style={{marginTop:8,display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
        <Btn onClick={submit} disabled={!adresse||images.length===0||generating||saving} icon={saving||generating?"⏳":"→"} variant="gold">
          {saving?"Lagrer…":generating?"Venter på bildetekster…":"Send til megler – få jobbkode"}
        </Btn>
        {generating&&<div style={{display:"flex",alignItems:"center",gap:5,fontSize:13,color:C.gold,fontWeight:600}}><Spin size={13} color={C.gold}/>Genererer bildetekster…</div>}
      </div>
    </div>
  );
}

/* ── BROKER FORM ─────────────────────────────────────────────── */
function BrokerForm({photoJob,onGenerate}) {
  const initImgs=(photoJob?.images||[]).map((d,i)=>({id:`p${i}`,dataURL:d,name:`Fotograf bilde ${i+1}`}));
  const [images,setImages]=useState(initImgs);
  const [captions,setCaptions]=useState(photoJob?.captions?.length?[...photoJob.captions]:new Array(initImgs.length).fill(""));
  const [coverIndex,setCoverIndex]=useState(0);
  const [generating,setGenerating]=useState(false);
  const [adresse,setAdresse]=useState(photoJob?.adresse||"");
  const [boligtype,setBoligtype]=useState("leilighet");const [eieform,setEieform]=useState("Selveier");
  const [bra,setBra]=useState("");const [prom,setProm]=useState("");const [rom,setRom]=useState("");const [soverom,setSoverom]=useState("");
  const [etasje,setEtasje]=useState("");const [byggeaar,setByggeaar]=useState("");const [tomte,setTomte]=useState("");const [energi,setEnergi]=useState("G");
  const [pris,setPris]=useState("");const [fellesgjeld,setFellesgjeld]=useState("");const [fellesutg,setFellesutg]=useState("");
  const [notes,setNotes]=useState("");
  const [meglernavn,setMeglernavn]=useState("");const [meglerTlf,setMeglerTlf]=useState("");const [meglerFirma,setMeglerFirma]=useState("");

  async function addImgs(files){
    const toAdd=files.slice(0,Math.max(0,12-images.length));
    const loaded=[];
    for(const f of toAdd){try{const dataURL=await fileToDataURL(f);loaded.push({id:Math.random().toString(36).slice(2),dataURL,name:f.name});}catch{}}
    if(!loaded.length)return;
    const all=[...images,...loaded];
    setImages(all);setCaptions(p=>[...p,...new Array(loaded.length).fill("")]);
    setGenerating(true);
    try{const caps=await generateCaptions(loaded);setCaptions(p=>{const u=[...p];loaded.forEach((_,i)=>{u[images.length+i]=caps[i]||"";});return u;});}catch{}finally{setGenerating(false);}
  }
  function reorder(from,to){
    setImages(p=>{const a=[...p];const[x]=a.splice(from,1);a.splice(to,0,x);return a;});
    setCaptions(p=>{const a=[...p];const[x]=a.splice(from,1);a.splice(to,0,x);return a;});
    setCoverIndex(prev=>{if(prev===from)return to;if(from<to&&prev>from&&prev<=to)return prev-1;if(from>to&&prev<from&&prev>=to)return prev+1;return prev;});
  }
  function editCap(i,v){setCaptions(p=>{const n=[...p];n[i]=v;return n;});}
  function remove(i){setImages(p=>p.filter((_,j)=>j!==i));setCaptions(p=>p.filter((_,j)=>j!==i));setCoverIndex(p=>p===i?0:p>i?p-1:p);}
  const valid=adresse&&bra&&rom&&soverom&&pris;

  return(
    <div className="fu">
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}>
        <Pill bg={C.greenLight} color={C.green}>🏡 Megler</Pill>
        {photoJob&&<Pill bg={C.goldLight} color={C.gold}>📸 Jobb {photoJob.id}</Pill>}
      </div>
      <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:30,color:C.ink,marginBottom:6}}>
        {photoJob?"Velg forsidebilde og fullfør":"Ny annonse – fullt skjema"}
      </h2>
      <p style={{color:C.mist,fontSize:14,marginBottom:20,lineHeight:1.6}}>
        {photoJob?"Sorter bilder, klikk ⭐ Forsidebilde på ønsket bilde, fyll inn nøkkeltall og generer.":"Last opp bilder, sorter og velg forsidebilde."}
      </p>

      {/* Cover preview */}
      {images.length>0&&(
        <div style={{background:C.goldLight,border:`1.5px solid ${C.cover}44`,borderRadius:12,padding:"12px 16px",marginBottom:18,display:"flex",alignItems:"center",gap:14}}>
          <div style={{width:54,height:54,borderRadius:8,overflow:"hidden",flexShrink:0,border:`2px solid ${C.cover}`}}>
            <img src={images[coverIndex]?.dataURL} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
          </div>
          <div>
            <div style={{fontWeight:700,fontSize:13,color:C.gold,marginBottom:2}}>⭐ Forsidebilde: #{coverIndex+1}</div>
            <div style={{fontSize:12,color:C.slate,lineHeight:1.4}}>{captions[coverIndex]||"Ingen bildetekst"}</div>
          </div>
        </div>
      )}

      <Field label={photoJob?"Bekreft adresse *":"Adresse *"} value={adresse} onChange={setAdresse} placeholder="Storgata 12, 0123 Oslo"/>

      {images.length>0&&<Gallery images={images} captions={captions} coverIndex={coverIndex} onReorder={reorder} onCaption={editCap} onCover={setCoverIndex} onRemove={remove} generating={generating} isBroker={true}/>}

      <DropZone label={images.length>0?"Legg til flere bilder (valgfritt)":"Boligbilder *"} icon="🖼" accept="image/*" multiple
        hint={images.length>0?"Egne bilder – AI lager bildetekster automatisk":"Last opp bilder – AI lager bildetekster"}
        count={0} onFiles={addImgs} dim={images.length>0}/>

      <Divider/>
      <h3 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:C.ink,marginBottom:14}}>Boligdetaljer</h3>
      <div style={{display:"flex",flexWrap:"wrap",gap:16}}>
        <div style={{width:"calc(50% - 8px)"}}><Sel label="Boligtype" value={boligtype} onChange={setBoligtype} opts={[{v:"leilighet",l:"Leilighet"},{v:"enebolig",l:"Enebolig"},{v:"rekkehus",l:"Rekkehus"},{v:"tomannsbolig",l:"Tomannsbolig"},{v:"hytte",l:"Hytte/fritidsbolig"},{v:"tomt",l:"Tomt"}]}/></div>
        <div style={{width:"calc(50% - 8px)"}}><Sel label="Eieform" value={eieform} onChange={setEieform} opts={[{v:"Selveier",l:"Selveier"},{v:"Andel",l:"Andel (borettslag)"},{v:"Aksje",l:"Aksje"},{v:"Obligasjon",l:"Obligasjon"}]}/></div>
        <Field label="BRA (m²) *" value={bra} onChange={setBra} type="number" placeholder="65" half/>
        <Field label="P-ROM (m²)" value={prom} onChange={setProm} type="number" placeholder="60" half/>
        <Field label="Antall rom *" value={rom} onChange={setRom} type="number" placeholder="3" half/>
        <Field label="Soverom *" value={soverom} onChange={setSoverom} type="number" placeholder="2" half/>
        <Field label="Etasje" value={etasje} onChange={setEtasje} placeholder="2. etasje av 4" half/>
        <Field label="Byggeår" value={byggeaar} onChange={setByggeaar} type="number" placeholder="1998" half/>
        <Field label="Tomteareal (m²)" value={tomte} onChange={setTomte} type="number" placeholder="450" half/>
        <div style={{width:"calc(50% - 8px)"}}><Sel label="Energimerke" value={energi} onChange={setEnergi} opts={["A","B","C","D","E","F","G"].map(v=>({v,l:v}))}/></div>
      </div>
      <Divider/>
      <h3 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:C.ink,marginBottom:14}}>Økonomi</h3>
      <div style={{display:"flex",flexWrap:"wrap",gap:16}}>
        <Field label="Prisantydning (kr) *" value={pris} onChange={setPris} type="number" placeholder="4500000" half/>
        <Field label="Fellesgjeld (kr)" value={fellesgjeld} onChange={setFellesgjeld} type="number" placeholder="850000" half/>
        <Field label="Fellesutgifter (kr/mnd)" value={fellesutg} onChange={setFellesutg} type="number" placeholder="3200" half/>
      </div>
      <Divider/>
      <TArea label="Meglers tilleggsnotater" value={notes} onChange={setNotes} placeholder="Nyoppusset bad 2022, sentralt beliggende, kort vei til T-bane…" rows={4}/>
      <Divider/>
      <h3 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:C.ink,marginBottom:14}}>Meglerinfo</h3>
      <div style={{display:"flex",flexWrap:"wrap",gap:16}}>
        <Field label="Meglernavn" value={meglernavn} onChange={setMeglernavn} placeholder="Kari Nordmann" half/>
        <Field label="Telefon" value={meglerTlf} onChange={setMeglerTlf} placeholder="99 00 11 22" half/>
        <Field label="Meglerforetak" value={meglerFirma} onChange={setMeglerFirma} placeholder="Eiendomsmegler 1 Oslo"/>
      </div>
      <div style={{marginTop:8}}>
        <Btn onClick={()=>onGenerate({adresse,boligtype,eieform,bra,prom,rom,soverom,etasje,byggeaar,tomte,energi,pris,fellesgjeld,fellesutg,notes,meglernavn,meglerTlf,meglerFirma,images,captions,coverIndex,photoJobData:photoJob})}
          disabled={!valid||generating} icon="✨" variant="gold">
          {generating?"Venter på bildetekster…":"Generer Finn.no, Hjem.no, PDF og Word"}
        </Btn>
      </div>
    </div>
  );
}

/* ── OUTPUT PANEL ────────────────────────────────────────────── */
function OutputPanel({results,loading,error,onRedo,bd}) {
  const [tab,setTab]=useState("finn");const [copied,setCopied]=useState("");const [exporting,setExporting]=useState(false);
  const tabs=[
    {key:"finn",label:"Finn.no",icon:"🔵",ac:C.finn,bg:C.finnLight},
    {key:"hjem",label:"Hjem.no",icon:"🟠",ac:C.hjem,bg:C.hjemLight},
    {key:"pdf", label:"PDF",    icon:"📄",ac:C.ink, bg:C.fog},
    {key:"word",label:"Word",   icon:"📝",ac:C.word,bg:C.wordLight},
  ];
  const cur=tabs.find(t=>t.key===tab);
  function copy(k){navigator.clipboard.writeText(results[k]||"");setCopied(k);setTimeout(()=>setCopied(""),2000);}
  function dl(k){const b=new Blob([results[k]||""],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`boligannonse-${k}.txt`;a.click();}
  async function runExport(){setExporting(true);await doExport(bd.images,bd.captions,bd.coverIndex,results,bd.adresse);setExporting(false);}

  return(
    <div className="fu">
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10}}>
        <Pill bg={C.greenLight} color={C.green}>✅ Klar til publisering</Pill>
        {!loading&&results.finn&&bd?.images?.length>0&&(
          <Btn onClick={runExport} disabled={exporting} icon={exporting?"⏳":"📦"} variant="gold" sm>
            {exporting?"Eksporterer…":"Eksporter alt"}
          </Btn>
        )}
      </div>

      {/* Cover image */}
      {bd?.images?.length>0&&!loading&&(
        <div style={{marginBottom:18,borderRadius:12,overflow:"hidden",border:`2.5px solid ${C.cover}`,position:"relative"}}>
          <img src={bd.images[bd.coverIndex]?.dataURL} alt="Forsidebilde" style={{width:"100%",height:200,objectFit:"cover",display:"block"}}/>
          <div style={{position:"absolute",top:10,left:10,background:C.cover,color:C.ink,borderRadius:20,padding:"4px 14px",fontSize:11,fontWeight:800,letterSpacing:.7,textTransform:"uppercase"}}>⭐ Forsidebilde</div>
          <div style={{position:"absolute",bottom:0,left:0,right:0,background:"linear-gradient(transparent,rgba(13,27,42,.75))",padding:"24px 16px 12px"}}>
            <div style={{color:"rgba(255,255,255,.85)",fontSize:12,fontStyle:"italic"}}>{bd.captions[bd.coverIndex]||""}</div>
          </div>
        </div>
      )}

      <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,color:C.ink,marginBottom:16}}>Dine annonser</h2>
      <div style={{display:"flex",gap:3,borderBottom:`2px solid ${C.fog}`}}>
        {tabs.map(t=>(
          <button key={t.key} onClick={()=>setTab(t.key)}
            style={{padding:"10px 15px",border:"none",background:"transparent",fontWeight:tab===t.key?700:500,fontSize:13,color:tab===t.key?C.ink:C.mist,borderBottom:tab===t.key?`3px solid ${t.ac}`:"3px solid transparent",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",marginBottom:-2}}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>
      <div style={{background:C.white,border:`1.5px solid ${C.fog}`,borderTop:"none",borderRadius:"0 0 14px 14px",padding:"22px",minHeight:280}}>
        {loading?(
          <div style={{textAlign:"center",padding:"44px 0"}}>
            <div style={{width:34,height:34,border:`3px solid ${C.fog}`,borderTop:`3px solid ${C.green}`,borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto 12px"}}/>
            <div style={{color:C.slate,fontSize:15,marginBottom:4}}>Genererer alle fire annonser…</div>
            <div style={{color:C.mist,fontSize:13,animation:"shimmer 2s ease infinite"}}>Analyserer bilder · Bruker bildetekster og forsidebilde · Tilpasser for Finn.no og Hjem.no</div>
          </div>
        ):error?(
          <div style={{background:"#FFF0F0",border:`1px solid ${C.red}30`,borderRadius:8,padding:18,color:C.red,fontSize:14}}>{error}</div>
        ):results[tab]?(
          <>
            <div style={{background:cur.bg,borderRadius:8,padding:"7px 12px",marginBottom:14,display:"inline-flex",alignItems:"center",gap:8}}>
              <span style={{fontWeight:700,fontSize:11,color:cur.ac,textTransform:"uppercase",letterSpacing:1}}>{cur.icon} {cur.label}</span>
            </div>
            <pre style={{whiteSpace:"pre-wrap",fontFamily:"'DM Sans',sans-serif",fontSize:13,color:C.ink,lineHeight:1.85,maxHeight:460,overflowY:"auto"}}>{results[tab]}</pre>
            <div style={{display:"flex",gap:8,marginTop:14,flexWrap:"wrap"}}>
              <Btn onClick={()=>copy(tab)} icon={copied===tab?"✓":"📋"} variant="secondary" sm>{copied===tab?"Kopiert!":"Kopier tekst"}</Btn>
              <Btn onClick={()=>dl(tab)} icon="⬇" variant="secondary" sm>Last ned TXT</Btn>
            </div>
            {tab==="word"&&<div style={{marginTop:12,padding:"10px 14px",background:C.wordLight,borderRadius:8,fontSize:12,color:C.word,fontWeight:600}}>💡 Lim inn i Microsoft Word og bruk Overskrift 1/2 for seksjoner med OVERSKRIFT-prefiks.</div>}
          </>
        ):(
          <div style={{color:C.mist,fontSize:14,padding:"36px 0",textAlign:"center"}}>Velg fane over</div>
        )}
      </div>
      {!loading&&!error&&results.finn&&(
        <div style={{marginTop:14,display:"flex",gap:10,flexWrap:"wrap"}}>
          <Btn onClick={onRedo} variant="secondary" icon="↩" sm>Lag ny annonse</Btn>
          {bd?.images?.length>0&&<Btn onClick={runExport} disabled={exporting} icon="📦" variant="ghost" sm>{exporting?"Eksporterer…":"Eksporter bilder + tekster"}</Btn>}
        </div>
      )}
    </div>
  );
}

/* ── MAIN ────────────────────────────────────────────────────── */
export default function App() {
  const [phase,setPhase]=useState("role");
  const [photoJob,setPhotoJob]=useState(null);
  const [results,setResults]=useState({});
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [bd,setBd]=useState(null);

  function handleRole(r){setPhase(r==="photographer"?"photo":"broker");}
  function handleLoadJob(job){setPhotoJob(job);setPhase("broker");}

  async function handleGenerate(brokerData){
    setBd(brokerData);setLoading(true);setError("");setPhase("output");setResults({});
    try{
      const uc=[];
      for(const img of (brokerData.images||[]).slice(0,8)){const{b64,mt}=dataURLtoB64Mime(img.dataURL);uc.push({type:"image",source:{type:"base64",media_type:mt,data:b64}});}
      const capList=(brokerData.captions||[]).map((c,i)=>`Bilde ${i+1}${i===brokerData.coverIndex?" [FORSIDEBILDE]":""}: "${c||""}"`).join("\n");
      const fmt=n=>n?"kr "+parseInt(n).toLocaleString("nb-NO"):"ikke oppgitt";
      const pj=brokerData.photoJobData;
      const ctx=[
        `ADRESSE: ${brokerData.adresse}`,
        `BOLIGTYPE: ${brokerData.boligtype} (${brokerData.eieform})`,
        `BRA: ${brokerData.bra} m²${brokerData.prom?` | P-ROM: ${brokerData.prom} m²`:""}`,
        `ROM: ${brokerData.rom} | SOVEROM: ${brokerData.soverom}`,
        brokerData.etasje?`ETASJE: ${brokerData.etasje}`:"",
        brokerData.byggeaar?`BYGGEÅR: ${brokerData.byggeaar}`:"",
        brokerData.tomte?`TOMT: ${brokerData.tomte} m²`:"",
        `PRISANTYDNING: ${fmt(brokerData.pris)}`,
        brokerData.fellesgjeld?`FELLESGJELD: ${fmt(brokerData.fellesgjeld)}`:"",
        brokerData.fellesutg?`FELLESUTGIFTER: ${fmt(brokerData.fellesutg)}/mnd`:"",
        `ENERGIMERKE: ${brokerData.energi}`,
        brokerData.images?.length?`\nBILDETEKSTER (AI-godkjent):\n${capList}`:"",
        brokerData.notes?`\nMEGLERS NOTATER:\n${brokerData.notes}`:"",
        pj?.generelt?`\nFOTOGRAFENS BESKRIVELSE:\n${pj.generelt}`:"",
        pj?.romRom?`\nROM FOR ROM:\n${pj.romRom}`:"",
        pj?.ute?`\nUTEOMRÅDE:\n${pj.ute}`:"",
        pj?.stemning?`\nSTEMNING:\n${pj.stemning}`:"",
        brokerData.meglernavn?`\nMEGLER: ${brokerData.meglernavn}${brokerData.meglerTlf?", tlf "+brokerData.meglerTlf:""}${brokerData.meglerFirma?", "+brokerData.meglerFirma:""}`:""
      ].filter(Boolean).join("\n");

      uc.push({type:"text",text:`Du er ekspert norsk eiendomsmegler og tekstforfatter. Lag FIRE SEPARATE annonser. Forsidebildets bildetekst skal fremheves spesielt i ingressen.\n\n${ctx}\n\nLever i nøyaktig dette formatet:\n\n===FINN===\n[Finn.no: Overskrift maks 55 tegn. Ingress 2-3 setninger (fremhev forsidebildet). Hoveddel med kvaliteter. Bullet nøkkelfakta. Call-to-action. Maks 700 ord. Selgende og konkret.]\n\n===HJEM===\n[Hjem.no: Poetisk, livsstilsorientert. Samme nøkkeltall. Maks 650 ord.]\n\n===PDF===\n[Salgsoppgave: Alle seksjoner, rombeskrivelse med bildetekster, økonomi, meglerinfo. 600-800 ord.]\n\n===WORD===\n[Identisk som PDF, prefiks med OVERSKRIFT 1: og OVERSKRIFT 2:]\n\nProfesjonell norsk bokmål. Alle fire komplett.`});

      const resp=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:4000,messages:[{role:"user",content:uc}]})});
      const data=await resp.json();
      if(data.error)throw new Error(data.error.message);
      const text=data.content?.map(b=>b.text||"").join("\n")||"";
      const parse=k=>{const m=text.match(new RegExp(`===${k}===\\s*([\\s\\S]*?)(?====|$)`));return m?m[1].trim():text;};
      setResults({finn:parse("FINN"),hjem:parse("HJEM"),pdf:parse("PDF"),word:parse("WORD")});
    }catch(e){setError("Noe gikk galt: "+e.message);}
    finally{setLoading(false);}
  }

  function reset(){setPhase("role");setPhotoJob(null);setResults({});setError("");setLoading(false);setBd(null);}

  return(
    <>
      <style>{css}</style>
      <div style={{minHeight:"100vh",background:"linear-gradient(155deg,#F7F9FB 0%,#ECF2EE 100%)",padding:"40px 20px 80px"}}>
        <div style={{maxWidth:730,margin:"0 auto 36px",textAlign:"center"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:8,background:C.ink,color:C.white,padding:"7px 20px",borderRadius:30,marginBottom:14}}>
            <span>🏡</span>
            <span style={{fontSize:11,fontWeight:700,letterSpacing:2.5,textTransform:"uppercase"}}>MeglerAI Pro</span>
          </div>
          <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:40,fontWeight:700,color:C.ink,margin:"0 0 10px",lineHeight:1.1}}>
            Profesjonelle boligannonser<br/><span style={{color:C.green}}>på under ett minutt</span>
          </h1>
          <p style={{color:C.slate,fontSize:15,lineHeight:1.7}}>
            Drag & drop bildesortering · AI-bildetekster · Megler velger forsidebilde · Eksport til Finn.no, Hjem.no, PDF og Word
          </p>
        </div>
        <div style={{maxWidth:730,margin:"0 auto",background:C.white,borderRadius:20,boxShadow:"0 4px 44px rgba(13,27,42,.08)",padding:"38px 46px"}}>
          {phase==="role"   && <RoleSelector onSelect={handleRole} onLoadJob={handleLoadJob}/>}
          {phase==="photo"  && <PhotographerForm/>}
          {phase==="broker" && <BrokerForm photoJob={photoJob} onGenerate={handleGenerate}/>}
          {phase==="output" && <OutputPanel results={results} loading={loading} error={error} onRedo={reset} bd={bd}/>}
        </div>
        <div style={{maxWidth:730,margin:"20px auto 0",textAlign:"center",color:C.mist,fontSize:12}}>
          MeglerAI Pro · Drag & drop · AI-bildetekster · Forsidebilde · Eksport · Powered by Claude AI
        </div>
      </div>
    </>
  );
}
