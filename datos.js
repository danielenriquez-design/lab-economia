export function setupData({webR,shelter,guide,run,code}) {
  const fileInput = document.getElementById("dataFile");
  const sheet = document.getElementById("sheet");
  const loadData = document.getElementById("loadData");
  const inspectData = document.getElementById("inspectData");
  const dataMessage = document.getElementById("dataMessage");
  const preview = document.getElementById("preview");
  let workbook, XLSX, busy = false, imported = false;
  function controls() {
    guide.setBusy(busy);
    run.disabled = busy;
    fileInput.disabled = busy;
    sheet.disabled = busy || !workbook;
    loadData.disabled = busy || !workbook;
    inspectData.disabled = busy || !imported;
  }
  controls();
  dataMessage.textContent = "Selecciona un archivo de hasta 10 MB.";
  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    if (!file) return;
    busy = true; workbook = null; sheet.replaceChildren(); controls();
    dataMessage.textContent = "Leyendo archivo...";
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error("El archivo supera 10 MB.");
      XLSX ??= await import("https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs");
      workbook = XLSX.read(await file.arrayBuffer(), {type:"array", raw:true});
      for (const name of workbook.SheetNames) sheet.add(new Option(name,name));
      dataMessage.textContent = "Selecciona la hoja y pulsa Importar a R. La vista anterior se conserva hasta importar correctamente.";
    } catch(e) { workbook = null; dataMessage.textContent = "Error: " + e.message; }
    finally { busy = false; controls(); }
  };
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

return {setBusy(v){busy=v;controls();}};
}
