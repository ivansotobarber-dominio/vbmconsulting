import {config} from './config.mjs';

for(const a of document.querySelectorAll('[data-demo]'))a.href=config.demoUrl;
for(const a of document.querySelectorAll('[data-contact]'))a.href=config.contact;
const views={
 plan:{src:'planificacion-demo.png',alt:'Planificación semanal de Terreno con sesiones de entrenamiento de la demo.',caption:'Planificación · Sesiones, biblioteca de tareas y preparación de la semana.'},
 match:{src:'partido-demo.png',alt:'Preparación de partido en Terreno, con las pizarras de situaciones de juego.',caption:'Partido · Pizarras por situación, consignas y preparación del equipo.'},
 roster:{src:'plantilla-demo.png',alt:'Plantilla de jugadores adultos ficticios de Terreno.',caption:'Plantilla · Jugadores y contexto deportivo del equipo ficticio.'}
};
const tabs=[...document.querySelectorAll('[data-view]')];
function select(tab){
 const view=views[tab.dataset.view];
 for(const button of tabs){const active=button===tab;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;}
 const image=document.querySelector('#product-image');image.src='./assets/'+view.src;image.alt=view.alt;
 document.querySelector('#product-caption').textContent=view.caption;
 document.querySelector('#product-preview').setAttribute('aria-labelledby',tab.id);
}
for(const [index,tab] of tabs.entries()){
 tab.addEventListener('click',()=>select(tab));
 tab.addEventListener('keydown',e=>{
  const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:e.key==='ArrowRight'?(index+1)%tabs.length:e.key==='ArrowLeft'?(index+tabs.length-1)%tabs.length:null;
  if(next!==null){e.preventDefault();select(tabs[next]);tabs[next].focus();}
 });
}
