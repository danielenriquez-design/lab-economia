(()=>{
 const $=id=>document.getElementById(id), key='econometrics-catalog-v1', progressKey='econometrics-progress-v1';
 const bundled={
  "version": 1,
  "activities": [
    {
      "version": 1,
      "id": "LAB53-DESCRIPTIVA",
      "title": "Explora los ingresos",
      "module": "descriptiva",
      "n": 80,
      "mode": "learn",
      "questions": [
        {
          "text": "¿Qué variable analizaste y cómo se mide?",
          "options": []
        },
        {
          "text": "Registra la media y la mediana de tu muestra.",
          "options": []
        },
        {
          "text": "Interpreta la desviación estándar.",
          "options": []
        },
        {
          "text": "Describe la distribución observada en el histograma.",
          "options": []
        },
        {
          "text": "¿Qué medida de tendencia central elegirías y por qué?",
          "options": []
        }
      ],
      "description": "Media, mediana, dispersión e histograma"
    },
    {
      "version": 1,
      "id": "LAB53-INFERENCIAL",
      "title": "¿La media es 700?",
      "module": "inferencial",
      "n": 100,
      "mode": "learn",
      "questions": [
        {
          "text": "Plantea H0 y H1 para la media de ingreso (valor de referencia: 700).",
          "options": []
        },
        {
          "text": "Indica el nivel de significancia y el tipo de contraste.",
          "options": []
        },
        {
          "text": "Registra el estadístico t y el valor p.",
          "options": []
        },
        {
          "text": "¿Qué decisión tomas respecto de H0 y por qué?",
          "options": []
        },
        {
          "text": "Interpreta el intervalo de confianza.",
          "options": []
        }
      ],
      "description": "Contraste de hipótesis e intervalo de confianza"
    },
    {
      "version": 1,
      "id": "LAB53-TRANSVERSAL",
      "title": "¿Qué explica los ingresos?",
      "module": "transversal",
      "n": 100,
      "mode": "learn",
      "questions": [
        {
          "text": "Identifica Y y X y justifica su elección.",
          "options": []
        },
        {
          "text": "Plantea H0 y H1 para un coeficiente y selecciona las pruebas de diagnóstico.",
          "options": []
        },
        {
          "text": "Registra R² e interpreta el coeficiente de educación.",
          "options": []
        },
        {
          "text": "Registra el valor p de Breusch-Pagan e interpreta la decisión.",
          "options": []
        },
        {
          "text": "¿Qué limitaciones tiene el modelo? Propón una mejora.",
          "options": []
        }
      ],
      "description": "Regresión y diagnóstico"
    },
    {
      "version": 1,
      "id": "LAB53-SERIES",
      "title": "Pronostica las ventas",
      "module": "series",
      "n": 72,
      "mode": "learn",
      "questions": [
        {
          "text": "Identifica la variable y el período temporal.",
          "options": []
        },
        {
          "text": "Explica qué indican ACF y PACF.",
          "options": []
        },
        {
          "text": "Plantea las hipótesis de ADF y registra tu decisión.",
          "options": []
        },
        {
          "text": "Justifica los órdenes del modelo ARIMA y evalúa sus residuos.",
          "options": []
        },
        {
          "text": "Interpreta el pronóstico y sus limitaciones.",
          "options": []
        }
      ],
      "description": "Serie mensual y ARIMA"
    },
    {
      "version": 1,
      "id": "LAB53-PANEL",
      "title": "Compara empresas",
      "module": "panel",
      "n": 100,
      "mode": "learn",
      "questions": [
        {
          "text": "Identifica Y, X, individuo y tiempo.",
          "options": []
        },
        {
          "text": "Explica la diferencia entre MCO agrupado y efectos fijos.",
          "options": []
        },
        {
          "text": "Plantea las hipótesis de Hausman y registra el valor p.",
          "options": []
        },
        {
          "text": "Justifica la elección del modelo y analiza sus supuestos.",
          "options": []
        },
        {
          "text": "Interpreta un coeficiente y explica las limitaciones.",
          "options": []
        }
      ],
      "description": "Efectos fijos y aleatorios"
    }
  ],
  "lessons": [
    {
      "title": "Variables dependientes e independientes",
      "description": "Identifica Y y X antes de estimar un modelo.",
      "file": "micro-variables.mp4",
      "caption": "La variable Y es el resultado que queremos explicar. Las variables X son los factores explicativos. En una regresión de ventas, Y son las ventas y X pueden ser precio y publicidad. Una relación estadística no demuestra causalidad."
    }
  ]
};
 const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??fallback;}catch{return fallback;}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
 const modes=['descriptiva','inferencial','transversal','series','panel'];
 function validActivity(a){return a&&a.version===1&&typeof a.id==='string'&&/^[-\w]{1,60}$/.test(a.id)&&typeof a.title==='string'&&a.title.trim()&&a.title.length<=150&&modes.includes(a.module)&&Number.isInteger(a.n)&&a.n>=40&&a.n<=500&&['learn','evaluation'].includes(a.mode)&&Array.isArray(a.questions)&&a.questions.length>0&&a.questions.length<=20&&a.questions.every(q=>q&&typeof q.text==='string'&&q.text.trim()&&q.text.length<=600&&Array.isArray(q.options)&&q.options.length!==1&&q.options.length<=8&&new Set(q.options).size===q.options.length&&q.options.every(o=>typeof o==='string'&&o.trim()&&o.length<=200));}
 function validCatalog(c){return c?.version===1&&Array.isArray(c.activities)&&c.activities.length<=300&&c.activities.every(validActivity)&&new Set(c.activities.map(a=>a.id)).size===c.activities.length&&Array.isArray(c.lessons)&&c.lessons.length<=100&&c.lessons.every(l=>typeof l.title==='string'&&typeof l.description==='string'&&typeof l.caption==='string'&&typeof l.file==='string'&&/^[a-zA-Z0-9_-]+\.mp4$/.test(l.file));}
 let catalog=read(key,bundled);if(!validCatalog(catalog))catalog=bundled;
 let pending=null, syncing=false;
 function element(tag,text,parent){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;parent.append(e);return e;}
 function go(page){if(window.labShowPage)window.labShowPage(page);else{document.querySelectorAll('[data-page]').forEach(x=>x.hidden=x.dataset.page!==page);document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tab===page)));window.dispatchEvent(new CustomEvent('lab-page',{detail:page}));}window.scrollTo(0,0);}
 function route(page){const inRoute=['datos','guiado','editor','resultados','actividad','informe'].includes(page);$('tabs').hidden=!inRoute;document.querySelector('.route-progress').hidden=!inRoute;document.querySelector('.tools').hidden=true;$('homeButton').hidden=page==='inicio';if(page==='progreso')drawProgress();}
 window.addEventListener('lab-page',e=>route(e.detail));$('homeButton').onclick=()=>go('inicio');
 function selectActivity(a){if(!validActivity(a))return;pending=a;if(window.labChooseActivity){try{window.labChooseActivity(a);pending=null;go('actividad');$('activityStatus').textContent='Confirma tus datos e inicia la actividad.';}catch(e){$('catalogStatus').textContent=e.message;}}else{$('catalogStatus').textContent='Actividad elegida. Esperando el motor R; necesitas conexión para iniciar si no está cargado.';}}
 window.addEventListener('lab-academic-ready',()=>{if(pending)selectActivity(pending);});
 window.labCatalog=()=>catalog;window.labStartCatalogActivity=selectActivity;
 function draw(){const cards=$('catalogCards');cards.replaceChildren();catalog.activities.forEach((a,i)=>{const box=element('article',undefined,cards);box.className='catalog-card';element('small',`${String(i+1).padStart(2,'0')} · ${a.n} datos previstos · ${a.questions.length} preguntas`,box);element('h3',a.title,box);element('p',a.description||'Actividad de práctica',box);element('button','Comenzar',box).onclick=()=>selectActivity(a);});const lessons=$('lessonCards');lessons.replaceChildren();catalog.lessons.forEach(l=>{const b=element('article',undefined,lessons);b.className='catalog-card';element('h3',l.title,b);element('p',l.description,b);const btn=element('button','▶ Ver video corto',b);btn.onclick=()=>{btn.disabled=true;const v=element('video',undefined,b);v.controls=true;v.preload='metadata';v.playsInline=true;v.src=new URL(l.file,location.href).href;v.addEventListener('error',()=>{element('p','Video no disponible. Puedes leer la explicación debajo.',b);});};const d=element('details',undefined,b);element('summary','Leer explicación',d);element('p',l.caption,d);});}
 async function sync(){if(syncing)return;syncing=true;try{const r=await fetch('./catalogo.json',{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();const text=await r.text();if(text.length>1500000)throw Error();const c=JSON.parse(text);if(!validCatalog(c))throw Error();catalog=c;write(key,c);draw();window.dispatchEvent(new CustomEvent("lab-catalog-updated"));$('catalogStatus').textContent=`${c.activities.length} actividades · Catálogo actualizado.`;}catch{$('catalogStatus').textContent=`${catalog.activities.length} actividades disponibles localmente · Sin actualización de internet.`;}finally{syncing=false;}}
 window.addEventListener("lab-curriculum-progress",()=>drawProgress());function drawProgress(){const ids=read(progressKey,[]);let xp=0;try{xp=Number(localStorage.getItem('econometrics-mission-sales-v1'))||0;}catch{}const cp=window.labCurriculumProgress?.();$('progressLocal').textContent=`${cp?`${cp.completed}/${cp.available} temas disponibles completados · `:''}${ids.length} actividades con informe PDF generado · ${xp} XP de mejor marca en la misión.`;}
 window.addEventListener('lab-report-created',e=>{const ids=read(progressKey,[]);if(e.detail&&!ids.includes(e.detail)){ids.push(e.detail);write(progressKey,ids);}drawProgress();});
 $('syncCatalog').onclick=sync;window.addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)sync();});
 function checkLink(){try{const a=new URLSearchParams(location.hash.slice(1)).get('actividad');if(a){if(a.length>50000)throw Error();const cfg=JSON.parse(a);if(!validActivity(cfg))throw Error();selectActivity(cfg);}}catch{$('catalogStatus').textContent='Enlace de actividad inválido.';go('catalogo');}}
 window.addEventListener('hashchange',checkLink);draw();route('inicio');$('catalogStatus').textContent=`${catalog.activities.length} actividades disponibles.`;sync();checkLink();
})();
