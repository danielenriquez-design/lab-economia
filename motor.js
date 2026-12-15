import {setupAcademic} from "./academico.js?v=511";
import {examples} from "./ejercicios.js";
import {setupGuide} from "./guiado.js?v=511";
import {setupData} from "./datos.js?v=511";


export function showPage(page){if(window.labBeforePage&&!window.labBeforePage(page))return;document.querySelectorAll('[data-page]').forEach(el=>el.hidden=el.dataset.page!==page);document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tab===page)));window.dispatchEvent(new CustomEvent('lab-page',{detail:page}));}
document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>showPage(el.dataset.tab));
window.labShowPage=showPage;
const code = document.getElementById("code");
const output = document.getElementById("output");
const status = document.getElementById("status");
const plots = document.getElementById("plots");
const run = document.getElementById("run");

document.getElementById("examples")
.addEventListener("change", function() {
  if (examples[this.value]) {
    code.value = examples[this.value];
  }
});

document.getElementById("clear").onclick = () => {
  output.textContent = "";
  plots.replaceChildren();
};

document.getElementById("download").onclick = () => {
  const file = new Blob(
    [code.value + "\n\nRESULTADOS\n\n" + output.textContent],
    {type: "text/plain;charset=utf-8"}
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "resultados_econometrics.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

try {

  const { WebR } = await import(
    "https://webr.r-wasm.org/latest/webr.mjs"
  );

  const webR = new WebR();

  await webR.init();

  const shelter = await new webR.Shelter();

  status.textContent = "Motor R listo para trabajar.";
  status.style.background = "#dcfce7";
  run.disabled = false;

  const guide = setupGuide({webR,code, setBusy:v=>data.setBusy(v)});
  const data = setupData({webR,shelter,guide,run,code});
  setupAcademic({webR,guide,data,code,output,plots});
  window.labImportBusinessCsv=async csv=>{window.labLeaveActivity?.(); await data.importCsv(csv);showPage("guiado");};
  run.onclick = async () => {
    const executedCode=code.value; window.labLastRun=null;

    data.setBusy(true);
    showPage("resultados");
    output.textContent = "Procesando...";
    plots.replaceChildren();

    try {

      const result = await shelter.captureR(executedCode, {
        withAutoprint: true
      });

      output.textContent = result.output
        .map(item => {
          if (typeof item.data === "string") {
            return item.data;
          }
          return item.data?.message || String(item.data);
        })
        .join("\n") || "Ejecución completada.";

      for (const image of result.images) {

        const canvas = document.createElement("canvas");

        canvas.width = image.width;
        canvas.height = image.height;

        canvas.getContext("2d").drawImage(image, 0, 0);

        plots.appendChild(canvas);
      }

      window.labLastRun={code:executedCode,output:output.textContent,graphs:[...plots.querySelectorAll('canvas')].map(c=>c.toDataURL('image/png')),date:new Date().toISOString(),activityKey:window.labActivityKey||null,analysis:window.labAnalysis||null,hasError:result.output.some(x=>x.type==='error')};
      window.dispatchEvent(new Event('lab-run'));
    } catch (error) {

      output.textContent = "Error: " + error.message;

    } finally {

      try {
        await shelter.purge();
      } finally {
        data.setBusy(false);window.labRefreshRoute?.();
      }

    }
  };

} catch (error) {

  status.textContent =
    "No se pudo iniciar R. Recarga la página y comprueba tu conexión.";

  output.textContent = String(error);

}

