export function setupData({webR,shelter,guide,run,code}) {
  const fileInput = document.getElementById("dataFile");
  const sheet = document.getElementById("sheet");
  const loadData = document.getElementById("loadData");
  const inspectData = document.getElementById("inspectData");
  const dataMessage = document.getElementById("dataMessage");
  const preview = document.getElementById("preview");
  const $=id=>document.getElementById(id);
  let workbook, XLSX, busy = false, imported = false;
  function controls() {
    guide.setBusy(busy);
    for(const id of ["loadLibrary","loadUrl","source"]) $(id).disabled=busy;
    run.disabled = busy;
    fileInput.disabled = busy;
    sheet.disabled = busy || !workbook;
    loadData.disabled = busy || !workbook;
    inspectData.disabled = busy || !imported;
  }
  controls();
  dataMessage.textContent = "Hasta 25 MB y 500.000 celdas. Recomendado: menos de 10 MB en celulares.";
  async function readWorkbook(buffer){
    if(buffer.byteLength>25*1024*1024) throw Error("El archivo supera 25 MB.");
    if(/^\s*(?:<!doctype html|<html|<head)/i.test(new TextDecoder().decode(buffer.slice(0,512)))) throw Error("El enlace devolvió una página web, no datos.");
    if(buffer.byteLength>10*1024*1024 && !confirm("Archivo grande: puede consumir mucha memoria. ¿Continuar?")) throw Error("Carga cancelada.");
    XLSX ??= await import("https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs");
    workbook=XLSX.read(buffer,{type:"array",raw:true});
    if(!workbook.SheetNames.length) throw Error("Archivo sin hojas.");
    for(const name of workbook.SheetNames) sheet.add(new Option(name,name));
    dataMessage.textContent="Selecciona la hoja y pulsa Importar a R.";
  }
  async function readSource(getBuffer){busy=true;workbook=null;sheet.replaceChildren();controls();dataMessage.textContent="Leyendo archivo...";try{await readWorkbook(await getBuffer());}catch(e){workbook=null;dataMessage.textContent="Error: "+e.message;}finally{busy=false;controls();}}
  fileInput.onchange=()=>{const f=fileInput.files[0];if(f)readSource(()=>{if(f.size>25*1024*1024)throw Error("El archivo supera 25 MB.");return f.arrayBuffer();});};
  $('source').onchange=()=>{const v=$('source').value;$('localSource').hidden=v!=='local';$('librarySource').hidden=v!=='library';$('urlSource').hidden=!['url','drive'].includes(v);$('urlHint').textContent=v==='drive'?'Google Sheets público puede exportarse como CSV si Google permite la solicitud. Para archivos privados o bloqueados, abre el enlace y descarga manualmente.':'El servidor debe permitir acceso desde este sitio (CORS).';$('driveFallback').hidden=true;};
  async function fetchBuffer(url){const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status);if(/text\/html/i.test(r.headers.get('content-type')||''))throw Error('El enlace devuelve HTML; descarga el archivo manualmente.');const limit=25*1024*1024;if(Number(r.headers.get('content-length'))>limit)throw Error('Archivo superior a 25 MB.');const reader=r.body.getReader();let chunks=[],n=0;while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>limit){await reader.cancel();throw Error('Archivo superior a 25 MB.');}chunks.push(value);}return new Blob(chunks).arrayBuffer();}
  $('loadLibrary').onclick=async()=>{await readSource(()=>fetchBuffer(new URL($('library').value,location.href)));if(workbook)await loadData.onclick();};
  $('loadUrl').onclick=async()=>{await readSource(async()=>{const u=new URL($('dataUrl').value.trim());if(u.protocol!=='https:'||u.username||u.password)throw Error('Usa un enlace HTTPS válido.');$('driveFallback').href=u.href;$('driveFallback').hidden=false;let target=u.href;if($('source').value==='drive'){const match=u.hostname==='docs.google.com'&&u.pathname.match(/^\/spreadsheets\/d\/([\w-]+)/);if(match){const gid=u.searchParams.get('gid')||new URLSearchParams(u.hash.slice(1)).get('gid')||'0';target='https://docs.google.com/spreadsheets/d/'+match[1]+'/export?format=csv&gid='+encodeURIComponent(gid);}else{const id=u.hostname==='drive.google.com'&&(u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1]||u.searchParams.get('id'));if(!id)throw Error('Enlace de Drive no reconocido; descarga manualmente.');target='https://drive.google.com/uc?export=download&id='+encodeURIComponent(id);}}try{return await fetchBuffer(target);}catch(e){throw Error('No se pudo importar directamente. Abre el enlace y descarga el archivo. '+e.message);}});};
  loadData.onclick = async () => {
    busy = true; controls(); dataMessage.textContent = "Importando...";
    try {
      const ws = workbook.Sheets[sheet.value];
      const range = XLSX.utils.decode_range(ws["!ref"] || "A1:A1");
      if ((range.e.r-range.s.r+1)*(range.e.c-range.s.c+1)>500000) throw new Error("La hoja supera 500.000 celdas.");
      const csv = XLSX.utils.sheet_to_csv(ws, {FS:",", RS:"\n", blankrows:false});
      await webR.FS.writeFile("/tmp/lab_base.csv", new TextEncoder().encode(csv));
      const result = await shelter.captureR(`local({
        nueva <- read.csv("/tmp/lab_base.csv", check.names=TRUE, stringsAsFactors=FALSE, na.strings=c("", "NA"), fileEncoding="UTF-8")
        if (!nrow(nueva)) stop("La hoja no contiene observaciones")
        assign("base", nueva, envir=.GlobalEnv)
        cat(nrow(nueva), "observaciones |", ncol(nueva), "variables\\n")
        cat("Variables en R:", paste(names(nueva), collapse=", "))
      })`, {withAutoprint:true});
      const errors = result.output.filter(x=>x.type==="error");
      if(errors.length) throw new Error(errors.map(x=>x.data?.message || String(x.data)).join(" "));
      imported = true;
      window.labLastRun=null; window.labAnalysis=null; window.labActivityKey=null;
      guide.setColumns((await webR.evalRString('paste(names(base), collapse="\\037")')).split("\x1f"));
      dataMessage.textContent = result.output.map(x=>typeof x.data==="string"?x.data:x.data?.message || "").join(" ");
      const rows = XLSX.utils.sheet_to_json(ws,{header:1,defval:"",blankrows:false,range:{s:range.s,e:{r:Math.min(range.s.r+10,range.e.r),c:range.e.c}}});
      const table = document.createElement("table");
      rows.forEach((row,i)=>{const tr=table.insertRow(); row.forEach(value=>{const cell=document.createElement(i===0?"th":"td"); cell.textContent=String(value); tr.appendChild(cell);});});
      preview.replaceChildren(table);
    } catch(e) { dataMessage.textContent = "Error: " + e.message; }
    finally { try { await shelter.purge(); } finally { busy = false; controls(); } }
  };
  inspectData.onclick = () => { code.value = "dim(base)\nnames(base)\nhead(base)\nsummary(base)"; run.click(); };

return {setBusy(v){busy=v;controls();},isBusy(){return busy;},async importCsv(csv){if(busy)throw Error('Espera a que termine el proceso actual.');await readSource(()=>Promise.resolve(new TextEncoder().encode(csv).buffer));if(!workbook)throw Error(dataMessage.textContent);await loadData.onclick();if(dataMessage.textContent.startsWith('Error:'))throw Error(dataMessage.textContent);}};
}
