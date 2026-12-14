import {helpers} from './interpretacion.js';
import {estadistica} from './estadistica.js';
import {transversal} from './transversal.js';
import {series} from './series.js';
import {panel} from './panel.js';
const $=id=>document.getElementById(id);
const packages={descriptiva:[],inferencial:[],transversal:['lmtest','sandwich','car'],series:['tseries'],panel:['plm','lmtest','sandwich']};
export function setupGuide({webR,code,setBusy}){
 let cols=[],busy=false;
 const update=()=>{const m=$('modulo').value; for(const [id,show] of Object.entries({camposX:['transversal','panel'].includes(m),camposTiempo:['series','panel'].includes(m),camposPanel:m==='panel',camposSerie:m==='series',camposInferencia:m==='inferencial'})) $(id).hidden=!show;
 $('generar').disabled=busy||!cols.length; $('paquetes').disabled=busy||!packages[m].length;
 $('guiaInfo').textContent=packages[m].length?'Paquetes del módulo: '+packages[m].join(', ')+'. Prepáralos si deseas ejecutar todas las pruebas.':'No requiere paquetes adicionales.';
 };
 $('modulo').onchange=update;
 $('paquetes').onclick=async()=>{const list=packages[$('modulo').value];setBusy(true);$('paqueteEstado').textContent='Preparando paquetes; requiere conexión.';try{await webR.installPackages(list);$('paqueteEstado').textContent='Solicitud de instalación completada. El código verificará cada paquete al utilizarlo.';}catch(e){$('paqueteEstado').textContent='No se pudieron preparar todos los paquetes: '+e.message;}finally{setBusy(false);}};
 $('generar').onclick=()=>{try{const mode=$('modulo').value, y=$('y').value,time=$('tiempo').value,id=$('individuo').value,x=[...$('xs').querySelectorAll('input:checked')].map(v=>v.value);const alpha=Number($('alpha').value),mu=Number($('mu').value),freq=Number($('freq').value),h=Number($('horizonte').value),order=$('orden').value.replace(/\s/g,'');
 if(['transversal','panel'].includes(mode)&&(!x.length||x.includes(y)))throw Error('Selecciona explicativas distintas de la dependiente.');
 if(mode==='panel'&&new Set([y,...x,time,id]).size!==x.length+3)throw Error('Selecciona identificador y tiempo distintos de las variables del modelo.');
 if(mode==='series'&&(y===time||!Number.isInteger(freq)||freq<1||freq>365||!Number.isInteger(h)||h<1||h>100||!/^\d{1,2},\d{1,2},\d{1,2}$/.test(order)||order.split(',').some(n=>Number(n)>10)))throw Error('Revisa tiempo, frecuencia, horizonte y orden ARIMA (0 a 10).');
 if(!Number.isFinite(mu))throw Error('Media hipotética inválida.');
 const q=JSON.stringify;const args={mode,y:q(y),x:x.map(q),time:q(time),id:q(id),freq,h,order,mu};const fn={descriptiva:estadistica,inferencial:estadistica,transversal,series,panel}[mode];code.value=`# LAB ECONOMÍA | ${mode}\nalpha <- ${alpha}\n`+helpers+'\n'+fn(args);code.scrollIntoView({behavior:'smooth',block:'center'});$('paqueteEstado').textContent='Código generado. Revisa y pulsa Ejecutar código R.';
 }catch(e){$('paqueteEstado').textContent=e.message;}};
 update();return {setBusy(v){busy=v;update();},setColumns(names){cols=names.filter(Boolean);for(const id of ['y','tiempo','individuo']){$(id).replaceChildren(...cols.map(n=>new Option(n,n)));}if(cols.length>1)$('tiempo').selectedIndex=1;if(cols.length>2)$('individuo').selectedIndex=2;$('xs').replaceChildren(...cols.map(n=>{const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=n;l.append(c,document.createTextNode(n));return l;}));update();}};
}
