import {later,gap,calls,matches} from './model.mjs'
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
const date=(v,short=false)=>new Date(v+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',...(!short&&{year:'numeric'}),timeZone:'UTC'});
const link=(url,title)=>'<a target="_blank" rel="noreferrer" href="'+url+'">'+title+' ↗</a>';
const latest='https://wwwn.cdc.gov/inspectionquerytool/InspectionGreenSheetRpt.aspx',perfect='https://wwwn.cdc.gov/inspectionquerytool/inspectionwith100score.aspx';
const full='https://wwwn.cdc.gov/InspectionQueryTool/InspectionDetailReport.aspx?ColI=MjM2ODA1MDE%3D-MG8u8VzCf%2Bs%3D';
function stops(r){return calls(r,$('port').value)}
function card(r){
 if(!r){$('detail').innerHTML='<h3>No matching ships</h3><p>Try part of the name, reset the filters or check the unmatched BC names.</p>';return}
 const num=(lab,n,d)=>'<div class="number '+(n<86?'low':'')+'"><small>'+lab+'</small><b>'+n+'</b><time datetime="'+d+'">'+date(d)+'</time></div>';
 let s='<div class="tag">'+(r.score===null?'Schedule name only':'U.S. CDC • Vessel Sanitation Program')+'</div><h3>'+r.ship+'</h3>';
 if(r.score!==null){
 s+='<div class="scoreline">'+(later(r)?num('Rolling list',100,r.perfect)+'<b>→</b>':'')+num('Green Sheet',r.score,r.date)+'</div>';
 s+='<p><b>'+(r.score<86?'Unsatisfactory':'Satisfactory')+'</b> on '+date(r.date)+'. '+(later(r)?(100-r.score)+' point'+(r.score===99?'':'s')+' lower than the listed 100.':r.perfect?'Both reports show this one inspection.':gap(r)?'This 2026 score of 100 appears only in the Green Sheet of the two lists we checked.':'The rolling list contains no match for this ship in our snapshot.')+'</p>';
 if(r.ship==='Celebrity Xcel')s+='<div class="note"><b>11 entries under “Violation”</b><br>The April 22 report includes missing wording on a safety sign and low light at a storage rack. Some item numbers recur. '+link(full,'Read the CDC report')+'</div>';
 s+='<div class="flex">'+link(latest,'Green Sheet')+(r.perfect?link(perfect,'Rolling 100 list'):'')+link('https://wwwn.cdc.gov/inspectionquerytool/InspectionSearch.aspx','Search history')+'</div>';
 }else s+='<p>No exact name match in the U.S. snapshot. A blank score says nothing about inspection status.</p>';
 const cs=stops(r);
 s+='<div class="stop"><div class="tag">2027 BC schedule</div>';
 if(cs.length===0)s+='<p>No exact match on either captured schedule. Other spellings are possible.</p>';
 else{
 s+='<p>Open any day in Port Window to see the other scheduled ships. The live schedule may have changed.</p>';
 for(let code of ['VAN','VIC']){
 let calls=cs.filter(([port])=>port===code).sort((a,b)=>a[1].localeCompare(b[1]));
 if(calls.length)s+='<strong>'+names[code]+' · '+calls.length+' '+(calls.length===1?'entry':'entries')+'</strong><div class="dates">'+calls.map(([p,d])=>link('https://coolcode.ca/portwindow/?port='+p+'&amp;date='+d+'#timeline',date(d,true))).join('')+'</div>';
 }
 }
 $('detail').innerHTML=s+'</div><a class="mobile" style="display:none;margin-top:18px" href="#explore">↑ Back to search</a>';
}
function render(reset=true){
 const list=$('list'),search=$('q').value.trim().toLowerCase(),port=$('port').value,order=$('sort').value;
 document.querySelectorAll('#pills button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
 $('hint').textContent=views[view][2];
 visible=views[view][1].filter(r=>matches(r,port,search));
 visible.sort((a,b)=>(order==='date'?b.date.localeCompare(a.date):order==='score'?a.score-b.score:0)||a.ship.localeCompare(b.ship));
 if(!visible.some(r=>r.ship===chosen))chosen=visible[0]?.ship||'';
 let n=visible.length,c=visible.reduce((s,r)=>s+stops(r).length,0);
 $('count').textContent=n+' '+(view==='missing'?'schedule name':'ship')+(n===1?'':'s')+(port||view==='missing'?' • '+c+' scheduled '+(c===1?'entry':'entries'):'');
 $('download').disabled=n===0;
 list.innerHTML=visible.map((r,i)=>'<button class="row" data-idx="'+i+'" aria-current="'+(chosen===r.ship)+'"><div>'+r.ship+'<span>'+(r.date?date(r.date):'Unmatched')+(r.calls.length?' · '+stops(r).length+' BC '+(stops(r).length===1?'call':'calls'): '')+'</span></div><b class="'+(r.score!==null&&r.score<86?'warn':'')+'">'+(later(r)?'100 → ':'')+(r.score??'—')+'</b><i>›</i></button>').join('')||'<p class="muted">No results in this view.</p>';
 card(visible.find(r=>r.ship===chosen));
 if(reset){list.scrollTop=0;const picked=list.querySelector('[aria-current=true]');if(picked)list.scrollTop=Math.max(0,picked.getBoundingClientRect().top-list.getBoundingClientRect().top-60)}
}
function choose(ship,focus=false){
 chosen=ship;let pre=$('list').querySelector('[aria-current=true]');if(pre)pre.setAttribute('aria-current','false');
 const ix=visible.findIndex(z=>z.ship===ship);
 $('list').children[ix].setAttribute('aria-current','true');card(visible[ix]);
 if(focus){$('detail').focus({preventScroll:true});$('detail').scrollIntoView({block:'nearest'})}
}
$('list').onclick=e=>{const r=e.target.closest('.row');if(r)choose(visible[Number(r.dataset.idx)].ship,matchMedia('(max-width:740px)').matches)};
$('pills').innerHTML=Object.entries(views).map(([k,v])=>'<button data-view="'+k+'">'+v[0]+' · '+v[1].length+'</button>').join('');
$('pills').onclick=e=>{let k=e.target.dataset.view;if(!k)return;view=k;chosen='';$('q').value='';render()};
function reset(ship=''){view='all';$('q').value=ship;$('port').value='';$('sort').value='name';chosen=ship;render()}
$('clear').onclick=()=>reset();
$('q').oninput=()=>{chosen='';render()};
$('sort').onchange=$('port').onchange=()=>{chosen='';render()};
document.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{reset(btn.dataset.pick);(matchMedia('(max-width:740px)').matches?$('detail'):$('explore')).scrollIntoView({block:'start'});$('detail').focus({preventScroll:true})});
$('download').onclick=()=>{
 const csv=[['ship_name','latest_cdc_date','latest_cdc_score','rolling_100_date','vancouver_dates','victoria_dates','source_snapshot'],...visible.map(r=>[r.ship,r.date,r.score??'',r.perfect,...['VAN','VIC'].map(port=>stops(r).filter(c=>c[0]===port).map(c=>c[1]).join(' | ')),'2026-12-22'])].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='cruise-'+view+'-2026-12-22.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
};
render();

document.body.appendChild(document.createElement('span')).id='ready'
