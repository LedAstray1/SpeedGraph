"use strict";
// World-record data is kept separate from the LiveSplit comparisons.
const WorldRecords=(()=>{
  const UNIT=10000000,DAY=86400000,API="https://www.speedrun.com/api/v1";
  // Explicit opt-in, independent of the UI. No online request is permitted
  // until preferences authorize access. Revocation also aborts the UI request.
  let internetAllowed=false;
  function setInternetAccess(allowed){internetAllowed=allowed===true;}
  async function fetchWR(url,signal){
    if(!internetAllowed)throw Error("wrInternetDisabled");
    return fetch(url,{signal,credentials:"omit"});
  }
  const validDate=s=>/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(s)?Date.parse(s):NaN;
  function csvRows(text){
    const rows=[];let row=[],field="",quoted=false;
    text=text.replace(/^\uFEFF/,"");
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){
        if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else quoted=false;}
        else field+=c;
      }else if(c==='"'&&!field){quoted=true;}
      else if(c===','){row.push(field);field="";}
      else if(c==='\r'||c==='\n'){
        if(c==='\r'&&text[i+1]==='\n')i++;
        row.push(field);if(row.some(v=>v.trim()))rows.push(row);row=[];field="";
      }else field+=c;
    }
    if(quoted)throw Error("wrCsvInvalid");
    row.push(field);if(row.some(v=>v.trim()))rows.push(row);
    return rows;
  }
  function progression(records){
    let best=Infinity;
    return records.filter(r=>Number.isFinite(r.date)&&Number.isSafeInteger(r.time)&&r.time>0)
      .sort((a,b)=>a.date-b.date||a.time-b.time)
      .filter(r=>{if(r.time>=best)return false;best=r.time;return true;});
  }
  function parseCSV(text){
    const [header,...rows]=csvRows(text);
    if(!header)throw Error("wrCsvInvalid");
    const labels=header.map(h=>h.trim().toLowerCase());
    const d=labels.indexOf("date"),s=labels.indexOf("time seconds"),p=labels.indexOf("players");
    if(d<0||s<0||!rows.length)throw Error("wrCsvInvalid");
    const records=rows.map(row=>{
      const date=validDate(row[d]?.trim()||""),seconds=Number(row[s]),time=Math.round(seconds*UNIT);
      if(!Number.isFinite(date)||!Number.isSafeInteger(time)||time<=0)throw Error("wrCsvInvalid");
      return {date,time,players:row[p]||""};
    });
    return progression(records);
  }
  function at(records,date){
    if(!Number.isFinite(date))return null;
    let low=0,high=records.length;
    while(low<high){
      const middle=(low+high)>>1;
      if(records[middle].date<=date)low=middle+1;else high=middle;
    }
    return records[low-1]??null;
  }
  // Date-only leaderboard data does not establish the order within a day.
  // If a WR matches a local PB, anchor it to that attempt; earlier attempts
  // must still use the previous official record, even on the same date.
  function atAttempt(records,date,id,aligned=new Map()){
    if(!Number.isFinite(date))return null;
    const current=at(records,date);
    if(!current)return null;
    for(let i=records.indexOf(current);i>=0;i--){
      const record=records[i],anchor=aligned.get(record);
      if(anchor===undefined||anchor<=id)return record;
    }
    return null;
  }
  function attemptSeries(records,attemptDates,first,last,aligned=new Map()){
    const samples=[];
    for(const [id,date] of [...attemptDates].sort((a,b)=>a[0]-b[0])){
      if(id<first||id>last)continue;
      const record=atAttempt(records,date,id,aligned);
      if(record)samples.push({id,time:record.time,record});
    }
    return samples;
  }
  const dayOf=date=>Math.floor(date/DAY);
  function matchAnchors(records,completed,tolerance){
    const limit=Math.round(tolerance*UNIT),aligned=new Map(),used=new Set();
    const candidates=[];
    for(const record of records){
      for(const r of completed){
        if(!r.isPB||!Number.isFinite(r.date)||dayOf(record.day??record.date)!==dayOf(r.date))continue;
        const gap=r.time-record.time;
        // SRC publishes millisecond precision; LiveSplit keeps 100 ns ticks.
        // Accept sub-millisecond rounding in either direction, separately from
        // the user-configured allowance for a slower local result.
        if(gap>=-10000&&gap<=Math.max(10000,limit))candidates.push({record,r,gap:Math.abs(gap)});
      }
    }
    // Prefer exact times to approximate matches, and use each attempt/WR once.
    for(const {record,r} of candidates.sort((a,b)=>a.gap-b.gap||a.r.id-b.r.id)){
      if(aligned.has(record)||used.has(r.id))continue;
      aligned.set(record,r.id);used.add(r.id);
    }
    return aligned;
  }
  function matchPB(records,attempt,tolerance,aligned=matchAnchors(records,[attempt],tolerance)){
    if(!attempt.isPB||!Number.isFinite(attempt.date))return null;
    const record=records.find(r=>aligned.get(r)===attempt.id);
    const current=atAttempt(records,attempt.date,attempt.id,aligned);
    if(record){
      const index=records.indexOf(record);
      return {record,by:index>0?records[index-1].time-record.time:null,sameDay:true};
    }
    if(current&&attempt.time===current.time)return {record:current,by:0,sameDay:false};
    if(current&&attempt.time<current.time)return {record:current,by:current.time-attempt.time,sameDay:false,unsubmitted:true};
    return null;
  }
  function historyModel(completed,records,tolerance){
    const matched=new Map(),aligned=matchAnchors(records,completed,tolerance),comparisons=new Map();
    let previous=null,localBest=null;
    const attempts=completed.map(r=>{
      let match=matchPB(records,r,tolerance,aligned);
      const official=atAttempt(records,r.date,r.id,aligned);
      const baseline=localBest&&(!official||localBest.time<official.time)?localBest:official;
      if(baseline)comparisons.set(r.id,baseline);
      if(match?.unsubmitted){
        // Compare to the fastest known WR, including earlier unsubmitted PBs.
        const prior=baseline?.time??match.record.time;
        if(r.time>=prior)match=null;
        else match={...match,by:prior-r.time,localRecord:{date:r.date,time:r.time,unsubmitted:true}};
      }else if(match&&localBest&&match.by!==null){
        const priorOfficial=match.record.time+match.by;
        match={...match,by:Math.max(0,Math.min(priorOfficial,localBest.time)-match.record.time)};
      }
      if(match){
        matched.set(r.id,match);
        const candidate=match.localRecord??match.record;
        if(!localBest||candidate.time<localBest.time)localBest=candidate;
      }
      const time=match&&!match.unsubmitted?match.record.time:r.time;
      const result={...r,time,saved:r.isPB&&previous!==null?Math.max(0,previous-time):null};
      if(r.isPB)previous=time;
      return result;
    });
    return {attempts,matched,aligned,comparisons};
  }
  // Treat local unsubmitted WRs as real changes in the effective record line.
  // Keep official data intact; never let a later, slower submitted time
  // raise the record line back above an existing faster local result.
  function changePoints(samples,aligned,matched=new Map()){
    const points=new Map();
    for(const sample of samples)if(!points.has(sample.record))points.set(sample.record,sample);
    for(const [record,id] of aligned)points.set(record,{record,id,time:record.time});
    for(const [id,match] of matched)if(match.localRecord)points.set(match.localRecord,{id,time:match.localRecord.time,record:match.localRecord});
    let best=Infinity;
    return [...points.values()].sort((a,b)=>a.id-b.id||b.time-a.time).filter(p=>{
      if(p.time>=best)return false;
      best=p.time;return true;
    });
  }
  // Resolve the exact full-game leaderboard from LiveSplit metadata.
  const norm=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/[‐‑‒–—−]/g,"-").replace(/\s+/g," ").trim();
  async function api(path,signal){
    const response=await fetchWR(API+path,signal);
    if(!response.ok)throw Error("wrApiError");
    return (await response.json()).data;
  }
  async function resolveAutomatic(run,signal){
    const exactly=(items,predicate)=>{const matches=items.filter(predicate);if(matches.length!==1)throw Error("wrNoMatch");return matches[0];};
    const games=await api("/games?"+new URLSearchParams({name:run.game,max:"200"}),signal);
    const official=games.filter(g=>norm(g.names?.international)===norm(run.game));
    const game=official.length?exactly(official,()=>true):exactly(games,g=>norm(g.names?.twitch)===norm(run.game)||norm(g.abbreviation)===norm(run.game));
    const categories=await api("/games/"+game.id+"/categories",signal);
    const category=exactly(categories,c=>c.type==="per-game"&&norm(c.name)===norm(run.categoryName));
    const variables=await api("/categories/"+category.id+"/variables",signal);
    const values={};
    for(const variable of variables.filter(v=>v["is-subcategory"])){
      const entries=Object.entries(variable.values?.values||{});
      const meta=Object.entries(run.metadataVariables||{}).filter(([name])=>norm(name)===norm(variable.name));
      const matches=meta.length===1?entries.filter(([,v])=>norm(v.label)===norm(meta[0][1])):meta.length===0&&entries.length===1?entries:[];
      if(matches.length!==1)throw Error("wrNoMatch");
      values[variable.id]=matches[0][0];
    }
    const x=[category.id,...Object.entries(values).map(([k,v])=>k+"."+v)].join("-");
    const url="https://www.speedrun.com/"+encodeURIComponent(game.abbreviation)+"?"+new URLSearchParams({x,view:"history-chart"});
    return {gameId:game.id,category:category.id,values,url,label:game.names.international+" · "+category.name};
  }
  function lineWindow(points,start,end){
    if(!points.length||end<points[0].id||start>points.at(-1).id)return [];
    const result=points.filter(p=>p.id>=start&&p.id<=end);
    const interpolate=id=>{
      const i=points.findIndex(p=>p.id>id);
      if(i<=0)return null;
      const a=points[i-1],b=points[i];
      if(a.id===id)return null;
      return {id,time:a.time+(b.time-a.time)*(id-a.id)/(b.id-a.id)};
    };
    const first=interpolate(start),last=interpolate(end);
    if(first)result.unshift(first);
    if(last&&last.id!==result.at(-1)?.id)result.push(last);
    return result;
  }
  async function loadOnline(source,earliest,signal,onProgress=()=>{}){
    const base=API+"/leaderboards/"+encodeURIComponent(source.gameId)+"/category/"+source.category;
    const params=new URLSearchParams({top:"1",embed:"variables,players"});
    for(const [k,v] of Object.entries(source.values))params.set("var-"+k,v);
    const records=[];
    let before=null,finished=false,timing=null;
    // Each dated leaderboard gives the fastest verified run through that day.
    // Walk backwards over record dates only, not thousands of obsolete runs.
    for(let i=0;i<120;i++){
      signal.throwIfAborted();
      if(before)params.set("date",before);
      const response=await fetchWR(base+"?"+params,signal);
      if(!response.ok)throw Error("wrApiError");
      const lb=(await response.json()).data;
      if(!lb||!Array.isArray(lb.runs)||lb.category!==source.category)throw Error("wrApiError");
      if(i===0){
        if(Object.entries(source.values).some(([k,v])=>lb.values?.[k]!==v))throw Error("wrNoMatch");
        const variables=lb.variables?.data;
        if(Array.isArray(variables)&&variables.some(v=>v["is-subcategory"]&&!Object.hasOwn(source.values,v.id)))throw Error("wrNoMatch");
        timing=lb.timing;
        if(!["ingame","realtime","realtime_noloads"].includes(timing))throw Error("wrApiError");
        params.set("timing",timing);params.set("embed","players");
      }
      if(!lb.runs.length){finished=true;break;}
      const players=Array.isArray(lb.players?.data)?lb.players.data:[];
      const candidates=lb.runs.filter(r=>r.place===1).map(r=>{
        const run=r.run,day=validDate(run?.date||"");
        return {day,date:day,time:Math.round(Number(run?.times?.[timing+"_t"])*UNIT),players:(run?.players||[]).map(p=>p.name||players.find(u=>u.id===p.id)?.names?.international).filter(Boolean).join(", ")};
      }).filter(r=>Number.isFinite(r.day)&&Number.isSafeInteger(r.time)&&r.time>0);
      if(!candidates.length)throw Error("wrApiError");
      const record=candidates.sort((a,b)=>a.time-b.time||a.date-b.date)[0];
      if(before&&record.day>validDate(before))throw Error("wrApiError");
      records.push(record);onProgress(records.length);
      if(dayOf(record.date)<dayOf(earliest)){finished=true;break;}
      const next=new Date(record.day-DAY).toISOString().slice(0,10);
      if(next===before)throw Error("wrApiError");before=next;
      await new Promise(resolve=>setTimeout(resolve,700));
    }
    if(!finished||!records.length)throw Error("wrApiError");
    return {records:progression(records),label:source.label,url:source.url};
  }
  return {setInternetAccess,parseCSV,at,attemptSeries,atAttempt,matchPB,historyModel,changePoints,resolveAutomatic,lineWindow,loadOnline};
})();
