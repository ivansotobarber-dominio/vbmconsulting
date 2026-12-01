import {OBJECTIVES} from './model-v6.mjs';
import {filteredLibrary,objectiveLabels} from './library-controller-v6.mjs';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<i data-lucide="${n}" aria-hidden="true"></i>`;
export function tagFields(exercise){return `<fieldset class="objective-tags"><legend>Objetivos de biblioteca</legend>${Object.entries(OBJECTIVES).map(([id,label])=>`<label><input type="checkbox" name="objectiveTags" value="${id}" ${exercise.objectiveTags.includes(id)?'checked':''}>${label}</label>`).join('')}</fieldset>`;}
export function libraryView(state,ui,selected){
  return `<section class="library-catalog"><div class="section-heading"><h1 tabindex="-1">Biblioteca local</h1><button class="secondary" data-action="v6-new-exercise">${icon('plus')}Crear ejercicio</button></div><div class="library-filters"><div><label for="v6-search">Buscar ejercicios</label><input id="v6-search" type="search" value="${esc(ui.query)}"></div><div><label for="v6-objective">Objetivo</label><select id="v6-objective"><option value="">Todos</option><option value="unclassified" ${ui.filter==='unclassified'?'selected':''}>Sin clasificar</option>${Object.entries(OBJECTIVES).map(([k,v])=>`<option value="${k}" ${ui.filter===k?'selected':''}>${v}</option>`).join('')}</select></div><button class="icon-button secondary" data-action="v6-clear-filter" title="Limpiar filtros" aria-label="Limpiar filtros">${icon('filter-x')}</button></div><div id="v6-results">${libraryResults(state,ui,selected)}</div><div class="library-copy"><label for="v6-destination">Copiar a sesión</label><select id="v6-destination"><option value="">Elegir destino explícito</option>${state.sessions.map(s=>`<option value="${esc(s.id)}" ${ui.destination===s.id?'selected':''}>${s.date} · ${esc(s.title)}</option>`).join('')}</select><button class="secondary" data-action="v6-copy-session" ${!selected||!state.sessions.length?'disabled':''}>${icon('copy-plus')}Copiar ejercicio seleccionado</button>${!state.sessions.length?'<p>Sin sesiones de destino.</p><button class="secondary" data-action="new-session">'+icon('calendar-plus')+'Crear sesión</button>':''}</div></section>`;
}
export function libraryResults(state,ui,selected){const items=filteredLibrary(state,ui);return `<p role="status">${items.length} de ${state.library.length} ejercicios</p><div class="library-choices">${items.map(t=>`<button class="session-choice" data-action="v6-select-library" data-id="${esc(t.id)}" aria-pressed="${selected===t.id}"><strong>${esc(t.title)}</strong><small>${esc(objectiveLabels(t))}</small></button>`).join('')||'<p>Sin resultados.</p>'}</div>`;}
const navigationActions={'ux-return':'back','ux-session-library':'library','ux-own':'v6-goto','ux-rival':'v6-goto','ux-player':'v7-own-player','ux-roster-list':'v5-select-player'};
const command=(action,label,symbol,extra='')=>`<button type="button" class="secondary" data-action="${navigationActions[action]??action}" data-ux-action="${action}" ${extra}>${icon(symbol)}${label}</button>`;

export function filterRoster(query=''){
  const nodes=[...document.querySelectorAll('.roster-desktop-list [data-action="v5-select-player"]')];
  let count=0;
  for(const node of nodes){node.hidden=!node.textContent.toLocaleLowerCase('es').includes(query.toLocaleLowerCase('es'));if(!node.hidden)count++;}
  const status=document.querySelector('#ux-roster-results');if(status)status.textContent=count?`${count} de ${nodes.length} jugadores`:'Sin resultados';
}

export function enhanceWorkspace({view,session,playerId,players,returnLabel,rosterQuery,libraryDestination}){
  const root=document.querySelector('#view-panel');
  if(['summary','print8','projection8','presentation','academy','home'].includes(view))return;
  const heading=root.querySelector('.view-heading'),print=root.querySelector(':scope > .v8m-view-actions [data-action="v8m-print-context"]');
  if(heading&&print){let actions=heading.querySelector('.heading-actions');if(!actions){actions=document.createElement('div');actions.className='heading-actions';heading.append(actions);}const old=print.parentElement;actions.prepend(print);if(!old.children.length)old.remove();}
  if(returnLabel)root.insertAdjacentHTML('afterbegin',`<nav class="ux-return" aria-label="Contexto de origen">${command('ux-return',`Volver a ${esc(returnLabel)}`,'arrow-left')}</nav>`);
  if(view==='week'&&session&&document.querySelector('#session-edit')){
    const workspace=document.querySelector('.session-workspace');
    workspace.insertAdjacentHTML('afterbegin',`<section class="ux-session-context" aria-label="Sesión seleccionada"><div><span class="ux-context-label">${esc(session.date)}</span><h2>${esc(session.title)}</h2></div><div class="ux-context-actions">${command('ux-session-library','Biblioteca','library')}${command('ux-session-board','Pizarra','waypoints')}${command('ux-participants','Participantes','users',!root.querySelector('#exercise-participants')?'disabled':'')}${command('ux-called','Convocatoria','list-checks')}<button class="primary" type="submit" form="session-edit">${icon('check')}Guardar sesión</button></div></section>`);
    const catalog=workspace.querySelector('.planning-library');
    if(catalog){const details=document.createElement('details');details.className='ux-secondary';details.open=session.tasks.length===0;details.innerHTML='<summary>Biblioteca rápida y destino de copia</summary>';catalog.before(details);details.append(catalog);}
    document.querySelector('#session-edit details')?.setAttribute('id','ux-session-participants');
  }
  const sheet=root.querySelector('.exercise-sheet'),form=sheet?.querySelector('#exercise-form'),board=sheet?.querySelector('.v7-tactical-workspace');
  if(sheet&&form&&board){
    const title=sheet.querySelector('.inline-board-title');form.before(title,board);
    const details=document.createElement('details');details.className='ux-exercise-details';details.id='ux-exercise-details';details.open=view==='library';details.innerHTML='<summary>Ficha y objetivos del ejercicio</summary>';board.after(details);details.append(form);
    const plan=sheet.querySelector('#v4-plan-exercise');if(plan)details.append(plan);
  }
  if(view==='library'&&libraryDestination)root.querySelector('.library-copy')?.insertAdjacentHTML('afterbegin',`<p class="ux-copy-context">Destino seleccionado: <strong>${esc(libraryDestination.title)}</strong> · ${esc(libraryDestination.date)}</p>`);
  if(view==='match'||view==='board'){
    const own=players.find(p=>p.id===playerId)??players[0];
    const actions=`<nav class="ux-match-context" aria-label="Preparación y plantilla">${view==='match'?command('ux-own','Nuestro equipo','scan-eye')+command('ux-rival','Rival','scan-eye'):''}${own?command('ux-player',`Ficha · ${esc(own.name)}`,'user-round',`data-id="${esc(own.id)}"`):''}</nav>`;
    const anchor=root.querySelector('.view-heading');if(anchor)anchor.after(document.createRange().createContextualFragment(actions));else root.insertAdjacentHTML('afterbegin',actions);
  }
  if(view==='roster'){
    const secondary=root.querySelector('.v8d-root');if(secondary){const details=document.createElement('details');details.className='ux-secondary';details.id='ux-roster-secondary';details.innerHTML='<summary>Rivales y planes complementarios</summary>';secondary.before(details);details.append(secondary);}
    const search=root.querySelector('#v5-search');if(search){search.value=rosterQuery;search.insertAdjacentHTML('afterend','<p id="ux-roster-results" class="ux-result-status" role="status"></p>');filterRoster(rosterQuery);}
    root.querySelector('.roster-content')?.insertAdjacentHTML('afterbegin',`<div class="ux-roster-back">${command('ux-roster-list','Resultados de plantilla','list-filter')}</div>`);
  }
  for(const button of root.querySelectorAll('.icon-button[aria-label]:not([title])'))button.title=button.getAttribute('aria-label');
}
