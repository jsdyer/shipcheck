import {shareLine} from './share.mjs'
import {later,gap,calls,matches,summary} from './model.mjs?v=20261229'
const data=await fetch('./data/ships.json').then(r=>r.json())
for(const name of [...data.rows.map(r=>r.ship),...data.orphan.map(r=>r[0])]){
 if (/[<>&"]/.test(name)) throw Error("Invalid ship label")
}
const $=s=>document.getElementById(s), rows=data.rows, names={VAN:'Vancouver',VIC:'Victoria'};
const missing=[...new Set(data.orphan.map(a=>a[0]))].sort().map(ship=>({ship:ship,score:null,date:'',perfect:'',calls:data.orphan.filter(a=>a[0]===ship).map(a=>a.slice(1))}));
const views={
 all:['All CDC ships',rows,'Every ship in the Green Sheet. Select a name to see the underlying dates.'],
 perfect:['Rolling 100 list',rows.filter(r=>r.perfect),'Thirty names link to the same inspection in both reports. They have only one visible result here.'],
 later:['After a 100',rows.filter(later),'These ships had a later score on the Green Sheet. There could be other inspections between the two dates.'],
 gap:['Unlisted 100s',rows.filter(gap),'These 2026 scores of 100 are on the Green Sheet. Their names were absent from the rolling 100 report in this capture.'],
 low:['Below 86',rows.filter(r=>r.score<86),'The CDC classified these results as unsatisfactory on the dates shown. Check the official record for any follow-up.'],
 missing:['Unmatched BC names',missing,'The schedule spelling has no exact CDC match here. An abbreviation or alias might explain it. No score was assigned.']
};
let view='all',chosen='Carnival Breeze',visible=[];
// Reuse formatters when typing through the list of dated results.
const calendar=short=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',...(!short&&{year:'numeric'}),timeZone:'UTC'})
const fullDate=calendar(false), shortDate=calendar(true)
const date=(v,short=false)=>(short?shortDate:fullDate).format(new Date(v+'T12:00:00Z'))
const link=(url,title)=>'<a target="_blank" rel="noreferrer" href="'+url+'">'+title+' ↗</a>';
const latest='https://wwwn.cdc.gov/inspectionquerytool/InspectionGreenSheetRpt.aspx',perfect='https://wwwn.cdc.gov/inspectionquerytool/inspectionwith100score.aspx';
const full='https://wwwn.cdc.gov/InspectionQueryTool/InspectionDetailReport.aspx?ColI=MjM2ODA1MDE%3D-MG8u8VzCf%2Bs%3D';
function stops(r){return calls(r,$('port').value,$('visit').value)}
function showDay(record){
 const d=$('visit').value,place=$('port').value,info=$('ondate')
 info.hidden=!d
 info.replaceChildren()
 if(!d)return
 if(!/^2027-/.test(d)){info.textContent='This snapshot covers only 2027. Choose a date in 2027.';return}
 const {entries,unresolved}=summary([...rows,...missing],place,d)
 info.open=!record
 const tag=document.createElement('summary')
 tag.textContent=date(d)+' · '+(names[place]||'Both ports')+' · '+entries+' scheduled '+(entries===1?'entry':'entries')+(unresolved?' · '+unresolved+' unmatched':'')
 info.append(tag)
 const text=document.createElement('div')
 text.textContent=entries?(entries-unresolved)+' matched by name, '+unresolved+' without a match. Totals include all ship names before the search and report filters.':'No scheduled entries in this capture. The schedule may change.'
 info.append(text)
 if(unresolved){
  const button=document.createElement('button')
  button.textContent=view==='missing'?'Show matched ships':'Show unmatched names'
  button.onclick=()=>{view=view==='missing'?'all':'missing';chosen='';$('q').value='';render()}
  info.append(button)
 }
 for(const code of ['VAN','VIC']){
  if(names[place] && place!==code)continue
  const a=document.createElement('a')
  a.href='https://coolcode.ca/portwindow/?port='+code+'&date='+d+'#timeline'
  a.textContent=names[code]+' schedule ↗'
  info.append(a)
 }
}
function recordLink(r){
 const params=new URLSearchParams()
 if(r)params.set('ship',r.ship)
 if(view!=='all')params.set('view',view)
 if($('visit').value)params.set('date',$('visit').value)
 if($('port').value)params.set('port',$('port').value)
 return location.origin+location.pathname+(params.size?'#'+params:'')
}
function loadRecord(){
 const params=new URLSearchParams(location.hash.slice(1))
 view=Object.hasOwn(views,params.get('view'))?params.get('view'):'all'
 chosen=params.get('ship')||'Carnival Breeze'
 $('visit').value=/^2027-\d\d-\d\d$/.test(params.get('date'))?params.get('date'):''
 $('port').value=['VIC','VAN','BC'].includes(params.get('port'))?params.get('port'):''
 $('q').value=''
 // Respect direct links to sections, including controls inside closed disclosures.
 const target=$(location.hash.slice(1))
 if(target) revealSection(target)
 render(params.has('ship'),!!target)
}
function revealSection(el){
 const group=el.closest('details')
 if(group)group.open=true
}
function card(r,keepAnchor=false){
 if(!keepAnchor)history.replaceState(null,'',recordLink(r))

 if(!r){
  const term=$('q').value.trim()
  const alternate=term && ['all','missing'].find(key=>views[key][1].some(row=>matches(row,'',term)))
  $('detail').innerHTML='<h3>No matching ships</h3><p>Try a shorter name or change the filters.</p>'
  if(alternate){
   const button=document.createElement('button')
   button.id='broaden'
   button.textContent=alternate==='missing'?'Check unmatched BC names':'Search all CDC ships'
   button.onclick=()=>{reset(term,alternate);$('q').focus()}
   $('detail').append(button)
  }
  return
 }
 const num=(lab,n,d)=>'<div class="number '+(n<86?'low':'')+'"><small>'+lab+'</small><b>'+n+'</b><time datetime="'+d+'">'+date(d)+'</time></div>';
 let s='<div class="reading"><h3>'+r.ship+'</h3>';
 if(r.score!==null){
 const changed=later(r)
 const status=r.score<86?'Unsatisfactory':'Satisfactory'
 s+='<div class="scoreline">'+(changed?num('Rolling 100',100,r.perfect)+'<b aria-label="then">→</b>':'')+num('Latest CDC',r.score,r.date)+'</div>';
 s+='<p class="verdict"><b>'+status+'</b> · 86 required on that date. Conditions can change.</p>'
 const context=changed?(100-r.score)+' point'+(r.score===99?'':'s')+' lower than the listed 100.':r.perfect?'Both reports show this one inspection.':gap(r)?'The Green Sheet shows a 100 for this ship in 2026, but it was missing from the rolling 100 list.':'This ship was absent from the rolling 100 list.'
 if(changed)s+='<p class="change">'+context+'</p>'
 if(r.ship==='Celebrity Xcel')s+='<div class="note"><b>11 entries under “Violation”</b><br>The report lists missing wording on a safety sign and low light at a storage rack. Some item numbers recur. '+link(full,'Read the CDC report')+'</div>';
 s+='<div class="flex">'+link(latest,'Green Sheet')+(r.perfect?link(perfect,'Rolling 100 list'):'')+link('https://wwwn.cdc.gov/inspectionquerytool/InspectionSearch.aspx','Search history')+'</div>';
 s+='</div><div class="more-record">'
 const y=r.score, range=document.createElement('div')
 range.className='range'
 const tick=document.createElement('span')
 tick.style.left=String(y/100*100)+'%'
 range.append(tick)
 const count=rows.filter(x=>x.score===y).length
 s+='<details class="distribution"><summary>Compare with all '+rows.length+' ships</summary>'+(changed?'':'<p>'+context+'</p>')+'<div class="tag">U.S. CDC · Vessel Sanitation Program</div><div class="track">'+range.outerHTML+'</div><div class="ends"><span>0</span><span>86 · cutoff</span><span>100</span></div>'+count+' '+(count===1?'ship has':'ships have')+' this same score. The latest inspection dates differ by ship.</details>'
 }
 else s+='<p>No exact name match in the U.S. snapshot. A blank score says nothing about inspection status.</p></div><div class="more-record">';
 const cs=stops(r);
 s+='<div class="stop"><div class="tag">2027 BC schedule</div>';
 if(cs.length===0)s+='<p>No exact name match. Other spellings are possible.</p>';
 else{
 s+='<p>Choose a date to see the full schedule. Dates may change.</p>';
 for(let code of ['VAN','VIC']){
 let calls=cs.filter(([port])=>port===code).sort((a,b)=>a[1].localeCompare(b[1]));
 if(calls.length)s+='<strong>'+names[code]+' · '+calls.length+' '+(calls.length===1?'entry':'entries')+'</strong><div class="dates">'+calls.map(([p,d])=>link('https://coolcode.ca/portwindow/?port='+p+'&amp;date='+d+'#timeline',date(d,true))).join('')+'</div>';
 }
 }
 $('detail').innerHTML=s+'</div><a class="mobile" href="#explore">↑ Back to search</a></div>';
 shareLine($('detail').querySelector('.more-record'),()=>recordLink(r))
}
function render(record=false,keepAnchor=false){
 showDay(record)
 const list=$('list'),search=$('q').value.trim().toLowerCase(),port=$('port').value,order=$('sort').value;
 document.querySelectorAll('#pills button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
 const active=[view!=='all' && views[view][0],names[port]||(port==='BC' && !$('visit').value && 'Either port'),order!=='name' && $('sort').selectedOptions[0].textContent].filter(Boolean)
 $('active').textContent=active.length?' · '+active.join(' · '):''
 $('hint').textContent=view==='all'?'':views[view][2];
 visible=views[view][1].filter(r=>matches(r,port,search,$('visit').value));
 visible.sort((a,b)=>(order==='date'?b.date.localeCompare(a.date):order==='score'?a.score-b.score:0)||a.ship.localeCompare(b.ship));
 if(!visible.some(r=>r.ship===chosen))chosen=visible[0]?.ship||'';
 let n=visible.length,c=visible.reduce((s,r)=>s+stops(r).length,0);
 $('count').textContent=n+' '+(view==='missing'?'schedule name':'ship')+(n===1?'':'s')+($('visit').value && n===c?' in view':port||$('visit').value||view==='missing'?' • '+c+' scheduled '+(c===1?'entry':'entries'):'');
 $('download').disabled=n===0;
 $('find').disabled=n===0;
 list.innerHTML=visible.map((r,i)=>'<button class="row" data-idx="'+i+'" aria-current="'+(chosen===r.ship)+'"><div>'+r.ship+'<span>'+(r.date?date(r.date):'Unmatched')+(r.calls.length?' · '+stops(r).length+' BC '+(stops(r).length===1?'call':'calls'): '')+'</span></div><b class="'+(r.score!==null&&r.score<86?'warn':'')+'">'+(later(r)?'100 → ':'')+(r.score??'—')+'</b><i>›</i></button>').join('');
 $('explore').classList.toggle('record-first',record || n<=1)
 $('explore').classList.toggle('single',n===1)
 $('q').placeholder=record?'Find another ship':'Try Carnival Breeze'
 card(visible.find(r=>r.ship===chosen),keepAnchor);
 const picked=list.querySelector('[aria-current=true]')
 list.scrollTop=0
 if(picked && n>1)list.scrollTop=Math.max(0,picked.getBoundingClientRect().top-list.getBoundingClientRect().top-4)
}
function choose(ship,focus=false){
 chosen=ship;let pre=$('list').querySelector('[aria-current=true]');if(pre)pre.setAttribute('aria-current','false');
 const ix=visible.findIndex(z=>z.ship===ship);
 $('list').children[ix].setAttribute('aria-current','true');card(visible[ix]);
 if(focus){
  $('explore').classList.add('record-first')
  $('detail').focus({preventScroll:true})
  $('detail').scrollIntoView({block:'start'})
 }
}
$('list').onclick=e=>{const r=e.target.closest('.row');if(r)choose(visible[Number(r.dataset.idx)].ship,matchMedia('(max-width:740px)').matches)};
$('pills').innerHTML=Object.entries(views).map(([k,v])=>'<button data-view="'+k+'">'+v[0]+' · '+v[1].length+'</button>').join('');
$('pills').onclick=e=>{let k=e.target.dataset.view;if(!k)return;view=k;chosen='';$('q').value='';render()};
function reset(ship='',report='all'){$('visit').value='';view=report;$('q').value=ship;$('port').value='';$('sort').value='name';chosen=ship;render()}
$('clear').onclick=()=>{reset();$('q').focus()}
$('find').onclick=()=>{if(chosen)choose(chosen,true)}
$('q').onkeydown=e=>{
 if(e.key==='Enter' && !e.isComposing && chosen)choose(chosen,true)
}
$('q').oninput=()=>{chosen='';render()};
$('sort').onchange=$('port').onchange=()=>{chosen='';render()};
document.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{reset(btn.dataset.pick);(matchMedia('(max-width:740px)').matches?$('detail'):$('explore')).scrollIntoView({block:'start'});$('detail').focus({preventScroll:true})});
$('download').onclick=()=>{
 const csv=[['ship_name','latest_cdc_date','latest_cdc_score','rolling_100_date','vancouver_dates','victoria_dates','source_snapshot'],...visible.map(r=>[r.ship,r.date,r.score??'',r.perfect,...['VAN','VIC'].map(port=>stops(r).filter(c=>c[0]===port).map(c=>c[1]).join(' | ')),'2026-12-22'])].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='cruise-'+view+'-2026-12-22.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
};
$('visit').onchange=()=>{chosen='';render()}
$('dayclear').onclick=()=>{$('visit').value='';render()}
$('may').onclick=()=>{view='all';$('q').value='';$('port').value='BC';chosen='Anthem of the Seas';$('visit').value='2027-05-07';render()}
document.querySelector('a[href="#methods"]').onclick=()=>{$('methods').open=true}
$('detail').addEventListener('click',e=>{
 if(e.target.closest('a[href="#explore"]')&&!e.button&&!e.altKey&&!e.shiftKey&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault()
  if(location.hash!=='#explore')history.pushState(null,'','#explore')
  $('explore').classList.remove('record-first')
  $('explore').scrollIntoView({block:'start'})
  $('q').focus({preventScroll:true})
 }
})
window.addEventListener('hashchange',()=>{
 if(location.hash.includes('='))loadRecord()
 else{
  const target=$(location.hash.slice(1))
  if(target)revealSection(target)
 }
})
loadRecord()
document.body.appendChild(document.createElement('span')).id='ready'
