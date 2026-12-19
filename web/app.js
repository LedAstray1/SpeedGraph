"use strict";
const $ = id => document.getElementById(id);
const course = $("course"), UNIT = 10000000;
const copy={
  ru:{skip:"К данным",open:"Открыть .lss",drop:"или перетащи файл",file:"Файл LiveSplit",language:"Язык",dark:"Включить тёмную тему",light:"Включить светлую тему",chart:"Разница по сплитам",filter:"Курс на графике",splits:"Сплиты",route:"Курс / карта",all:"Все сплиты",extra:"Остальные",demo:"Демонстрационные данные",count:"сегм.",seconds:"с",thresholds:"Пороги таймсейва",segment:"Сегмент",best:"Лучший",doctype:"Файл содержит неподдерживаемое объявление XML.",xml:"Не удалось прочитать файл .lss.",empty:"В файле нет сегментов.",extension:"Выбери файл сплитов LiveSplit с расширением .lss.",large:"Файл больше 35 МБ.",missing:n=>"Не хватает PB или Best Segment для "+n+" сегм. Пропуски не считаются нулями.",noGame:"В файле нет отметок PB в Game Time."},
  en:{skip:"Skip to data",open:"Open .lss",drop:"or drop a file",file:"LiveSplit file",language:"Language",dark:"Switch to dark theme",light:"Switch to light theme",chart:"Difference by split",filter:"Chart course",splits:"Splits",route:"Course / map",all:"All splits",extra:"Other",demo:"Sample data",count:"segments",seconds:"s",thresholds:"Timesave thresholds",segment:"Segment",best:"Best",doctype:"This XML declaration is not supported.",xml:"Could not read the .lss file.",empty:"No segments found in the file.",extension:"Choose a LiveSplit splits file with the .lss extension.",large:"This file exceeds 35 MB.",missing:n=>"PB or Best Segment is missing for "+n+" segments. Missing values are not counted as zero.",noGame:"This file has no Personal Best checkpoints in Game Time."}
};
Object.assign(copy.en,{deltaGraph:"Delta graph",invertGraph:"Invert graph",deltaComparison:"Comparison",previousPB:"Previous PB",previousPBSegment:"Previous PB Segment",cumulativeSplit:"Split time",previousMissing:"No previous PB is recorded in this file.",deltaUnavailable:"No comparable checkpoints are available.",deltaPartial:"Missing comparison checkpoints are connected by an estimated line; only known times have markers.",previousFinishOnly:"Only the previous PB finish time remains in AttemptHistory. Its checkpoint times are missing; the line between start and finish is estimated.",ahead:"Ahead",behind:"Behind",even:"Even",currentPB:"Current PB",start:"Start"});
Object.assign(copy.ru,{deltaGraph:"График дельты",invertGraph:"Инвертировать график",deltaComparison:"Сравнение",previousPB:"Предыдущий PB",previousPBSegment:"Сегмент в предыдущем PB",cumulativeSplit:"Время сплита",previousMissing:"В файле нет предыдущего личного рекорда.",deltaUnavailable:"Нет доступных общих отметок сплитов.",deltaPartial:"Пропущенные отметки соединены оценочной линией; точки показаны только для известных времён.",previousFinishOnly:"В AttemptHistory сохранилось только итоговое время предыдущего PB. Времена его сплитов отсутствуют; линия между стартом и финишем оценочная.",ahead:"Опережение",behind:"Отставание",even:"Ровно",currentPB:"Текущий PB",start:"Старт"});
let lang="en",errorKey=null;
Object.assign(copy.ru,{title:"Таймсейвы LiveSplit",splitTime:"Сплит",segmentTime:"Время сегмента",bestSegment:"Лучший сегмент",delta:"Дельта",pb:"Личный рекорд",sumBest:"Сумма лучших",timeSave:"Потенциальный таймсейв",golds:"Голды"});
Object.assign(copy.en,{title:"LiveSplit Timesaves",splitTime:"Split Time",segmentTime:"Segment Time",bestSegment:"Best Segment",delta:"Delta",pb:"Personal Best",sumBest:"Sum of Best",timeSave:"Potential Timesave",golds:"Golds"});
Object.assign(copy.ru,{gold:"Голд",meanLoss:"Средняя потеря"});
Object.assign(copy.en,{gold:"Gold",meanLoss:"Average loss"});
Object.assign(copy.ru,{compare:"Compare",against:"Against",avg:"Средний сегмент",med:"Медианный сегмент",bestSplit:"Лучшие сплиты",pbSegment:"Сегмент в PB",difference:"Разница",missingPair:n=>"Не хватает данных для сравнения: "+n+" сегм. Пропуски не считаются нулями."});
Object.assign(copy.en,{compare:"Compare",against:"Against",avg:"Average Segment",med:"Median Segment",bestSplit:"Best Split Times",pbSegment:"PB Segment",difference:"Difference",missingPair:n=>"Comparison data is missing for "+n+" segments. Missing values are not counted as zero."});
Object.assign(copy.ru,{compare:"Сравнить",against:"С чем",modePb:"Личный рекорд",modeBest:"Лучшие сегменты",modeAvg:"Средние сегменты",modeMed:"Медианные сегменты",modeBst:"Лучшие сплиты",modeOther:"Другой ран",otherRun:"Другой ран",otherFile:"Файл другого забега",otherHelp:"Сначала открой основной файл .lss.",routeMismatch:"У файлов разные карты или порядок сплитов. Выбери другой забег по тому же маршруту.",sameRun:"В этом файле тот же личный рекорд, что и в основном. Выбери другой забег.",otherMissing:"В другом файле нет личного рекорда в Game Time."});
Object.assign(copy.en,{modePb:"Personal Best",modeBest:"Best Segments",modeAvg:"Average",modeMed:"Median",modeBst:"Best Split Times",modeOther:"Other Run",otherRun:"Other Run",otherFile:"Other LiveSplit file",otherHelp:"Open the main .lss file first.",routeMismatch:"The maps or split order differ. Choose another run on the same route.",sameRun:"This file has the same Personal Best as the main file. Choose a different run.",otherMissing:"The other file has no Personal Best in Game Time."});
Object.assign(copy.ru,{route:"Сегмент",replaceOther:"Загрузить другой ран…"});
Object.assign(copy.en,{route:"Segment",replaceOther:"Load another run…"});
const modes={pb:"modePb",best:"modeBest",avg:"modeAvg",med:"modeMed",bst:"modeBst",other:"modeOther"};
const modeLabel={pb:"pbSegment",best:"bestSegment",avg:"avg",med:"med",bst:"bestSplit",other:"modeOther",previous:"previousPBSegment"};
// The compact chart-only labels leave the table and global comparison labels intact.
const graphLabels={
  en:{pb:"PB",best:"Best",avg:"Average",med:"Median",bst:"Best Split Times",other:"Other Run",previous:"Previous PB"},
  ru:{pb:"PB",best:"Лучшее",avg:"Среднее",med:"Медиана",bst:"Лучшие сплиты",other:"Другой ран",previous:"Предыдущий PB"}
};
const graphLabel=key=>graphLabels[lang]?.[key]??graphLabels.en[key]??t(modeLabel[key]);

let compare="pb",against="best";
const t=k=>copy[lang]?.[k]??copy.en[k]??k;
const groupName=g=>g.labelKey?t(g.labelKey):g.name;
Object.assign(copy.en,{bestFullSplit:"Best full split",currentFullSplit:"Current full split"});
Object.assign(copy.ru,{bestFullSplit:"Лучшее время сплита",currentFullSplit:"Текущее время сплита"});
const brackets=new Map(["()","[]","{}","<>","（）","［］","｛｝","〈〉","《》","「」","『』","【】","〔〕","〖〗","〘〙","〚〛","⟨⟩","⟦⟧","⟪⟫","⦃⦄","❨❩","❪❫","❬❭","❮❯","❰❱","❲❳","❴❵","«»","‹›"].map(pair=>[...pair]));
function cleanName(text){
  const expected=[], spans=[];
  let start=0;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(brackets.has(c)){
      if(!expected.length)start=i;
      expected.push(brackets.get(c));
    }else if(expected.length&&c===expected.at(-1)){
      expected.pop();
      if(!expected.length)spans.push([start,i+1]);
    }
  }
  let out="",from=0;
  for(const [a,b] of spans){out+=text.slice(from,a)+" ";from=b;}
  return (out+text.slice(from)).replace(/^\s*-\s*/,"").replace(/\s+/g," ").trim();
}
const child = (node,key) => Array.from(node?.children || []).find(n=>n.localName===key);
const value = (node,key) => child(node,key)?.textContent.trim() || "";
function ticks(text) {
  const m = /^(-)?(?:(\d+)\.)?(\d+):([0-5]\d):([0-5]\d)(?:\.(\d{1,7}))?$/.exec(text);
  if (!m) return null;
  const n = (((Number(m[2]||0)*24+Number(m[3]))*60+Number(m[4]))*60+Number(m[5]))*UNIT+Number((m[6]||"").padEnd(7,"0"));
  return Number.isSafeInteger(n) ? (m[1] ? -n : n) : null;
}
Object.assign(copy.en,{currentTab:"Current PB",historyTab:"History",progression:"PB progression",historySummary:"PB history",recordCount:n=>n===1?"1 PB":n+" PBs",recordDate:"Date",attempt:"Attempt",improvement:"Time saved",historyEmpty:"No completed attempts with Game Time in this file.",views:"Run views"});
Object.assign(copy.ru,{currentTab:"Текущий рекорд",historyTab:"История",progression:"Прогресс рекорда",historySummary:"История PB",recordCount:n=>n+" "+(n%100>=11&&n%100<=14?"рекордов":n%10===1?"рекорд":n%10>=2&&n%10<=4?"рекорда":"рекордов"),recordDate:"Дата",attempt:"Попытка",improvement:"Выигрыш",historyEmpty:"В файле нет завершённых попыток с игровым временем.",views:"Вкладки забега"});
Object.assign(copy.en,{completedRuns:"Other completed runs",dateUnknown:"Date unknown",unconfirmedHistory:n=>`Excluded attempts faster than the saved PB without final-segment history: ${n}.`});
Object.assign(copy.ru,{completedRuns:"Другие завершённые забеги",dateUnknown:"Дата неизвестна",unconfirmedHistory:n=>`Исключено попыток быстрее сохранённого PB без истории финального сегмента: ${n}.`});
function attemptDate(raw){
  const m=/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})$/.exec(raw||"");
  if(!m)return NaN;
  const [,mo,day,year,h,min,s]=m.map(Number), d=new Date(Date.UTC(year,mo-1,day,h,min,s));
  return d.getUTCMonth()===mo-1&&d.getUTCDate()===day&&h<24&&min<60&&s<60?+d:NaN;
}
// LiveSplit uses "-" for subsplits and "{Chapter} final split" to close a group.
// A plain name never belongs to the following (or preceding) group.
function splitGroups(rows){
  const groups=[];
  let pending=null;
  const flush=last=>{
    if(pending!==null){groups.push({labelKey:"extra",first:pending,last});pending=null;}
  };
  for(const [i,row] of rows.entries()){
    const raw=row.rawName;
    const label=raw.match(/^\s*\{([^}]+)\}/);
    if(label){
      groups.push({name:cleanName(label[1])||label[1],first:pending??i,last:i});
      pending=null;
    }else if(/^\s*-/.test(raw)){
      if(pending===null)pending=i;
    }else{
      flush(i-1);
      groups.push({name:row.name,first:i,last:i,standalone:true});
    }
  }
  flush(rows.length-1);
  return groups;
}
// AttemptHistory is the primary source of completed runs. SegmentHistory
// can be cleared independently, so missing segment times are not proof of
// an incomplete run. Filter only anomalously fast results (relative to the
// saved full-run PB) that also lack evidence of reaching the final segment.
function plausibleCompletion(run,attempt){
  const last=run.rows.at(-1);
  const pb=last?.pb.GameTime;
  if(!Number.isSafeInteger(pb)||attempt.time>=pb-4999)return true;
  return Number.isSafeInteger(last?.history?.get(attempt.id));
}
function readRun(xml,onlyPB=false) {
  if (/<!DOCTYPE/i.test(xml)) throw Error("doctype");
  const d=new DOMParser().parseFromString(xml,"application/xml");
  if(d.documentElement.localName!=="Run" || d.querySelector("parsererror")) throw Error("xml");
  const nodes=Array.from(child(d.documentElement,"Segments")?.children||[]).filter(n=>n.localName==="Segment");
  if(!nodes.length) throw Error("empty");
  const rows=nodes.map((n,i)=>{
    const raw=value(n,"Name");
    const saved=new Map(Array.from(child(n,"SplitTimes")?.children||[]).filter(x=>x.localName==="SplitTime"&&(!onlyPB||x.getAttribute("name")==="Personal Best")).map(x=>[x.getAttribute("name"),ticks(value(x,"GameTime"))]));
    const history=onlyPB?null:new Map(Array.from(child(n,"SegmentHistory")?.children||[]).filter(x=>x.localName==="Time"&&x.hasAttribute("id")).map(x=>[Number(x.getAttribute("id")),ticks(value(x,"GameTime"))]));
    return {rawName:raw,name:cleanName(raw)||"#"+(i+1),saved,history,
      pb:{GameTime:saved.get("Personal Best")??null}, best:{GameTime:ticks(value(child(n,"BestSegmentTime"),"GameTime"))}};
  });
  const groups=splitGroups(rows);
  const root=d.documentElement;
  const variables=Array.from(child(child(root,"Metadata"),"Variables")?.children||[]);
  const variable=variables.find(n=>n.getAttribute("name")==="Cooperative Category")||variables.find(n=>n.getAttribute("name")==="Singleplayer Category");
  const game=value(root,"GameName")||"LiveSplit", category=value(root,"CategoryName");
  const attemptNodes=onlyPB?[]:Array.from(child(root,"AttemptHistory")?.children||[]).filter(n=>n.localName==="Attempt"&&n.hasAttribute("id"));
  const attempts=attemptNodes.map(n=>Number(n.getAttribute("id"))).filter(Number.isSafeInteger);
  const unfinished=attemptNodes.filter(n=>Number.isFinite(attemptDate(n.getAttribute("ended")))&&ticks(value(n,"GameTime"))===null&&ticks(value(n,"RealTime"))===null).map(n=>Number(n.getAttribute("id"))).filter(id=>Number.isSafeInteger(id)&&id>0);
  const attemptDates=new Map(attemptNodes.map(n=>[Number(n.getAttribute("id")),attemptDate(n.getAttribute("ended")||n.getAttribute("started"))]).filter(([id,date])=>Number.isSafeInteger(id)&&Number.isFinite(date)));
  const parsed={attemptDates,unfinished,game,categoryName:category,metadataVariables:Object.fromEntries(variables.map(n=>[n.getAttribute("name"),n.textContent.trim()])),category:variable?.textContent.trim()||category,offset:ticks(value(root,"Offset"))??0,rows,groups,attempts};
  parsed.series=onlyPB?{pb:fromSplits(rows.map(r=>r.pb.GameTime))}:buildSeries(parsed);
  let best=Infinity;
  const completionCandidates=attemptNodes.map(n=>({id:Number(n.getAttribute("id")),date:attemptDate(n.getAttribute("ended")),time:ticks(value(n,"GameTime"))}))
    .filter(r=>r.time!==null&&Number.isSafeInteger(r.id)).sort((a,b)=>a.id-b.id||a.date-b.date);
  parsed.completed=completionCandidates.filter(r=>plausibleCompletion(parsed,r));
  parsed.unconfirmedCompleted=completionCandidates.length-parsed.completed.length;
  parsed.records=parsed.completed.filter(r=>{
    r.isPB=r.time<best;
    r.saved=r.isPB&&Number.isFinite(best)?best-r.time:null;
    if(r.isPB)best=r.time;
    return r.isPB;
  });
  if(!onlyPB)parsed.previousPB=previousRecordSeries(parsed);
  return parsed;
}
// LiveSplit preserves the current PB as cumulative SplitTimes, but an old
// attempt uses SegmentHistory. An explicit empty history entry means that
// split was skipped: its duration is included in the next recorded segment.
// An absent entry is unknown (possibly deleted), not a zero-duration split.
function reconstructAttemptSplits(history,finish,offset,knownOffset=null){
  const valid=n=>Number.isSafeInteger(n);
  const same=(a,b)=>Math.abs(a-b)<5000;
  const list=Array(history.length).fill(null);
  const full=history.every(n=>n===null||valid(n));
  const total=history.reduce((sum,n)=>sum+(valid(n)?n:0),0);
  let adjustment=knownOffset;
  if(full){
    if(same(total,finish))adjustment=0;
    else if(same(total+offset,finish))adjustment=offset;
    else{
      // Inconsistent history: only the independently recorded finish is safe.
      list[list.length-1]=finish;return list;
    }
  }else if(offset===0)adjustment=0;
  // Recover the prefix up to the first genuinely missing entry. Skips have
  // no marker but their duration is already included in the next time.
  if(adjustment!==null){
    let sum=adjustment;
    for(let i=0;i<history.length;i++){
      const n=history[i];
      if(n===null)continue;
      if(!valid(n))break;
      sum+=n;if(!valid(sum))break;
      list[i]=sum;
    }
  }
  // Independently recover known final checkpoints backwards from the
  // authoritative AttemptHistory finish; offset convention is irrelevant.
  if(!full){
    let sum=finish;
    for(let i=history.length-1;i>=0;i--){
      const n=history[i];
      if(n===null)continue;
      if(!valid(n))break;
      list[i]=sum;sum-=n;
      if(!valid(sum))break;
    }
  }
  list[list.length-1]=finish;
  return list;
}
function previousRecordSeries(run){
  const current=run.series.pb.at(-1)?.split??null;
  if(current===null)return null;
  const records=run.records.filter(r=>Number.isSafeInteger(r.id)&&r.id>0);
  const same=(a,b)=>Math.abs(a-b)<5000;
  const index=records.findIndex(r=>same(r.time,current));
  // An imported PB may not have its own AttemptHistory entry.
  const previous=index>0?records[index-1]:index===-1&&records.length&&records.at(-1).time>current?records.at(-1):null;
  if(!previous)return null;
  const historyFor=id=>run.rows.map(r=>r.history?.has(id)?r.history.get(id):undefined);
  // Determine the starting-offset convention from other complete histories
  // when possible. Don't guess one if the evidence is inconsistent.
  const conventions=new Set();
  if(run.offset!==0){
    for(const attempt of run.completed){
      const values=historyFor(attempt.id);
      if(!values.every(n=>n===null||Number.isSafeInteger(n)))continue;
      const sum=values.reduce((total,n)=>total+(n??0),0);
      if(same(sum,attempt.time))conventions.add(0);
      else if(same(sum+run.offset,attempt.time))conventions.add(run.offset);
    }
  }
  const knownOffset=run.offset===0?0:conventions.size===1?[...conventions][0]:null;
  const splits=reconstructAttemptSplits(historyFor(previous.id),previous.time,run.offset,knownOffset);
  return {attempt:previous,series:fromSplits(splits)};
}
const plus=(a,b)=>a===null||b===null?null:a+b;
const diff=(a,b)=>a===null||b===null?null:a-b;
function fromSegments(list){
  let total=0;
  return list.map(segment=>({segment,split:total=plus(total,segment)}));
}
function fromSplits(list){
  let previous=0;
  return list.map(split=>{const segment=diff(split,previous);previous=split;return {split,segment};});
}
function weighted(samples,median){
  if(!samples.length)return null;
  const data=samples.map((n,i)=>[n,.75**(samples.length-i-1)]).sort((a,b)=>a[0]-b[0]);
  const weights=data.reduce((s,[,w])=>s+w,0);
  if(!median)return Math.trunc(data.reduce((s,[n,w])=>s+n*w,0)/weights);
  let cumulative=0;
  for(const [n,w] of data){cumulative+=w;if(cumulative>=weights*.5)return n;}
  return data.at(-1)[0];
}
function buildSeries(run){
  const rows=run.rows, reference=rows.map(r=>r.best.GameTime), checkpoints=rows.map(r=>r.pb.GameTime);
  const avg=rows.map(()=>[]), med=rows.map(()=>[]);
  // Match desktop LiveSplit's handling of incomplete and combined history.
  for(const id of run.attempts||[]){
    let skipAvg=false,skipMed=false,inMedian=true;
    for(let i=0;i<rows.length;i++){
      const history=rows[i].history;
      if(!history.has(id)){skipAvg=false;inMedian=false;continue;}
      const n=history.get(id);
      if(n===null){skipAvg=skipMed=true;continue;}
      if(!skipAvg)avg[i].push(n);
      if(inMedian&&!skipMed)med[i].push(n);
      skipAvg=skipMed=false;
    }
  }
  const bst=checkpoints.map((n,i)=>i?n:reference[i]);
  const maxId=(run.attempts||[]).reduce((a,b)=>Math.max(a,b),0);
  for(const id of rows[0].history?.keys()||[]){
    if(id>maxId)continue;
    let sum=0;
    for(let i=0;i<rows.length;i++){
      const h=rows[i].history;
      if(!h.has(id))break;
      const n=h.get(id);
      if(n===null)continue;
      sum+=n;if(bst[i]===null||sum<bst[i])bst[i]=sum;
    }
  }
  const stored=(names,fallback)=>{
    const matches=rows.map(r=>names.map(name=>r.saved?.get(name)??null).find(n=>n!==null)??null);
    return matches.some(n=>n!==null)?fromSplits(matches):fallback;
  };
  return {pb:fromSplits(checkpoints),best:fromSegments(reference),
    avg:stored(["Average Segments","Average"],fromSegments(avg.map(a=>weighted(a,false)))),
    med:stored(["Median Segments","Median"],fromSegments(med.map(a=>weighted(a,true)))),
    bst:stored(["Best Split Times"],fromSplits(bst))};
}
function stats(run) {
  const series=run.series;
  return run.rows.map((r,i)=>{
    const values=Object.fromEntries(Object.keys(modes).map(k=>[k,series[k]?.[i]?.segment??null]));
    const segment=values[compare],best=values[against];
    return {name:r.name,i,segment,split:series[compare][i].split,best,delta:diff(segment,best),values,goldDiff:diff(segment,values.best)};
  });
}
// Use unbounded hours for long runs; omit the hour field for shorter ones.
function clockTime(seconds){
  const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60;
  const pad=n=>String(n).padStart(2,"0");
  return (hours?hours+":"+pad(minutes):String(minutes))+":"+pad(seconds%60);
}
const duration = n => {
  if(n===null) return "–";
  const ms=Math.round(Math.abs(n)/10000);
  return (n<0?"−":"")+clockTime(Math.floor(ms/1000))+"."+String(ms%1000).padStart(3,"0");
};
const delta = n => n===null ? "–" : (n<0?"−":n>=5000?"+":"")+(Math.abs(n)/UNIT).toFixed(3);
const isGold=n=>n!==null&&n<5000;
const deltaText=r=>against==="best"&&r.delta!==null&&Math.abs(r.delta)<5000?t("gold"):delta(r.delta);
function tone(r,order=["med","avg"]){
  if(isGold(r.goldDiff))return "gold";
  if(r.delta!==null&&r.delta<0)return "timesave";
  if(r.goldDiff===null)return "loss-0";
  const {best,med,avg}=r.values;
  const typical=order.map(k=>r.values[k]).find(n=>n!==null&&n-best>=5000);
  const ratio=typical===undefined ? (med!==null||avg!==null ? Infinity : 0) : r.goldDiff/(typical-best);
  return "loss-"+(ratio<=.35?0:ratio<=.7?1:ratio<=1.05?2:ratio<=1.65?3:4);
}
const sum = (rs,k) => rs.length && rs.every(r=>r[k]!==null) ? rs.reduce((a,r)=>a+r[k],0) : null;
function el(tag,txt,cls) {
  const x = document.createElement(tag); if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x;
}
let run=null, filename="", computed=[];
let deltaComparison="previous",invertGraph=true,invertTimeloss=false,otherFileTarget="against";
let runningMeans=[],showRunningAverage=true;
Object.assign(copy.en,{runningAverage:"Running average"});
Object.assign(copy.ru,{runningAverage:"Накопительное среднее"});
const expanded=new Set();
function groupStats(items){
  const included=items;
  const values=Object.fromEntries(["best","avg","med"].map(k=>[k,included.length&&included.every(r=>r.values[k]!==null)?included.reduce((a,r)=>a+r.values[k],0):null]));
  return {included,delta:sum(included,"delta"),goldDiff:diff(sum(included,"segment"),values.best),values};
}
// Actual time across a whole group in a single attempt, not the sum of
// separately achieved golds. Null history entries represent skipped splits;
// a combined interval is only usable when it stays inside the included group.
function attemptGroupTime(rows,indices,id){
  if(!indices.length)return null;
  let total=0;
  for(let j=0;j<indices.length;j++){
    const i=indices[j],h=rows[i].history;
    const startsBlock=j===0||indices[j-1]!==i-1;
    const endsBlock=j===indices.length-1||indices[j+1]!==i+1;
    if(!h?.has(id))return null;
    if(startsBlock&&i>0&&rows[i-1].history?.get(id)===null)return null;
    const n=h.get(id);
    if(n===null){if(endsBlock)return null;continue;}
    if(!Number.isFinite(n))return null;
    total+=n;
  }
  return Number.isSafeInteger(total)?total:null;
}
function bestFullGroup(run,indices){
  if(!indices.length)return null;
  const cache=run.groupBestCache??=new Map(),key=indices.join(",");
  if(cache.has(key))return cache.get(key);
  // The current PB is a real recorded result even if its attempt history is missing.
  const pb=indices.map(i=>run.series.pb[i]?.segment??null);
  let best=pb.every(n=>n!==null)?pb.reduce((a,n)=>a+n,0):null;
  const last=run.rows[indices.at(-1)].history;
  for(const [id,time] of last||[]){
    // Nonpositive synthetic IDs can store imported standalone gold segments.
    if(!Number.isSafeInteger(id)||id<=0||time===null)continue;
    const total=attemptGroupTime(run.rows,indices,id);
    if(total!==null&&(best===null||total<best))best=total;
  }
  cache.set(key,best);
  return best;
}
// Infer a stop only after a contiguous, timed prefix of an unfinished attempt.
function inferredStops(run){
  if(run.stopCache)return run.stopCache;
  const stops=run.rows.map(()=>[]);
  for(const id of new Set(run.unfinished||[])){
    let last=-1,broken=false,ambiguous=false;
    for(let i=0;i<run.rows.length;i++){
      const h=run.rows[i].history;
      if(!h?.has(id)){broken=true;continue;}
      if(broken){ambiguous=true;break;}
      last=i;
    }
    if(!ambiguous&&last>=0&&last<run.rows.length-1&&Number.isFinite(run.rows[last].history.get(id)))stops[last+1].push(id);
  }
  return run.stopCache=stops;
}
function volatility(run,indices){
  if(!indices.length)return null;
  const cache=run.volatilityCache??=new Map(),key=indices.join(",");
  if(cache.has(key))return cache.get(key);
  const events=new Map();
  for(const [id,time] of run.rows[indices.at(-1)].history||[]){
    if(!Number.isSafeInteger(id)||id<=0||time===null)continue;
    const total=attemptGroupTime(run.rows,indices,id);
    if(total!==null&&total>=0)events.set(id,total);
  }
  for(const i of indices)for(const id of inferredStops(run)[i])if(!events.has(id))events.set(id,null);
  const recent=[...events].sort((a,b)=>b[0]-a[0]).slice(0,100).map(e=>e[1]);
  const times=recent.filter(n=>n!==null).sort((a,b)=>a-b),stops=recent.length-times.length;
  let best=bestFullGroup(run,indices);
  if(indices.length===1){
    const gold=run.rows[indices[0]].best.GameTime;
    if(gold!==null&&gold>=0&&(best===null||gold<best))best=gold;
  }
  if(times.length&&(best===null||best<0||times[0]<best))best=times[0];
  const threshold=Math.max(5*UNIT,Math.ceil((best??0)*.15/UNIT)*UNIT);
  const losses=times.filter(n=>best!==null&&n-best>=threshold).length;
  const avg=times.length&&best!==null?times.reduce((s,n)=>s+Math.max(0,n-best),0)/times.length:0;
  const spread=times.length?times[Math.ceil(.9*times.length)-1]-times[Math.floor(.1*(times.length-1))]:0;
  const frequent=times.length>=8&&losses>=3&&(losses/times.length>=.3||(losses/times.length>=.2&&spread>=threshold));
  const resetting=recent.length>=10&&stops>=4&&stops/recent.length>=.35;
  const result=frequent||resetting?{frequent,resetting,threshold,losses,count:times.length,avg,spread,stops,total:recent.length}:null;
  cache.set(key,result);
  return result;
}
function warningLines(w){
  const sec=n=>new Intl.NumberFormat(lang==="ru"?"ru-RU":"en-US",{maximumFractionDigits:1}).format(n/UNIT)+" "+t("seconds");
  const pct=(n,d)=>Math.round(100*n/d)+"%";
  const lines=[];
  if(w.frequent){
    lines.push(
      [lang==="ru"?"Потеря":"Lost","≥ "+sec(w.threshold)+(lang==="ru"?" в ":" in ")+w.losses+"/"+w.count+" ("+pct(w.losses,w.count)+")"],
      [lang==="ru"?"Средняя потеря":"Average Loss",sec(w.avg)],
      [lang==="ru"?"Разброс времени":"Time Spread",sec(w.spread)]
    );
  }
  if(w.resetting)lines.push([lang==="ru"?"Вероятные ресеты":"Likely Resets",w.stops+"/"+w.total+" ("+pct(w.stops,w.total)+")"]);
  return lines;
}
function warningBasis(w){
  return (lang==="ru"?"По последним доступным попыткам (до 100).":"Based on up to 100 recent usable attempts.")+
    (w.frequent?(lang==="ru"?" Разброс: разница между P90 и P10.":" Time Spread: the difference between P90 and P10."):"")+
    (w.resetting?(lang==="ru"?" Место ресета оценено по истории сплитов.":" Reset locations are estimated from split history."):"");
}
function practiceHint(){return lang==="ru"?"Стоит потренировать этот сплит.":"Consider practicing this split.";}
function warningTitle(w){
  return w.resetting?(lang==="ru"?"Сплит с частыми ресетами":"Reset-heavy split"):(lang==="ru"?"Нестабильный сплит":"Inconsistent split");
}
function warningIcon(w){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  for(const [key,value] of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true",focusable:"false"}))svg.setAttribute(key,value);
  const path=document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",w.resetting?"M6.5 18.3a8.3 8.3 0 1 0-2-9.8M3.2 4.2l1.3 4.3 4.3-1.3":"M3.5 16 7.5 5 11 19l3.5-7h6M17 8.5l3.5 3.5-3.5 3.5");
  svg.append(path);
  return svg;
}
function warningDetails(w){
  const box=el("div",undefined,"warning-details"),head=el("div",undefined,"warning-head");
  const info=el("span",undefined,"warning-info-wrap"),button=el("button","i","warning-info");
  const note=el("span",warningBasis(w),"warning-info-note");
  button.type="button";button.setAttribute("aria-label",(lang==="ru"?"Как рассчитано. ":"How it is calculated. ")+warningBasis(w));
  button.setAttribute("aria-expanded","false");
  const reveal=on=>{info.classList.toggle("is-open",on);button.setAttribute("aria-expanded",String(on));};
  button.onpointerenter=()=>reveal(true);button.onpointerleave=()=>{if(document.activeElement!==button)reveal(false);};
  button.onfocus=()=>reveal(true);button.onblur=()=>reveal(false);
  button.onclick=()=>reveal(true);
  info.append(button,note);
  const title=el("strong",undefined,"warning-title");title.append(warningIcon(w),document.createTextNode(warningTitle(w)));
  head.append(title,info);
  const metrics=el("dl",undefined,"warning-metrics");
  for(const [label,value] of warningLines(w))metrics.append(el("dt",label+":"),el("dd",value));
  box.append(head,metrics,el("div",practiceHint(),"warning-practice"));
  return box;
}
function warningButton(name,w){
  const b=el("button",undefined,"split-warning");b.type="button";
  b.dataset.warning=w.resetting?"reset":"inconsistent";b.append(warningIcon(w));
  b.setAttribute("aria-label",name+". "+warningTitle(w)+". "+warningLines(w).map(([k,v])=>k+": "+v).join(". ")+". "+practiceHint());
  const show=()=>{
    cancelTipClose();
    if(activeWarning!==b||tooltip.hidden){
      hideTip();tooltip.replaceChildren(warningDetails(w));tooltip.hidden=false;activeWarning=b;setInteractiveTip(warningTitle(w));
      const rect=b.getBoundingClientRect();placeInteractiveTip(rect.right,rect.top,rect.left);
    }
  };
  const clear=()=>{if(activeWarning===b)deferTipClose();};
  b.onpointerenter=show;b.onfocus=show;b.onclick=show;
  b.onpointerleave=b.onblur=clear;
  b.onkeydown=e=>focusTipInfo(e,b);
  return b;
}
// Keep the two independently computed flags visible and inspectable.
function warningButtons(name,w){
  const icons=el("span",undefined,"split-warnings");
  if(w.resetting)icons.append(warningButton(name,{...w,frequent:false}));
  if(w.frequent)icons.append(warningButton(name,{...w,resetting:false}));
  return icons;
}
function groupTimeCell(g,subset){
  const current=sum(subset,"segment"),cell=el("td",duration(current));
  if(compare!=="pb"||current===null)return cell;
  const best=bestFullGroup(run,subset.map(r=>r.i));
  if(best===null)return cell;
  const loss=diff(current,best),gold=isGold(loss);
  const label=gold?t("gold"):delta(loss);
  cell.classList.add("course-time");
  cell.tabIndex=0;
  cell.setAttribute("aria-label",groupName(g)+" · "+duration(current)+" · "+t("bestFullSplit")+" "+duration(best)+" · "+label);
  if(gold)cell.replaceChildren(el("span",duration(current),"course-time-gold gold-value colored gold"));
  const show=point=>{
    if(tooltip.hidden||groupTipCell!==cell){
      hideTip();
      const header=el("div",undefined,"tip-head");
      header.append(el("strong",groupName(g)),el("b",label,gold?"colored gold":undefined));
      const times=el("dl",undefined,"tip-times group-tip-times");
      times.append(el("dt",t("currentFullSplit")),el("dd",duration(current)),el("dt",t("bestFullSplit")),el("dd",duration(best)));
      tooltip.replaceChildren(header,times);tooltip.hidden=false;groupTipCell=cell;
    }
    const rect=cell.getBoundingClientRect();
    placeTip(point?.clientX??rect.right,point?.clientY??rect.top);
  };
  const clear=()=>{if(groupTipCell===cell)hideTip();};
  cell.onpointerenter=cell.onpointermove=show;
  cell.onfocus=()=>show();
  cell.onpointerleave=cell.onblur=clear;
  return cell;
}
// Put the gold background around the actual number, never the full table cell.
function splitDeltaCell(label,color){
  const cell=el("td");
  if(color==="gold")cell.append(el("span",label,"gold-value colored gold"));
  else{cell.textContent=label;cell.className="colored "+color;}
  return cell;
}
function splitRow(r,standalone=false,hidden=false){
  const item=el("tr",undefined,standalone?"course-row standalone-row":"map-row"),label=el("td");
  item.hidden=hidden;
  const mapLine=el("div",undefined,"split-name-line"),mapName=el("span");
  if(!standalone)mapName.append(el("span",String(r.i+1).padStart(2,"0"),"map-no"));
  mapName.append(document.createTextNode(r.name));
  mapLine.append(mapName);
  const mapWarning=volatility(run,[r.i]);
  if(mapWarning)mapLine.append(warningButtons(r.name,mapWarning));
  label.append(mapLine);
  item.append(label,el("td",duration(r.split)),el("td",duration(r.segment)),el("td",duration(r.best)),splitDeltaCell(deltaText(r),tone(r)));
  return item;
}
function table(){
  hideTip();
  const rows=[];
  const groups=run.groups.length?run.groups:[{labelKey:"all",first:0,last:computed.length-1}];
  for(const [i,g] of groups.entries()){
    const group=groupStats(computed.slice(g.first,g.last+1)), subset=group.included;
    if(g.standalone){if(subset.length)rows.push(splitRow(subset[0],true));continue;}
    const tr=el("tr",undefined,"course-row"), name=el("td"), button=el("button",undefined,"course-toggle");
    const open=expanded.has(i);
    button.type="button";button.setAttribute("aria-expanded",String(open));button.dataset.group=i;
    button.append(el("span",undefined,"chevron"),document.createTextNode(groupName(g)));
    button.onclick=()=>{
      if(expanded.has(i))expanded.delete(i);else expanded.add(i);
      table();$("splits").querySelector('[data-group="'+i+'"]').focus({preventScroll:true});
    };
    const nameLine=el("div",undefined,"split-name-line");
    nameLine.append(button);
    nameLine.onclick=e=>{if(e.target===nameLine)button.click();};
    const groupWarning=volatility(run,subset.map(r=>r.i));
    if(groupWarning)nameLine.append(warningButtons(groupName(g),groupWarning));
    name.append(nameLine);tr.append(name,el("td",duration(computed[g.last]?.split??null)),groupTimeCell(g,subset),el("td",duration(sum(subset,"best"))));
    tr.append(splitDeltaCell(delta(group.delta),tone(group,["avg","med"])));rows.push(tr);
    for(const r of subset)rows.push(splitRow(r,false,!open));
  }
  $("splits").replaceChildren(...rows);
}
let pin=null, hovering=null, focused=null;
function highlight(){
  const threshold=hovering??focused??pin;
  const selected=hovering!==null?null:activeTip;
  $("graph").classList.toggle("is-inspecting",!!selected);
  for(const btn of $("graph").querySelectorAll(".bar-cell")) {
    const matches=threshold==="gold"?btn.dataset.gold==="true":btn.dataset.delta!==""&&Number(btn.dataset.delta)>threshold*UNIT;
    btn.classList.toggle("is-dim",selected?btn!==selected:threshold!==null&&!matches);
    btn.classList.toggle("is-current",btn===selected);
  }
  for(const btn of $("thresholds").children) btn.setAttribute("aria-pressed",String(btn.dataset.threshold===String(pin)));
}
function thresholds(list){
  const valid=list.filter(r=>r.delta!==null);
  $("thresholds").replaceChildren(...["gold",1,2,5,10,20].map(n=>{
    const x=el("button",undefined,"pill");x.type="button";x.dataset.threshold=n;
    const count=n==="gold"?list.filter(r=>isGold(r.goldDiff)).length:valid.filter(r=>r.delta>n*UNIT).length;
    if(n==="gold")x.classList.add("gold");
    x.append(n==="gold"?t("golds")+" ":">"+n+" "+t("seconds")+" ",el("b",n==="gold"||valid.length?String(count):"–"));
    x.onmouseenter=()=>{hovering=n;highlight();};
    x.onmouseleave=()=>{hovering=null;highlight();};
    x.onfocus=()=>{focused=x.matches(":focus-visible")?n:null;highlight();};
    x.onblur=()=>{focused=null;highlight();};
    x.onclick=()=>{pin=pin===n?null:n;highlight();};
    x.onkeydown=e=>{if(e.key==="Escape"){pin=null;focused=null;hovering=null;highlight();}};
    return x;
  }));
}
const tooltip=$("tooltip");
let activeTip=null,groupTipCell=null,activeWarning=null,tipCloseTimer=null,resetDeltaInspection=null,resetHistoryInspection=null;
function cancelTipClose(){clearTimeout(tipCloseTimer);tipCloseTimer=null;}
function setInteractiveTip(label){tooltip.classList.add("is-interactive");tooltip.setAttribute("role","dialog");tooltip.setAttribute("aria-label",label);}
function hideTip(){resetDeltaInspection?.();resetHistoryInspection?.();cancelTipClose();tooltip.hidden=true;tooltip.classList.remove("is-interactive");tooltip.setAttribute("role","tooltip");tooltip.removeAttribute("aria-label");groupTipCell=null;activeWarning=null;if(activeTip){activeTip=null;highlight();}}
function deferTipClose(){
  cancelTipClose();
  if(!tooltip.classList.contains("is-interactive")){hideTip();return;}
  tipCloseTimer=setTimeout(()=>{if(!tooltip.matches(":hover")&&!tooltip.contains(document.activeElement))hideTip();},260);
}
function focusTipInfo(e,owner){
  if(e.key==="Tab"&&!e.shiftKey&&(activeWarning===owner||activeTip===owner)&&!tooltip.hidden){
    const info=tooltip.querySelector(".warning-info");
    if(info){e.preventDefault();cancelTipClose();info.focus({preventScroll:true});}
  }
}
tooltip.onpointerenter=cancelTipClose;
tooltip.onpointerleave=deferTipClose;
tooltip.onfocusin=cancelTipClose;
tooltip.onfocusout=deferTipClose;
function placeInteractiveTip(right,top,left=right){
  const pad=8,gap=4,w=tooltip.offsetWidth,h=tooltip.offsetHeight;
  tooltip.style.left=Math.max(pad,Math.min(right+gap+w<=innerWidth-pad?right+gap:left-w-gap,innerWidth-w-pad))+"px";
  tooltip.style.top=Math.max(pad,Math.min(top,innerHeight-h-pad))+"px";
}
// Both charts share one tooltip format. These are per-segment times, while
// the optional checkpoint section keeps cumulative split times distinct.
function chartTooltip(name,label,labelClass,index,modeOrder,checkpoint=null){
  const detail=el("div",undefined,"chart-tooltip"+(checkpoint?" delta-tooltip":""));
  const header=el("div",undefined,"tip-head");
  header.append(el("strong",name),el("b",label,labelClass));
  const times=el("dl",undefined,"tip-times");
  for(const mode of new Set(modeOrder)){
    const segment=comparisonSeries(run,mode)?.[index]?.segment??null;
    times.append(el("dt",graphLabel(mode)),el("dd",duration(segment)));
  }
  detail.append(header,times);
  if(checkpoint){
    const section=el("div",undefined,"tip-checkpoints");
    section.append(el("p",t("cumulativeSplit"),"tip-checkpoint-label"));
    const values=el("dl",undefined,"tip-times");
    values.append(el("dt",t("currentPB")),el("dd",duration(checkpoint.current)),
      el("dt",deltaSelect.selectedOptions[0].textContent),el("dd",duration(checkpoint.reference)));
    section.append(values);detail.append(section);
  }
  return detail;
}
function showTip(btn,r,point){
  cancelTipClose();
  if(groupTipCell||activeWarning||tooltip.classList.contains("is-interactive"))hideTip();
  const alreadyOpen=activeTip===btn&&!tooltip.hidden;
  // Pointer focus follows pointerdown. Keep the cursor anchor if the tooltip
  // is already open; a fresh keyboard focus still uses the element anchor.
  if(alreadyOpen&&!point)return;
  if(!alreadyOpen){
    const label=deltaText(r);
    tooltip.replaceChildren(chartTooltip(r.name,label,"colored "+tone(r),r.i,[compare,against,"pb","best","avg"]));
    const mean=runningMeans[r.i];
    if(showRunningAverage&&mean!=null){
      const values=el("dl",undefined,"tip-times mean-tip");
      values.append(el("dt",t("runningAverage")),el("dd",delta(mean)));
      tooltip.firstElementChild.append(values);
    }
    tooltip.hidden=false;activeTip=btn;highlight();
  }
  const rect=btn.getBoundingClientRect();
  const x=point?.clientX??(rect.left+rect.width/2);
  const y=point?.clientY??((btn.querySelector(".bar-value")||btn).getBoundingClientRect().top);
  placeTip(x,y);
}
function placeTip(x,y,target=tooltip){
  const pad=8,gap=12;
  // Measure independently of the previous anchor, then flip at viewport edges.
  target.style.left="0px";target.style.top="0px";
  const w=target.offsetWidth,h=target.offsetHeight,viewport=document.documentElement;
  target.style.left=Math.max(pad,Math.min(x+gap+w<=viewport.clientWidth-pad?x+gap:x-gap-w,viewport.clientWidth-w-pad))+"px";
  target.style.top=Math.max(pad,Math.min(y+gap+h<=viewport.clientHeight-pad?y+gap:y-gap-h,viewport.clientHeight-h-pad))+"px";
}
window.addEventListener("scroll",hideTip,{passive:true});
window.addEventListener("keydown",e=>{if(e.key==="Escape")hideTip();});
// Average from the beginning of the run; only known map deltas count.
function runningAverage(rows){
  let total=0,count=0;
  return rows.map(r=>{
    if(r.delta===null)return null;
    total+=r.delta;count++;
    return Math.round(total/count);
  });
}
function drawAverage(strip,axis,list,pos){
  const width=strip.getBoundingClientRect().width,height=axis.getBoundingClientRect().height;
  if(!width||!height||!list.length)return;
  const ns="http://www.w3.org/2000/svg";
  const layer=cls=>{
    const svg=document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox",`0 0 ${width} ${height}`);
    svg.setAttribute("class","mean-overlay "+cls);svg.setAttribute("aria-hidden","true");
    strip.append(svg);return svg;
  };
  const add=(parent,tag,attrs)=>{
    const n=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
    parent.append(n);
  };
  const fill=layer("mean-fill-layer"),line=layer("mean-line-layer");
  const baseline=height*pos(0)/100;
  let points=[];
  const flush=()=>{
    if(!points.length)return;
    const d=points.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(" ");
    const [firstX]=points[0],[lastX]=points.at(-1);
    if(points.length>1){
      add(fill,"path",{d:d+" L"+lastX+" "+baseline+" L"+firstX+" "+baseline+" Z",class:"mean-area"});
      add(line,"path",{d,class:"mean-halo"});
      add(line,"path",{d,class:"mean-trend"});
    }else{
      add(line,"circle",{cx:firstX,cy:points[0][1],r:3,class:"mean-dot"});
    }
    points=[];
  };
  list.forEach((r,i)=>{
    const mean=runningMeans[r.i];
    if(mean===null){flush();return;}
    points.push([width*(i+.5)/list.length,height*pos(mean/UNIT)/100]);
  });
  flush();
}
const meanLegend=$("mean-legend");
meanLegend.onclick=()=>{
  showRunningAverage=!showRunningAverage;
  meanLegend.setAttribute("aria-pressed",String(showRunningAverage));
  draw();
};
const timelossInvertButton=$("invert-timeloss");
timelossInvertButton.onclick=()=>{
  invertTimeloss=!invertTimeloss;
  timelossInvertButton.setAttribute("aria-pressed",String(invertTimeloss));
  draw();
};
// Reserve space for names first. A delta stays inline only if it fits
// without pushing another chapter name off its row.
function captionPosition(center,width,plotWidth){
  return Math.max(0,Math.min(plotWidth-width,center-width/2));
}
function layoutCourseCaptions(entries,width){
  const rows=[],gap=6;
  const fits=(row,x,w,own)=>row.every(e=>e===own||x+w+gap<=e.x||e.x+e.w+gap<=x);
  for(const entry of entries){
    entry.x=captionPosition(entry.center*width,entry.stackWidth,width);
    entry.w=entry.stackWidth;
    entry.stacked=true;
    let row=rows.find(r=>fits(r,entry.x,entry.w));
    if(!row){row=[];rows.push(row);}
    row.push(entry);
  }
  for(const row of rows){
    for(const entry of row){
      const x=captionPosition(entry.center*width,entry.inlineWidth,width);
      if(entry.inlineFits&&fits(row,x,entry.inlineWidth,entry)){
        entry.x=x;entry.w=entry.inlineWidth;entry.stacked=false;
      }
    }
  }
  return rows;
}
function drawCourseCaptions(parent,entries){
  if(!entries.length)return;
  const captions=el("div",undefined,"course-captions");
  parent.append(captions);
  const width=captions.getBoundingClientRect().width;
  if(!width)return;
  const measured=entries.map(entry=>{
    const {node}=entry;
    captions.append(node);
    const inline=node.getBoundingClientRect();
    const hasDelta=!!node.querySelector(".course-delta");
    node.classList.toggle("stacked",hasDelta);
    const stack=node.getBoundingClientRect();
    return {...entry,inlineWidth:inline.width,stackWidth:stack.width,
      inlineFits:!hasDelta||inline.height<=stack.height-parseFloat(getComputedStyle(node).lineHeight)/2};
  });
  const rows=layoutCourseCaptions(measured,width);
  let top=0;
  for(const row of rows){
    let height=0;
    for(const entry of row){
      const {node}=entry;
      node.classList.toggle("stacked",entry.stacked);
      node.style.left=entry.x+"px";
      node.style.top=top+"px";
      height=Math.max(height,node.getBoundingClientRect().height);
    }
    top+=height+4;
  }
  captions.style.height=Math.max(0,top-4)+"px";
}
function draw(){
  const group=course.value===""?null:run.groups[Number(course.value)];
  const list=group?computed.slice(group.first,group.last+1):computed;
  const graph=$("graph");
  runningMeans=runningAverage(computed);
  const meanPoints=list.map(r=>({delta:runningMeans[r.i]}));
  const scale=deltaScale(showRunningAverage?[...list,...meanPoints]:list), {min,max}=scale;
  const pos=v=>9+(invertTimeloss?(v-min):(max-v))/(max-min)*83;
  const lastMean=meanPoints.findLast(p=>p.delta!==null)?.delta??null;
  $("mean-legend").hidden=lastMean===null;
  $("mean-value").textContent=lastMean===null?"":delta(lastMean);
  const zero=pos(0);
  const style=getComputedStyle(graph);
  const axisWidth=parseFloat(style.getPropertyValue("--chart-axis"))||56;
  const slot=(graph.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-axisWidth)/Math.max(1,list.length);
  const hasChapters=run.groups.some(g=>g.last>g.first);
  const fullNames=!!group&&!group.standalone&&list.length<=10&&slot>60;
  const blocks=(group?[group]:hasChapters?run.groups:[{first:0,last:computed.length-1}]).map(g=>({
    items:computed.slice(g.first,g.last+1),label:g.last===g.first||(!group&&!hasChapters)?"":groupName(g)||""
  }));
  const bands=[{blocks,length:list.length}];
  hideTip();
  graph.replaceChildren();
  for(const packed of bands){
   const band=el("div",undefined,"graph-band"), axis=el("div",undefined,"axis"), strip=el("div",undefined,"plot-strip");
   strip.style.setProperty("--bars",packed.length);
   const unit=el("span",t("seconds"),"axis-unit");axis.append(unit);
   for(const v of scale.ticks){
    const y=pos(v)+"%";
    const tick=el("span",deltaAxisLabel(v)), line=el("span",undefined,"gridline"+(Math.abs(v)<1e-8?" baseline":""));
    tick.style.top=y;line.style.top="calc(var(--height) * "+pos(v)/100+")";axis.append(tick);strip.append(line);
   }
   let start=0;const captions=[];
   for(const [blockIndex,block] of packed.blocks.entries()){
    const first=start;
    if(blockIndex){
      const separator=el("span",undefined,"course-divider");
      separator.style.left=(100*start/packed.length)+"%";strip.append(separator);
    }
    strip.append(...block.items.map(r=>{
    const btn=el("button",undefined,"bar-cell "+tone(r));btn.type="button";btn.setAttribute("aria-haspopup","dialog");
    btn.style.gridColumn=String(++start);
    btn.setAttribute("aria-label",r.name+" · "+deltaText(r)+" · "+graphLabel(compare)+" "+duration(r.segment)+" · "+graphLabel(against)+" "+duration(r.best));btn.dataset.delta=r.delta??"";btn.dataset.gold=String(isGold(r.goldDiff));
    const plot=el("span",undefined,"plot");
    if(r.delta!==null){
      const end=pos(r.delta/UNIT);
      const below=end>zero||(end===zero&&invertTimeloss);
      const bar=el("span",undefined,"bar"+(below?" neg":""));
      bar.style.setProperty("--y",Math.min(zero,end)+"%");
      bar.style.setProperty("--h",Math.abs(end-zero)+"%");
      if(Math.abs(r.delta)<5000)bar.classList.add("is-zero");
      plot.append(bar);
      if(slot>=20){
        const n=Math.abs(r.delta)/UNIT, digits=slot>=37?2:slot>=26||n<10?1:0;
        const label=against==="best"&&Math.abs(r.delta)<5000?t("gold"):(r.delta<0?"−":"")+n.toFixed(digits);
        const number=el("span",label,"bar-value"+(below?" below":"")+(isGold(r.goldDiff)?" colored":"")+(isGold(r.goldDiff)?" gold-label":""));
        number.style.setProperty("--label-y",end+"%");
        if(slot<30)number.style.fontSize="10px";
        plot.append(number);
      }
    }
    btn.append(plot);
    if(fullNames)btn.append(el("span",r.name,"map-label"));
    btn.addEventListener("pointerenter",e=>showTip(btn,r,e));
    btn.addEventListener("pointermove",e=>showTip(btn,r,e));
    btn.addEventListener("pointerdown",e=>{if(e.button===0)showTip(btn,r,e);});
    btn.addEventListener("focus",()=>showTip(btn,r));
    btn.addEventListener("click",()=>openSplitHistory(r.i));
    btn.addEventListener("pointerleave",()=>{if(activeTip===btn)deferTipClose();});
    btn.addEventListener("blur",()=>{if(activeTip===btn)deferTipClose();});
    return btn;
    }));
    if(block.label){
      const caption=el("span",undefined,"course-caption");
      const g=groupStats(block.items);
      caption.append(el("span",block.label,"course-name"),el("b",delta(g.delta),"course-delta colored "+tone(g,["avg","med"])));
      captions.push({center:(first+block.items.length/2)/packed.length,node:caption});
    }
   }
   band.append(axis,strip);graph.append(band);
   drawCourseCaptions(band,captions);
   if(showRunningAverage)drawAverage(strip,axis,list,pos);
  }
  thresholds(list);highlight();
}
const deltaChart=$("delta-chart"), deltaSelect=$("delta-comparison"), invertButton=$("invert-graph");
function comparisonSeries(run,key){
  return key==="previous"?run.previousPB?.series??null:run.series[key]??null;
}
function deltaChoices(){
  const options=[new Option(t("previousPB"),"previous")];
  for(const key of ["best","avg","med","bst","other"]){
    const series=comparisonSeries(run,key);
    if(!series)continue;
    const option=new Option(graphLabel(key),key);
    option.disabled=!series.some(r=>r.split!==null);options.push(option);
  }
  options.push(new Option(run.series.other?t("replaceOther"):t("otherRun")+"…","load-other"));
  deltaSelect.replaceChildren(...options);
  if(!options.some(o=>o.value===deltaComparison&&!o.disabled))deltaComparison="previous";
  deltaSelect.value=deltaComparison;
  invertButton.setAttribute("aria-pressed",String(invertGraph));
}
deltaSelect.onchange=()=>{
  if(deltaSelect.value==="load-other"){
    deltaSelect.value=deltaComparison;otherFileTarget="delta";
    if(filename)$("other-file").click();
    return;
  }
  deltaComparison=deltaSelect.value;renderDeltaGraph();
};
invertButton.onclick=()=>{
  invertGraph=!invertGraph;invertButton.setAttribute("aria-pressed",String(invertGraph));renderDeltaGraph();
};
function cumulativePoints(run,key){
  const ref=comparisonSeries(run,key);
  if(!ref)return [];
  return run.rows.map((r,i)=>{
    const current=run.series.pb[i]?.split??null,reference=ref[i]?.split??null;
    const gold=isGold(diff(run.series.pb[i]?.segment??null,run.series.best[i]?.segment??null));
    return {i,name:r.name,current,reference,delta:diff(current,reference),gold};
  });
}
function deltaScale(points){
  let lo=0,hi=0;
  for(const p of points){if(p.delta!==null){lo=Math.min(lo,p.delta/UNIT);hi=Math.max(hi,p.delta/UNIT);}}
  const target=Math.max((hi-lo)/5,.01);
  const base=10**Math.floor(Math.log10(target));
  const step=([1,2,2.5,5,10].find(n=>n*base>=target)??10)*base;
  let a=Math.floor(lo/step),b=Math.ceil(hi/step);
  if(a===b){a=-1;b=1;}
  return {min:a*step,max:b*step,ticks:Array.from({length:b-a+1},(_,i)=>(a+i)*step)};
}
function deltaAxisLabel(seconds){
  const n=Number(Math.abs(seconds).toFixed(3));
  if(!n)return "0";
  return (seconds<0?"−":"+")+String(n);
}
// Compact signed labels, with clock notation once the absolute delta reaches a minute.
function deltaPointLabel(ticks){
  const seconds=Math.abs(ticks)/UNIT, tenths=Math.round(seconds*10);
  const sign=tenths===0?"":ticks<0?"−":"+";
  if(tenths<600)return sign+(tenths/10).toFixed(1);
  const whole=Math.round(seconds);
  return sign+clockTime(whole);
}
const deltaColor=n=>n<0?"delta-ahead":n>0?"delta-behind":"delta-even";
function renderDeltaGraph(){
  if(!run||$("workspace").hidden)return;
  hideTip();
  // The course selector filters only Difference by split; Delta always shows the whole run.
  const points=cumulativePoints(run,deltaComparison),valid=points.filter(p=>p.delta!==null);
  const startPoint={i:-1,delta:0};
  const note=$("delta-note");
  resetDeltaInspection=null;
  deltaChart.replaceChildren();
  note.classList.toggle("is-empty-graph",!valid.length);
  const finishOnly=deltaComparison==="previous"&&points.length>1&&valid.length===1&&valid[0].i===points.length-1
    &&run.previousPB?.series.slice(0,-1).every(p=>p.split===null);
  const message=!valid.length?t(deltaComparison==="previous"&&!run.previousPB?"previousMissing":"deltaUnavailable"):finishOnly?t("previousFinishOnly"):valid.length<points.length?t("deltaPartial"):"";
  note.textContent=message;note.hidden=!message;
  if(!valid.length)return;
  const width=deltaChart.getBoundingClientRect().width,height=width<600?199:228;
  const left=parseFloat(getComputedStyle(deltaChart).getPropertyValue("--chart-axis"))||56,right=width,top=21,bottom=height-10;
  if(right<=left)return;
  const scale=deltaScale([startPoint,...points]),slot=(right-left)/points.length;
  // One slot per visible map, identical to the bar chart's CSS grid.
  const boundary=i=>left+slot*i;
  const x=i=>i<0?left:boundary(i)+slot/2;
  // Invert is enabled by default: ahead (negative delta) is above zero.
  // Turning it off places ahead below zero; colors and signed values are unchanged.
  const y=n=>{
    const f=(n/UNIT-scale.min)/(scale.max-scale.min);
    return top+(bottom-top)*(invertGraph?f:1-f);
  };
  const zero=y(0);
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  const add=(tag,attrs={},content="",parent=svg)=>{
    const n=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
    if(content)n.textContent=content;
    parent.append(n);return n;
  };
  svg.setAttribute("viewBox",`0 0 ${width} ${height}`);svg.setAttribute("aria-label",t("deltaGraph")+" · "+deltaSelect.selectedOptions[0]?.textContent);
  add("text",{x:left-8,y:10,"text-anchor":"end"},t("seconds"));
  for(const v of scale.ticks){
    const yy=y(v*UNIT),isZero=Math.abs(v)<1e-9;
    add("line",{x1:left,x2:right,y1:yy,y2:yy,class:isZero?"delta-zero":"delta-grid"});
    add("text",{x:left-8,y:yy+4,"text-anchor":"end"},deltaAxisLabel(v));
  }
  const groups=run.groups,captions=[];
  if(groups.some(g=>g.last>g.first)){
    for(const g of groups){
      const a=boundary(g.first),b=boundary(g.last+1);
      if(g.first>0)add("line",{x1:a,x2:a,y1:top,y2:bottom,class:"delta-divider"});
      if(g.last>g.first){
        const groupDelta=diff(points[g.last]?.delta??null,g.first===0?0:points[g.first-1]?.delta??null);
        const caption=el("span",undefined,"course-caption");
        caption.append(el("span",groupName(g),"course-name"),el("b",delta(groupDelta),"course-delta delta-group-value "+(groupDelta===null?"delta-even":deltaColor(groupDelta))));
        captions.push({center:((a+b)/2-left)/(right-left),node:caption});
      }
    }
  }
  const areas=add("g",{"aria-hidden":"true"}),lines=add("g",{"aria-hidden":"true"});
  // Connect the real checkpoints across gaps, using their original indices
  // so missing slots stay empty. No synthetic marker, label or tooltip.
  const sequence=[startPoint,...valid];
  // Track the marker, its label and incoming line/area pieces as one selection.
  const inspectionItems=new Map();
  function registerInspection(index,...items){
    if(!inspectionItems.has(index))inspectionItems.set(index,[]);
    inspectionItems.get(index).push(...items);
  }
  // Split a crossing at y=0 so the colors always represent actual time gained/lost.
  function piece(ax,ad,bx,bd,to){
    const cls=deltaColor(ad||bd);
    const area=add("path",{d:`M${ax} ${zero} L${ax} ${y(ad)} L${bx} ${y(bd)} L${bx} ${zero} Z`,class:"delta-area "+cls},"",areas);
    const line=add("path",{d:`M${ax} ${y(ad)} L${bx} ${y(bd)}`,class:"delta-line "+cls},"",lines);
    registerInspection(to,area,line);
  }
  for(let j=1;j<sequence.length;j++){
    const a=sequence[j-1],b=sequence[j];
    const ax=x(a.i),bx=x(b.i);
    if((a.delta<0&&b.delta>0)||(a.delta>0&&b.delta<0)){
      const cx=ax+(bx-ax)*(-a.delta)/(b.delta-a.delta);
      piece(ax,a.delta,cx,0,b.i);piece(cx,0,bx,b.delta,b.i);
    }else piece(ax,a.delta,bx,b.delta,b.i);
  }
  const guide=add("line",{class:"delta-crosshair",x1:left,x2:left,y1:top,y2:bottom,visibility:"hidden"});
  let active=null,activeItems=[];
  resetDeltaInspection=()=>{
    for(const item of activeItems)item.classList.remove("active");
    activeItems=[];active=null;
    svg.classList.remove("is-inspecting");
    guide.setAttribute("visibility","hidden");
  };
  const clear=()=>hideTip();
  for(const p of valid){
    const cls=p.gold?"delta-gold":deltaColor(p.delta),status=t(p.delta<0?"ahead":p.delta>0?"behind":"even");
    const marker=add("circle",{cx:x(p.i),cy:y(p.delta),r:p.gold?(points.length>60?3.5:4.5):(points.length>60?2.5:3.5),class:"delta-point "+cls,tabindex:0,role:"button","aria-haspopup":"dialog",
      "aria-label":p.name+" · "+(p.gold?t("gold")+" · ":"")+status+" "+delta(p.delta)+" · "+t("currentPB")+" "+duration(p.current)+" · "+deltaSelect.selectedOptions[0].textContent+" "+duration(p.reference)});
    registerInspection(p.i,marker);
    const show=e=>{
      const alreadyOpen=active===marker&&!tooltip.hidden&&!!tooltip.querySelector(".delta-tooltip");
      if(alreadyOpen&&!e)return;
      if(!alreadyOpen){hideTip();active=marker;
        activeItems=inspectionItems.get(p.i)||[marker];
        for(const item of activeItems)item.classList.add("active");
        svg.classList.add("is-inspecting");
        guide.setAttribute("visibility","visible");guide.setAttribute("x1",x(p.i));guide.setAttribute("x2",x(p.i));
        tooltip.replaceChildren(chartTooltip(p.name,(p.gold?t("gold")+" · ":"")+delta(p.delta),cls,p.i,["pb",deltaComparison,"best"],p));
        tooltip.hidden=false;
      }
      const box=marker.getBoundingClientRect();
      placeTip(e?.clientX??box.right,e?.clientY??box.top);
    };
    marker.onpointerenter=marker.onpointermove=show;
    marker.onpointerdown=e=>{if(e.button===0)show(e);};
    marker.onfocus=()=>show();
    marker.onclick=()=>openSplitHistory(p.i);
    marker.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openSplitHistory(p.i);}};
    marker.onpointerleave=marker.onblur=()=>{if(active===marker)clear();};
  }
  // Prefer labels directly above their checkpoints. On dense runs, try a
  // second height before omitting only the labels that would collide.
  const valueLabels=add("g",{"aria-hidden":"true",class:"delta-value-labels"});
  const fontSize=width<600?9:10,visibleLabels=[];
  for(const p of valid){
    const text=deltaPointLabel(p.delta),half=text.length*fontSize*.34+2;
    const cx=Math.max(left+half,Math.min(right-half,x(p.i)));
    const py=y(p.delta);
    const boxAt=baseline=>({left:cx-half,right:cx+half,top:baseline-fontSize-2,bottom:baseline+2});
    for(const baseline of [py-10,py-22]){
      if(baseline<fontSize+2)continue;
      const box=boxAt(baseline);
      if(visibleLabels.some(b=>box.left<b.right+3&&box.right>b.left-3&&box.top<b.bottom+2&&box.bottom>b.top-2))continue;
      registerInspection(p.i,add("text",{x:cx,y:baseline,"text-anchor":"middle",class:"delta-value"},text,valueLabels));
      visibleLabels.push(box);break;
    }
  }
  // Hover anywhere in the plot (including between tiny points) selects the
  // checkpoint in that slot; interpolated positions have no tooltip.
  svg.onpointermove=e=>{
    if(e.target.classList.contains("delta-point"))return;
    const rect=svg.getBoundingClientRect(),px=(e.clientX-rect.left)*width/rect.width,py=(e.clientY-rect.top)*height/rect.height;
    if(px<left||px>right+1||py<top||py>bottom){if(active)clear();return;}
    const index=Math.max(0,Math.min(points.length-1,Math.floor((px-left)/slot)));
    const p=points[index];
    if(p.delta===null){if(active)clear();return;}
    const marker=svg.querySelectorAll(".delta-point")[valid.indexOf(p)];
    marker?.onpointermove(e);
  };
  svg.onpointerleave=()=>{if(active)clear();};
  deltaChart.append(svg);
  drawCourseCaptions(deltaChart,captions);
}
let deltaWidth=0;
new ResizeObserver(([entry])=>{
  const width=entry.contentRect.width;
  if(run&&width&&width!==deltaWidth&&!$("workspace").hidden){deltaWidth=width;renderDeltaGraph();}
}).observe(deltaChart);

Object.assign(copy.en,{resetZoom:"Reset",zoomIn:"Zoom in",zoomOut:"Zoom out"});
Object.assign(copy.ru,{resetZoom:"Сброс",zoomIn:"Приблизить",zoomOut:"Отдалить"});
Object.assign(copy.en,{wrCompare:"Compare to WR",wrChange:"Change source",wrWorld:"World record",wrOnline:"Add from speedrun.com",wrUpload:"Upload .csv",wrHelp:"On speedrun.com, select the exact category and filters, open History chart and download CSV. Select that file here.",wrExample:"Example",wrLink:"Link to the exact leaderboard / history chart",wrLoad:"Load history",wrCsvInvalid:"Could not read the CSV. Use the History chart export with Date and Time Seconds columns.",wrNoMatch:"Could not uniquely match the game, category and filters in your splits. Upload the exact History chart CSV instead.",wrApiError:"Could not load history from speedrun.com. Try again or upload the History chart CSV.",wrLoading:"Loading WR history…",wrLoaded:n=>n+" records loaded",wrNoDates:"No matching WR dates in the attempt history.",wrGap:"Against WR",wrBy:"WR by",wrUnsubmitted:"Unsubmitted",wrToleranceUp:"Increase tolerance",wrToleranceDown:"Decrease tolerance",wrAuthor:"By",wrTolerance:"Mark PB as WR if slower by",wrSource:"Source",wrUnknownDate:"WR is matched by attempt date."});
Object.assign(copy.ru,{wrCompare:"Сравнить с WR",wrChange:"Сменить источник",wrWorld:"Мировой рекорд",wrOnline:"Добавить со speedrun.com",wrUpload:"Загрузить .csv",wrHelp:"На speedrun.com выбери нужную категорию и фильтры, открой History chart и скачай CSV. Затем выбери этот файл здесь.",wrExample:"Пример",wrLink:"Ссылка на таблицу рекордов / History chart нужной категории",wrLoad:"Загрузить историю",wrCsvInvalid:"Не удалось прочитать CSV. Нужен экспорт History chart с колонками Date и Time Seconds.",wrNoMatch:"Не удалось однозначно найти игру, категорию и фильтры из сплитов. Загрузи CSV из нужного History chart.",wrApiError:"Не удалось загрузить историю speedrun.com. Попробуй снова или загрузи CSV из History chart.",wrLoading:"Загрузка истории WR…",wrLoaded:n=>"Загружено рекордов: "+n,wrNoDates:"Нет подходящих дат WR для попыток.",wrGap:"Относительно WR",wrBy:"WR на",wrUnsubmitted:"Не отправлен",wrToleranceUp:"Увеличить допуск",wrToleranceDown:"Уменьшить допуск",wrAuthor:"Автор:",wrTolerance:"Считать PB мировым рекордом при отставании до",wrSource:"Источник",wrUnknownDate:"WR соответствует дате попытки."});
Object.assign(copy.en,{internetAccess:"Allow internet access",internetRequired:"Internet access required",internetMessage:"SpeedGraph needs to connect to speedrun.com to load world record history. Requests use game and category information; your splits file and attempt times stay local.",internetHint:"You can turn internet access off at any time in Settings.",internetDecline:"Not now",internetAllow:"Enable access",wrInternetDisabled:"Internet access is disabled. You can still upload a CSV."});
Object.assign(copy.ru,{internetAccess:"Разрешить доступ в интернет",internetRequired:"Требуется доступ в интернет",internetMessage:"Для загрузки истории мировых рекордов SpeedGraph подключится к speedrun.com. В запросах используются данные игры и категории; файл сплитов и времена попыток остаются на устройстве.",internetHint:"Доступ в интернет можно отключить в настройках в любой момент.",internetDecline:"Не сейчас",internetAllow:"Разрешить доступ",wrInternetDisabled:"Доступ в интернет отключён. Можно загрузить CSV."});
let wrData=null,wrEnabled=false,wrRequest=0,wrAbort=null,historyShowPB=true,historyShowCompleted=true;
const wrPopover=$("wr-popover");
function wrDialogStatus(message=""){
  $("wr-dialog-status").textContent=message;$("wr-dialog-status").hidden=!message;
}
function cancelWRRequest(){wrRequest++;wrAbort?.abort();wrAbort=null;$("wr-online").disabled=false;}
function closeWR(){wrPopover.hidden=true;$("wr-compare").setAttribute("aria-expanded","false");}
function resetWR(){
  cancelWRRequest();wrData=null;wrEnabled=false;historyShowPB=historyShowCompleted=true;
  wrDialogStatus();closeWR();
}
function installWR(data){
  if(!data.records.length)throw Error("wrCsvInvalid");
  wrData=data;wrEnabled=true;
  wrDialogStatus();closeWR();hideTip();if(run&&!$("history").hidden)renderHistory();
}
$("wr-compare").onclick=()=>{
  if(!wrPopover.hidden){closeWR();return;}
  wrPopover.hidden=false;$("wr-compare").setAttribute("aria-expanded","true");
};
document.addEventListener("click",e=>{if(!e.target.closest(".wr-picker, #internet-dialog"))closeWR();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!wrPopover.hidden&&!$("internet-dialog").open){closeWR();$("wr-compare").focus();}});
$("legend-pb").onclick=()=>{historyShowPB=!historyShowPB;historyView={...historyView,y:0,h:1};hideTip();renderHistory();};
$("legend-completed").onclick=()=>{historyShowCompleted=!historyShowCompleted;historyView={...historyView,y:0,h:1};hideTip();renderHistory();};
$("wr-legend").onclick=()=>{wrEnabled=!wrEnabled;historyView={...historyView,y:0,h:1};hideTip();renderHistory();};
$("wr-upload").onclick=()=>{$("wr-file").value="";$("wr-file").click();};
$("wr-file").onchange=async()=>{
  const file=$("wr-file").files[0],primary=run;
  if(!file)return;
  cancelWRRequest();const id=wrRequest;
  try{
    if(!/\.csv$/i.test(file.name)||file.size>10*1024*1024)throw Error("wrCsvInvalid");
    const records=WorldRecords.parseCSV(await file.text());
    if(id!==wrRequest||run!==primary)return;
    installWR({records,label:file.name,url:"https://www.speedrun.com/"});
  }catch(e){if(id===wrRequest)wrDialogStatus(t("wrCsvInvalid"));}
};
$("wr-online").onclick=()=>{
  if(!preferences.internetAccess){requestInternetAccess(true);return;}
  loadWRFromOnline();
};
async function loadWRFromOnline(){
  if(!preferences.internetAccess||!run)return;
  cancelWRRequest();
  const primary=run,id=wrRequest,controller=new AbortController();wrAbort=controller;
  $("wr-online").disabled=true;wrDialogStatus(t("wrLoading"));
  try{
    const dates=[...run.attemptDates.values()];
    if(!dates.length)throw Error("wrNoDates");
    const earliest=dates.reduce((a,b)=>Math.min(a,b),Infinity);
    const source=await WorldRecords.resolveAutomatic(primary,controller.signal);
    const data=await WorldRecords.loadOnline(source,earliest,controller.signal,n=>{
      if(id===wrRequest)wrDialogStatus(t("wrLoading")+" "+t("wrLoaded")(n));
    });
    if(id!==wrRequest||run!==primary)return;
    installWR(data);
  }catch(e){if(id===wrRequest&&!controller.signal.aborted)wrDialogStatus(Object.hasOwn(copy[lang],e.message)?t(e.message):t("wrApiError"));}
  finally{if(id===wrRequest){$("wr-online").disabled=false;wrAbort=null;}}
}
function updateWRControls(samples){
  $("wr-compare").dataset.active=String(wrEnabled);
  $("legend-pb").setAttribute("aria-pressed",String(historyShowPB));
  $("legend-completed").setAttribute("aria-pressed",String(historyShowCompleted));
  $("wr-legend").setAttribute("aria-pressed",String(wrEnabled));
  $("wr-legend").hidden=!wrData;
  $("wr-status").hidden=!wrEnabled||!!samples.length;
  $("wr-status").textContent=t("wrNoDates");
  const source=$("wr-source");source.hidden=!wrEnabled||!wrData;
  source.replaceChildren();
  if(wrEnabled&&wrData){
    const a=el("a","speedrun.com");a.href=wrData.url;a.target="_blank";a.rel="noopener noreferrer";
    source.append(document.createTextNode(t("wrSource")+": "+wrData.label+" · "),a);
  }
}
// Both history charts use a fixed full-data domain and a two-dimensional viewport.
const fullHistoryView=()=>({x:0,w:1,y:0,h:1});
const minHistoryZoom=.0001;
Object.assign(copy.en,{historyZoomHelp:"Scroll to zoom both axes; Shift or the bottom axis for horizontal only, Alt or the time axis for vertical only. Drag to pan."});
Object.assign(copy.ru,{historyZoomHelp:"Колесо — обе оси; Shift или нижняя ось — горизонталь, Alt или ось времени — вертикаль. Перетаскивание — перемещение."});
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
function constrainHistoryView(v){
  const w=clamp(v.w,.02),h=clamp(v.h,minHistoryZoom);
  return {x:w>=.95?0:clamp(v.x,0,1-w),w:w>=.95?1:w,y:h>=.95?0:clamp(v.y,0,1-h),h:h>=.95?1:h};
}
function zoomHistoryView(v,factor,ax=.5,ay=.5,axes="both"){
  const w=axes==="y"?v.w:clamp(v.w*factor,.02),h=axes==="x"?v.h:clamp(v.h*factor,minHistoryZoom);
  return constrainHistoryView({x:v.x+(v.w-w)*ax,w,y:v.y+(v.h-h)*ay,h});
}
function historyZoomControls(container,view,attribute,canX=true,canY=true){
  container.hidden=!canX&&!canY;
  container.title=t("historyZoomHelp");
  for(const btn of container.querySelectorAll("button")){
    const type=btn.dataset[attribute];
    btn.disabled=type==="in"?(!canX||view.w<=.02)&&(!canY||view.h<=minHistoryZoom):view.w===1&&view.h===1;
    if(type!=="reset")btn.setAttribute("aria-label",t(type==="in"?"zoomIn":"zoomOut"));
  }
}
function attachHistoryNavigation(chart,controls,attribute,getView,setView,pointSelector,clear){
  let drag=null;
  const plot=()=>chart.querySelector("svg .history-plot-bounds")?.getBoundingClientRect();
  const zoom=(factor,ax=.5,ay=.5,axes="both")=>setView(zoomHistoryView(getView(),factor,ax,ay,axes));
  controls.onclick=e=>{
    const action=e.target.dataset[attribute];
    if(action==="reset")setView(fullHistoryView());
    if(action==="in"||action==="out")zoom(action==="in"?.87:1/.87);
  };
  chart.addEventListener("wheel",e=>{
    const box=plot();
    if(!box||controls.hidden||e.ctrlKey||e.metaKey||!e.deltaY)return;
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?100:1);
    const ax=clamp((e.clientX-box.left)/box.width),ay=clamp((e.clientY-box.top)/box.height);
    const axes=e.shiftKey||e.clientY>box.bottom?"x":e.altKey||e.clientX<box.left?"y":"both";
    zoom(Math.exp(clamp(delta,-120,120)*.0013),ax,ay,axes);
  },{passive:false});
  chart.onpointerdown=e=>{
    const v=getView(),box=plot();
    if(e.button!==0||!box||(v.w===1&&v.h===1)||e.target.closest(pointSelector))return;
    e.preventDefault();clear();drag={id:e.pointerId,x:e.clientX,y:e.clientY,v,w:box.width,h:box.height};
    chart.setPointerCapture(e.pointerId);chart.classList.add("dragging");
  };
  chart.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const {v,x,y,w,h}=drag;
    setView(constrainHistoryView({...v,x:v.x-(e.clientX-x)*v.w/Math.max(1,w),y:v.y-(e.clientY-y)*v.h/Math.max(1,h)}));
  };
  chart.onlostpointercapture=()=>{drag=null;chart.classList.remove("dragging");};
}
let historyView=fullHistoryView();
const historyChart=$("history-chart");
attachHistoryNavigation(historyChart,$("history-controls"),"zoom",()=>historyView,v=>{historyView=v;hideTip();renderHistory();},".history-point,.history-wr-point",hideTip);
function historySaved(r){
  return r.saved===null?null:"−"+(r.saved>=60*UNIT?duration(r.saved):(r.saved/UNIT).toFixed(3));
}
function historyWRBy(match){
  return match.by===null?null:match.by<60*UNIT?(Math.max(0,match.by)/UNIT).toFixed(3):duration(match.by);
}
function historyWRGap(r,wr){
  const gap=r.time-wr.time,sign=gap<0?"−":gap>0?"+":"";
  return sign+duration(Math.abs(gap));
}
function historyWRCell(r,model){
  const cell=el("td",undefined,"record-wr");
  const match=model.matched.get(r.id),wr=model.comparisons.get(r.id);
  if(match){
    const by=historyWRBy(match);
    cell.append(el("span",by===null?t("wrWorld"):t("wrBy")+" "+by,"record-wr-match"));
    if(match.unsubmitted)cell.append(el("small",t("wrUnsubmitted"),"record-wr-meta"));
  }else if(wr)cell.append(el("span",historyWRGap(r,wr),"wr-compare-value"));
  else cell.textContent="—";
  return cell;
}
function historyDetails(r,date,comparison=null){
  const saved=historySaved(r);
  const details=[el("strong",duration(r.time),"history-time")];
  if(saved){
    const change=el("div",undefined,"history-saving");
    change.append(el("span",t("improvement")),el("b",saved));details.push(change);
  }
  if(comparison)details.push(comparison);
  details.push(el("small",date+" · "+t("attempt")+" #"+r.id,"history-meta"));
  return details;
}
// Use clock-aligned, readable ticks rather than subdividing the raw time range.
function historyTickStep(span){
  const target=Math.max(.001,span/6);
  const steps=[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,15,30,60,120,180,300,600,900,1800,3600];
  return Math.round((steps.find(step=>step>=target)??3600*Math.ceil(target/3600))*UNIT);
}
function historyScale(min,max){
  const step=Math.max(UNIT,historyTickStep(Math.max(0,max-min)/UNIT));
  let lo=Math.floor(min/step)*step,hi=Math.ceil(max/step)*step;
  if(lo===hi){lo=Math.max(0,lo-step);hi+=step;}
  return {min:lo,max:hi};
}
function historyViewportScale(min,max,view){
  const full=historyScale(min,max),range=full.max-full.min;
  const span=Math.min(range,Math.max(UNIT*.006,range*view.h));
  const lo=Math.min(full.max-span,full.min+range*view.y),hi=lo+span,step=historyTickStep((hi-lo)/UNIT);
  const first=Math.ceil(lo/step-1e-9),last=Math.floor(hi/step+1e-9);
  const precision=step>=UNIT?0:Math.min(3,Math.ceil(-Math.log10(step/UNIT)));
  return {min:lo,max:hi,ticks:Array.from({length:Math.max(0,last-first+1)},(_,i)=>(first+i)*step),
    format:tick=>{const parts=duration(tick).split(".");return parts[0]+(precision?"."+(parts[1]??"000").padEnd(3,"0").slice(0,precision):"");}};
}
let historyListRun=null,historyListLang=null,historyListWR=null,historyListTolerance=null,historyListWREnabled=null;
function renderHistory(){
  const model=WorldRecords.historyModel(run.completed,wrData?.records??[],preferences.wrTolerance);
  const completed=model.attempts,records=completed.filter(r=>r.isPB),chart=$("history-chart");
  $("history-empty").hidden=!!records.length;
  $("history-unconfirmed").hidden=!run.unconfirmedCompleted;
  $("history-unconfirmed").textContent=run.unconfirmedCompleted?t("unconfirmedHistory")(run.unconfirmedCompleted):"";
  $("history-summary").hidden=!records.length;
  $("history-legend").hidden=!completed.length;
  historyZoomControls($("history-controls"),historyView,"zoom",completed.length>1,!!completed.length);
  resetHistoryInspection?.();resetHistoryInspection=null;
  chart.replaceChildren();
  const samples=wrEnabled&&wrData&&completed.length?WorldRecords.attemptSeries(wrData.records,run.attemptDates,completed[0].id,completed.at(-1).id,model.aligned):[];
  updateWRControls(samples);
  if(!records.length)return;
  const dates=new Intl.DateTimeFormat(lang,{dateStyle:"medium",timeZone:"UTC"});
  const format=r=>Number.isFinite(r.date)?dates.format(r.date):t("dateUnknown");
  if(historyListRun!==run||historyListLang!==lang||historyListWR!==wrData||historyListTolerance!==preferences.wrTolerance||historyListWREnabled!==wrEnabled){
    historyListRun=run;historyListLang=lang;historyListWR=wrData;historyListTolerance=preferences.wrTolerance;historyListWREnabled=wrEnabled;
    $("history-wr-header").hidden=!wrEnabled;
    $("history-record-count").textContent=t("recordCount")(records.length);
    // Reverse only the displayed history, never the chronological model used by the graph.
    $("history-rows").replaceChildren(...records.slice().reverse().map((r,i)=>{
      const item=el("tr",undefined,i===0?"record-latest":undefined);
      // Gradually return to the original compact row size after the newest PBs.
      const emphasis=Math.max(0,1-i/Math.min(5,Math.max(1,records.length-1)));
      item.style.setProperty("--record-emphasis",String(emphasis));
      if(i===0)item.setAttribute("aria-current","true");
      const marker=el("td",undefined,"record-marker");
      marker.setAttribute("aria-hidden","true");
      marker.append(el("span",undefined,"record-dot"));
      const time=el("td",undefined,"record-time");
      time.append(el("strong",duration(r.time)));
      const saved=historySaved(r);
      item.append(marker,time,el("td",saved??"—",saved===null?"record-no-save":"record-save"));
      if(wrEnabled)item.append(historyWRCell(r,model));
      item.append(el("td",format(r),"record-date"),el("td","#"+r.id,"record-attempt"));
      return item;
    }));
    $("history-rows").closest(".record-table-wrap").scrollLeft=0;
  }
  const w=Math.max(280,chart.clientWidth), h=516, left=77, right=w-28, top=20, bottom=h-41;
  const first=completed[0],last=completed.at(-1);
  const idRange=last.id-first.id, startId=first.id+historyView.x*idRange, endId=startId+historyView.w*idRange;
  const timeAt=id=>{
    const i=records.findIndex(r=>r.id>=id);
    if(i<=0)return i===0?records[0].time:records.at(-1).time;
    const a=records[i-1],b=records[i];
    return a.time+(b.time-a.time)*(id-a.id)/(b.id-a.id);
  };
  const visible=[{id:startId,time:timeAt(startId)},...records.filter(r=>r.id>startId&&r.id<endId),{id:endId,time:timeAt(endId)}];
  const visibleRuns=completed.filter(r=>r.id>=startId-1e-8&&r.id<=endId+1e-8);
  let maxTime=-Infinity,minTime=Infinity;
  const allTimes=completed.filter(r=>r.isPB?historyShowPB:historyShowCompleted);
  for(const r of allTimes){maxTime=Math.max(maxTime,r.time);minTime=Math.min(minTime,r.time);}
  // Connect WR changes with straight segments in the attempt-number domain.
  const wrChanges=wrEnabled?WorldRecords.changePoints(samples,model.aligned,model.matched):[];
  const wrPoints=[...wrChanges];
  if(wrPoints.length&&wrPoints.at(-1).id<(samples.at(-1)?.id??last.id))wrPoints.push({...wrPoints.at(-1),id:samples.at(-1)?.id??last.id});
  const wrVisible=WorldRecords.lineWindow(wrPoints,startId,endId);
  for(const r of wrPoints){minTime=Math.min(minTime,r.time);maxTime=Math.max(maxTime,r.time);}
  if(!Number.isFinite(minTime)){minTime=records.at(-1).time;maxTime=records[0].time;}
  const scale=historyViewportScale(minTime,maxTime,historyView);
  minTime=scale.min;maxTime=scale.max;
  const range=maxTime-minTime;
  const x=r=>last.id===first.id?(left+right)/2:left+(right-left)*((r.id-first.id)/(last.id-first.id)-historyView.x)/historyView.w;
  const y=r=>range?top+(bottom-top)*(r.time-minTime)/range:(top+bottom)/2;
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  const add=(tag,attrs,content,parent=svg)=>{
    const n=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    if(content)n.textContent=content;
    parent.append(n);return n;
  };
  svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
  svg.setAttribute("role","img");svg.setAttribute("aria-label",t("progression"));
  for(const tick of scale.ticks){
    const yy=y({time:tick});
    add("line",{x1:left,x2:right,y1:yy,y2:yy,class:"history-grid"});
    add("text",{x:left-8,y:yy+4,"text-anchor":"end"},scale.format(tick));
  }
  add("rect",{x:left,y:top,width:right-left,height:bottom-top,fill:"transparent",class:"history-plot-bounds"});
  const defs=add("defs",{});
  const clip=add("clipPath",{id:"history-clip"},null,defs);
  const gradient=add("linearGradient",{id:"history-fill",x1:"0",x2:"0",y1:"0",y2:"1"},null,defs);
  add("stop",{offset:"0","stop-color":"var(--save-color)","stop-opacity":.17},null,gradient);
  add("stop",{offset:"1","stop-color":"var(--save-color)","stop-opacity":.025},null,gradient);
  add("rect",{x:left-8,y:top-5,width:right-left+16,height:bottom-top+10},null,clip);
  const plot=add("g",{"clip-path":"url(#history-clip)"});
  let inspectedPoint=null;
  resetHistoryInspection=()=>{
    inspectedPoint?.classList.remove("active");inspectedPoint=null;plot.classList.remove("inspecting");
  };
  function bindHistoryPoint(point,makeDetails){
    const show=e=>{
      if(chart.classList.contains("dragging"))return;
      const alreadyOpen=inspectedPoint===point&&!tooltip.hidden;
      if(alreadyOpen&&!e)return;
      if(!alreadyOpen){
        hideTip();inspectedPoint=point;
        tooltip.replaceChildren(makeDetails());tooltip.hidden=false;
        plot.classList.add("inspecting");point.classList.add("active");
      }
      const box=point.getBoundingClientRect();
      placeTip(e?.clientX??box.right,e?.clientY??box.top);
    };
    const clear=()=>{if(inspectedPoint===point)hideTip();};
    point.onpointerenter=point.onpointermove=show;
    point.onpointerdown=e=>{if(e.button===0){e.preventDefault();show(e);}};
    point.onfocus=()=>show();
    point.onpointerleave=point.onblur=clear;
  }
  const path=visible.map((r,i)=>`${i?"L":"M"}${x(r)} ${y(r)}`).join(" ");
  if(historyShowPB&&idRange)add("path",{d:`${path} L${right} ${bottom} L${left} ${bottom} Z`,fill:"url(#history-fill)",class:"history-fill"},null,plot);
  if(historyShowPB)add("path",{d:path,class:"history-line"},null,plot);
  if(wrVisible.length){
    const wrPath=wrVisible.map((r,i)=>`${i?"L":"M"}${x(r)} ${y(r)}`).join(" ");
    add("path",{d:wrPath,class:"history-wr-line"},null,plot);
    for(const r of wrChanges){
      const match=model.matched.get(r.id);
      if(r.id<startId||r.id>endId||r.time<minTime||r.time>maxTime||(historyShowPB&&match&&(match.localRecord??match.record)===r.record))continue;
      const point=add("circle",{cx:x(r),cy:y(r),r:4,class:"history-wr-point",tabindex:0,
        "aria-label":t("wrWorld")+" · "+duration(r.time)+" · "+format(r.record)},null,plot);
      bindHistoryPoint(point,()=>{
        const details=el("div",undefined,"history-tip");
        details.append(el("span",t("wrWorld"),"wr-compare-value"),el("strong",duration(r.time),"history-time"));
        if(r.record.players)details.append(el("span",t("wrAuthor")+" "+r.record.players,"history-author"));
        if(r.record.unsubmitted)details.append(el("small",t("wrUnsubmitted"),"history-meta"));
        details.append(el("small",format(r.record),"history-meta"));
        return details;
      });
    }
  }
  // Draw ordinary completions first so that PBs remain prominent.
  for(const r of [...visibleRuns.filter(r=>!r.isPB),...visibleRuns.filter(r=>r.isPB)]){
    if((r.isPB?!historyShowPB:!historyShowCompleted)||x(r)<left-.01||x(r)>right+.01||r.time<minTime||r.time>maxTime)continue;
    const match=model.matched.get(r.id);
    const point=add("circle",{cx:x(r),cy:y(r),r:r.isPB?5:4,class:r.isPB?(match?"history-point history-point-wr":"history-point"):"history-point history-point-completed",tabindex:0,"aria-label":`${format(r)} · #${r.id} · ${duration(r.time)}${match?" · PB · WR":r.isPB?" · PB":""}`},null,plot);
    bindHistoryPoint(point,()=>{
      const details=el("div",undefined,"history-tip");
      const wr=wrEnabled?model.comparisons.get(r.id):null;
      let compare=null;
      if(match){
        compare=el("div",undefined,"history-saving history-match-value");
        compare.append(el("span",match.by===null?t("wrWorld"):t("wrBy")));
        if(match.by!==null)compare.append(el("span",historyWRBy(match)));
      }else if(wr){
        compare=el("div",undefined,"history-saving");
        compare.append(el("span",t("wrGap")),el("span",historyWRGap(r,wr),"wr-compare-value"));
      }
      const rows=historyDetails(r,format(r),compare);
      if(match?.unsubmitted)rows.splice(rows.length-1,0,el("small",t("wrUnsubmitted"),"history-meta"));
      details.append(...rows);
      return details;
    });
  }
  const low=Math.ceil(first.id+historyView.x*(last.id-first.id)-1e-8),high=Math.floor(first.id+(historyView.x+historyView.w)*(last.id-first.id)+1e-8);
  const labels=[...new Set([low,Math.round((low+high)/2),high])].filter(id=>id>=low&&id<=high);
  for(const id of labels)add("text",{x:x({id}),y:bottom+25,"text-anchor":"middle"},"#"+id);
  chart.append(svg);
}
// Recorded segment times, not cumulative checkpoints. Explicit skipped
// predecessors identify combined intervals and cannot be assigned to this split.
function splitHistoryData(run,index){
  const row=run.rows[index],prior=run.rows[index-1]?.history;
  const entries=[...(row.history||[])].filter(([id,time])=>Number.isSafeInteger(id)&&Number.isSafeInteger(time)&&time>=0&&prior?.get(id)!==null);
  const points=[],manual=[];
  for(const [position,[id,time]] of entries.entries()){
    if(id>0)points.push({id,time,date:run.attemptDates.get(id),manual:false});
    else manual.push({time,position,manual:true});
  }
  // An edited/imported best can exist only in BestSegmentTime. Preserve it
  // without inventing a real attempt ID or an exact date.
  const best=row.best.GameTime;
  if(Number.isSafeInteger(best)&&best>=0&&!entries.some(([,time])=>Math.abs(time-best)<5000)){
    manual.push({time:best,position:entries.length,manual:true,savedBest:true});
  }
  const real=points.slice().sort((a,b)=>a.id-b.id);
  const gaps=new Map(),unplaced=[];
  for(const m of manual){
    // Interleaved XML entries provide local order. Sorted synthetic IDs do
    // not encode an attempt number; use the first comparable/faster time as
    // a chronological estimate instead of always putting them at the start.
    const next=entries.slice(m.position+1).find(([id])=>id>0)?.[0];
    const prev=entries.slice(0,m.position).findLast(([id])=>id>0)?.[0];
    let right,left;
    if(prev!==undefined&&next!==undefined&&prev<next){
      left=prev;right=next;
    }else{
      const comparable=real.findIndex(p=>p.time<=m.time+4999);
      if(comparable>0){
        right=real[comparable].id;left=real[comparable-1].id;
      }else{
        // There is no observed pair that brackets this time. Do not fabricate
        // an attempt number, date, or an improvement at the end of the graph.
        unplaced.push(m);continue;
      }
    }
    const key=left+":"+right;
    if(!gaps.has(key))gaps.set(key,{left,right,items:[]});
    gaps.get(key).items.push(m);
  }
  for(const {left,right,items} of gaps.values())items.forEach((m,i)=>{
    points.push({...m,id:left+(right-left)*(i+1)/(items.length+1)});
  });
  points.sort((a,b)=>a.id-b.id);
  let fastest=Infinity;
  const records=points.filter(p=>{
    if(p.time>=fastest)return false;
    p.saved=Number.isFinite(fastest)?fastest-p.time:null;p.record=true;fastest=p.time;return true;
  });
  return {points,records,manual:manual.length>0,unplaced};
}
Object.assign(copy.en,{splitHistory:"Split history",closeSplitHistory:"Close split history",splitAttempts:"Attempts",splitBest:"Best split",manualInput:"Manual input",splitHistoryEmpty:"No recorded times for this split.",manualInputHint:"Manual times have no recorded date. Positions on the chart are estimates from neighboring recorded times.",manualDateUnknown:"Manual input · Attempt # ?",savedBestDateUnknown:"Saved best · Attempt # ?",savedBestLabel:"Saved best"});
Object.assign(copy.ru,{splitHistory:"История сплита",closeSplitHistory:"Закрыть историю сплита",splitAttempts:"Попытки",splitBest:"Лучший сплит",manualInput:"Ручной ввод",splitHistoryEmpty:"Нет записанных времён для этого сплита.",manualInputHint:"У ручных записей нет даты. Положение на графике оценено по соседним записанным временам.",manualDateUnknown:"Ручной ввод · Попытка # ?",savedBestDateUnknown:"Сохранённое лучшее время · Попытка # ?",savedBestLabel:"Сохранённое лучшее время"});
const splitHistoryDialog=$("split-history-dialog"),splitHistoryChart=$("split-history-chart"),splitHistoryTip=$("split-history-tooltip");
let splitHistory=null,splitView=fullHistoryView(),activeSplitPoint=null;
let splitSeries={attempt:true,best:true,manual:true};
function clearSplitHistoryTip(){
  activeSplitPoint?.classList.remove("active");
  activeSplitPoint=null;splitHistoryTip.hidden=true;
  splitHistoryChart.querySelector("svg")?.classList.remove("inspecting");
}
function openSplitHistory(index){
  if(!run?.rows[index])return;
  hideTip();splitHistory=splitHistoryData(run,index);splitView=fullHistoryView();splitSeries={attempt:true,best:true,manual:true};
  $("split-history-title").textContent=run.rows[index].name;
  $("split-history-close").setAttribute("aria-label",t("closeSplitHistory"));
  $("split-history-empty").hidden=!!splitHistory.points.length;
  $("split-history-legend").hidden=!splitHistory.points.length&&!splitHistory.manual;
  $("split-manual-legend").hidden=!splitHistory.manual;
  $("split-history-note").hidden=!splitHistory.manual;
  if(!splitHistoryDialog.open)splitHistoryDialog.showModal();
  renderSplitHistory();
}
$("split-history-legend").onclick=e=>{
  const button=e.target.closest("button[data-series]");
  if(!button)return;
  const key=button.dataset.series;splitSeries[key]=!splitSeries[key];
  splitView={...splitView,y:0,h:1};
  renderSplitHistory();
};
function renderSplitHistory(){
  clearSplitHistoryTip();splitHistoryChart.replaceChildren();
  if(!splitHistoryDialog.open||!splitHistory){$("split-history-controls").hidden=true;return;}
  for(const button of $("split-history-legend").querySelectorAll("button[data-series]"))button.setAttribute("aria-pressed",String(splitSeries[button.dataset.series]));
  const {points,records,unplaced}=splitHistory;
  const unknown=$("split-manual-unplaced");
  unknown.replaceChildren();
  unknown.hidden=!splitSeries.manual||!unplaced.length;
  if(!unknown.hidden){
    for(const savedBest of [false,true]){
      const entries=unplaced.filter(p=>!!p.savedBest===savedBest);if(!entries.length)continue;
      const row=el("div",undefined,"split-manual-row");
      row.append(el("span",t(savedBest?"savedBestDateUnknown":"manualDateUnknown"),"split-manual-caption"));
      const values=el("div",undefined,"split-manual-values");
      for(const p of entries)values.append(el("span",duration(p.time),"split-manual-value"));
      row.append(values);unknown.append(row);
    }
  }
  $("split-history-note").hidden=!splitSeries.manual||!points.some(p=>p.manual);
  $("split-history-empty").hidden=!!(points.length||(splitSeries.manual&&unplaced.length));
  if(!points.length){$("split-history-controls").hidden=true;return;}
  const first=points[0].id,last=points.at(-1).id;
  const range=last-first,start=first+range*splitView.x,end=start+range*splitView.w;
  let activeRecords=records,activePoints=points;
  if(!splitSeries.manual){
    let fastest=Infinity;
    activePoints=points.filter(p=>!p.manual).map(p=>{const record=p.time<fastest,saved=record&&Number.isFinite(fastest)?fastest-p.time:null;if(record)fastest=p.time;return {...p,record,saved};});
    activeRecords=activePoints.filter(p=>p.record);
  }
  const shown=activePoints.filter(p=>p.manual|| (p.record?splitSeries.best:splitSeries.attempt));
  const visible=shown.filter(p=>p.id>=start-1e-8&&p.id<=end+1e-8);
  const progression=splitSeries.best?[...activeRecords]:[];
  if(progression.length&&progression.at(-1).id<last)progression.push({...progression.at(-1),id:last});
  const trend=WorldRecords.lineWindow(progression,start,end);
  const domain=[...shown,...progression];
  let min=Infinity,max=-Infinity;
  for(const p of domain.length?domain:points){min=Math.min(min,p.time);max=Math.max(max,p.time);}
  if(!Number.isFinite(min)){min=0;max=UNIT;}
  const scale=historyViewportScale(min,max,splitView),w=Math.max(260,splitHistoryChart.clientWidth),h=w<520?310:390,left=w<520?62:72,right=w-18,top=16,bottom=h-32;
  const x=p=>range?left+(right-left)*(p.id-start)/(end-start):(left+right)/2;
  const y=p=>top+(bottom-top)*(p.time-scale.min)/(scale.max-scale.min);
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  const add=(tag,attrs={},label="",parent=svg)=>{
    const n=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    if(label)n.textContent=label;parent.append(n);return n;
  };
  svg.setAttribute("viewBox",`0 0 ${w} ${h}`);svg.setAttribute("aria-label",t("splitHistory")+" · "+$("split-history-title").textContent);
  for(const tick of points.length?scale.ticks:[]){
    const yy=y({time:tick});
    add("line",{x1:left,x2:right,y1:yy,y2:yy,class:"history-grid"});
    add("text",{x:left-8,y:yy+4,"text-anchor":"end"},scale.format(tick));
  }
  add("rect",{x:left,y:top,width:right-left,height:bottom-top,fill:"transparent",class:"history-plot-bounds"});
  const defs=add("defs"),grad=add("linearGradient",{id:"split-history-fill",x1:0,x2:0,y1:0,y2:1},"",defs);
  add("stop",{offset:"0","stop-color":"var(--split-best-color)","stop-opacity":.17},"",grad);
  add("stop",{offset:"1","stop-color":"var(--split-best-color)","stop-opacity":.025},"",grad);
  const clip=add("clipPath",{id:"split-history-clip"},"",defs);
  add("rect",{x:left-5,y:top-5,width:right-left+10,height:bottom-top+10},"",clip);
  const plot=add("g",{"clip-path":"url(#split-history-clip)"});
  if(trend.length>1){
    const path=trend.map((p,i)=>`${i?"L":"M"}${x(p)} ${y(p)}`).join(" ");
    add("path",{d:`${path} L${x(trend.at(-1))} ${bottom} L${x(trend[0])} ${bottom} Z`,fill:"url(#split-history-fill)",class:"history-fill"},"",plot);
    add("path",{d:path,class:"history-line split-best-line"},"",plot);
  }
  const dateFormat=new Intl.DateTimeFormat(lang,{dateStyle:"medium",timeZone:"UTC"});
  for(const p of [...visible.filter(p=>!p.record),...visible.filter(p=>p.record)]){
    if(p.time<scale.min||p.time>scale.max)continue;
    const label=p.manual?t(p.savedBest?"savedBestLabel":"manualInput")+" · "+t("attempt")+" # ?":t("attempt")+" #"+p.id;
    const px=x(p),py=y(p);
    const marker=p.manual?add("path",{d:`M${px} ${py-4} L${px+4} ${py} L${px} ${py+4} L${px-4} ${py} Z`,class:"split-history-manual"+(p.record&&splitSeries.best?" split-history-record":"")},"",plot):
      add("circle",{cx:px,cy:py,r:p.record?5:visible.length>500?2.5:3.6,class:p.record?"split-history-attempt split-history-record":"split-history-attempt"},"",plot);
    marker.setAttribute("tabindex","0");marker.setAttribute("aria-label",duration(p.time)+" · "+label);
    const show=e=>{
      if(splitHistoryChart.classList.contains("dragging"))return;
      const alreadyOpen=activeSplitPoint===marker&&!splitHistoryTip.hidden;
      if(alreadyOpen&&!e)return;
      if(!alreadyOpen){
        clearSplitHistoryTip();activeSplitPoint=marker;
        const details=el("div",undefined,"history-tip");
        details.append(el("strong",duration(p.time),"history-time"));
        if(p.saved!=null){const improvement=el("div",undefined,"history-saving");improvement.append(el("span",t("improvement")),el("b",historySaved(p)));details.append(improvement);}
        details.append(el("small",label+(Number.isFinite(p.date)?" · "+dateFormat.format(p.date):""),"history-meta"));
        splitHistoryTip.replaceChildren(details);splitHistoryTip.hidden=false;
        marker.classList.add("active");svg.classList.add("inspecting");
      }
      const rect=marker.getBoundingClientRect();
      placeTip(e?.clientX??rect.right,e?.clientY??rect.top,splitHistoryTip);
    };
    marker.onpointerenter=marker.onpointermove=show;
    marker.onpointerdown=e=>{if(e.button===0){e.preventDefault();show(e);}};
    marker.onfocus=()=>show();
    marker.onpointerleave=marker.onblur=()=>{if(activeSplitPoint===marker)clearSplitHistoryTip();};
  }
  const low=Math.ceil(start-1e-8),high=Math.floor(end+1e-8);
  for(const id of [...new Set([low,Math.round((low+high)/2),high])].filter(id=>id>=low&&id<=high&&id>0))
    add("text",{x:x({id}),y:h-10,"text-anchor":"middle"},"#"+id);
  splitHistoryChart.append(svg);
  historyZoomControls($("split-history-controls"),splitView,"splitZoom",!!range,!!points.length);
}
$("split-history-close").onclick=()=>splitHistoryDialog.close();
splitHistoryDialog.addEventListener("click",e=>{if(e.target===splitHistoryDialog)splitHistoryDialog.close();});
splitHistoryDialog.addEventListener("close",()=>{clearSplitHistoryTip();splitHistory=null;hideTip();});
splitHistoryDialog.addEventListener("scroll",clearSplitHistoryTip,{passive:true});
attachHistoryNavigation(splitHistoryChart,$("split-history-controls"),"splitZoom",()=>splitView,v=>{splitView=v;renderSplitHistory();},".split-history-attempt,.split-history-manual",clearSplitHistoryTip);
let splitHistoryWidth=0;
new ResizeObserver(([entry])=>{
  const width=entry.contentRect.width;
  if(splitHistoryDialog.open&&width&&width!==splitHistoryWidth){splitHistoryWidth=width;renderSplitHistory();}
}).observe(splitHistoryChart);
const tabs=$("view-tabs");
function switchView(view){
  tabs.dataset.view=view;
  for(const btn of tabs.querySelectorAll("button")){
    const active=btn.dataset.view===view;btn.tabIndex=active?0:-1;btn.setAttribute("aria-selected",active);
  }
  $("workspace").hidden=view!=="pb";
  $("history").hidden=view!=="history";
  if(view==="history"){hideTip();renderHistory();}else render();
}
tabs.onclick=e=>{const btn=e.target.closest("button");if(btn)switchView(btn.dataset.view);};
tabs.onkeydown=e=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
  e.preventDefault();
  const view=e.key==="Home"?"pb":e.key==="End"?"history":tabs.dataset.view==="pb"?"history":"pb";
  switchView(view);$("tab-"+view).focus();
};
let historyWidth=0;
new ResizeObserver(([entry])=>{
  const width=entry.contentRect.width;
  if(run&&!$("history").hidden&&width&&width!==historyWidth){historyWidth=width;renderHistory();}
}).observe($("history-chart"));
function render(){
  computed=stats(run);
  $("run-title").textContent=run.game;
  $("run-meta").textContent=run.category;
  $("run-meta").hidden=!run.category;
  $("count").textContent=computed.length+" "+t("count");
  const valid=computed.filter(r=>r.delta!==null);
  const time= sum(computed,"delta");
  const metricLabel=k=>k==="pb"?t("pb"):k==="best"?t("sumBest"):t(modes[k]);
  $("metrics").replaceChildren(...[[metricLabel(compare),duration(computed.at(-1).split)],[metricLabel(against),duration(run.series[against].at(-1).split)],[t(against==="best"?"timeSave":"difference"),duration(time)]].map(([label,v])=>{
    const x=el("div"); x.append(el("dt",label),el("dd",v));return x;
  }));
  $("source-header").textContent=compare==="pb"?t("segmentTime"):t(modeLabel[compare]);
  $("target-header").textContent=against==="pb"?t("pbSegment"):t(modeLabel[against]);
  const missing=computed.length-valid.length;
  $("notice").hidden=!missing;
  $("notice").textContent=missing?t("missingPair")(missing):"";
  table();
  draw();
  renderDeltaGraph();
}
function choices(selected=""){
  course.replaceChildren(new Option(t("all"),""),...run.groups.flatMap((g,i)=>g.last>g.first?[new Option(groupName(g),String(i))]:[]));
  course.value=[...course.options].some(o=>o.value===selected)?selected:"";
  course.hidden=!run.groups.length;
  comparisonChoices();
}
function comparisonChoices(){
  for(const [id,current,opposite] of [["compare",compare,against],["against",against,compare]]){
    $(id).replaceChildren(...Object.entries(modes).filter(([k])=>run.series[k]&&(k!=="other"||id==="against")).map(([k,label])=>{
      const option=new Option(t(label),k);
      option.disabled=k===opposite||(k!==current&&!run.series[k].some(r=>r.segment!==null));
      return option;
    }));
    if(id==="against"){
      const action=new Option(run.series.other?t("replaceOther"):t("otherRun")+"…","load-other");
      action.disabled=!filename;
      $(id).add(action);
    }
    $(id).value=current;
  }
  deltaChoices();
}
let request=0,otherRequest=0;
function validateFile(file){
  if(!/\.lss$/i.test(file.name)) throw Error("extension");
  if(file.size>35*1024*1024)throw Error("large");
}
function showError(e){
  errorKey=Object.hasOwn(copy[lang],e.message)?e.message:"xml";
  $("error").textContent=t(errorKey);
  $("error").hidden=false;
}
function clearError(){errorKey=null;$("error").hidden=true;}
async function load(file){
  if(!file)return;
  const id=++request;
  try{
    validateFile(file);
    const parsed=readRun(await file.text());
    if(id!==request)return;
    otherRequest++;resetWR();run=parsed;filename=file.name;compare="pb";against="best";deltaComparison="previous";otherFileTarget="against";expanded.clear();pin=hovering=focused=null;clearError();
    document.body.classList.remove("is-empty");
    tabs.hidden=false;historyView=fullHistoryView();
    $("skip-data").hidden=false;
    choices();switchView(tabs.dataset.view);
  }catch(e){if(id===request)showError(e);}
}
async function loadOther(file,target="against"){
  if(!file||!filename)return;
  const id=++otherRequest,primary=run;
  try{
    validateFile(file);
    const parsed=readRun(await file.text(),true);
    if(id!==otherRequest||run!==primary)return;
    const norm=s=>s.normalize("NFKC").toLowerCase();
    if(norm(parsed.game)!==norm(run.game)||parsed.rows.length!==run.rows.length||parsed.rows.some((r,i)=>norm(r.name)!==norm(run.rows[i].name)))throw Error("routeMismatch");
    const pb=parsed.series.pb;
    if(!pb.some(r=>r.segment!==null))throw Error("otherMissing");
    if(pb.every((r,i)=>r.split===run.series.pb[i].split))throw Error("sameRun");
    run.series.other=pb;
    if(target==="delta")deltaComparison="other";else against="other";
    pin=hovering=focused=null;clearError();comparisonChoices();render();
  }catch(e){if(id===otherRequest&&run===primary)showError(e);}
}
$("open").onclick=()=>$("file").click();
$("file").onchange=e=>{load(e.target.files[0]);e.target.value="";};
$("other-file").onchange=e=>{loadOther(e.target.files[0],otherFileTarget);e.target.value="";};
const drop=$("drop");
window.addEventListener("dragover",e=>{if(Array.from(e.dataTransfer.types).includes("Files")){e.preventDefault();drop.classList.add("active");}});
window.addEventListener("dragleave",e=>{if(!e.relatedTarget)drop.classList.remove("active");});
window.addEventListener("drop",e=>{e.preventDefault();drop.classList.remove("active");load(e.dataTransfer.files[0]);});
course.onchange=()=>{hovering=focused=null;draw();};
function selectMode(id){
  const k=$(id).value;
  if(id==="against"&&k==="load-other"){
    $(id).value=against;
    otherFileTarget="against";
    if(filename)$("other-file").click();
    return;
  }
  if(!run.series[k]||(k==="other"&&id!=="against")||k===(id==="compare"?against:compare)){comparisonChoices();return;}
  if(id==="compare")compare=k;else against=k;
  hovering=focused=null;comparisonChoices();render();
}
$("compare").onchange=()=>selectMode("compare");
$("against").onchange=()=>selectMode("against");
let lastWidth=0;
new ResizeObserver(([entry])=>{
  const width=entry.contentRect.width;
  if(run&&width&&width!==lastWidth&&!$("workspace").hidden){lastWidth=width;hovering=focused=null;draw();}
}).observe($("graph"));
const root=document.documentElement, systemTheme=matchMedia("(prefers-color-scheme: dark)");
Object.assign(copy.en,{languageName:"English",settings:"Settings",closeSettings:"Close settings",theme:"Theme",system:"System",lightTheme:"Light",darkTheme:"Dark",graphColors:"Graph colors",saveColor:"Timesave",lossColor:"Timeloss",resetColors:"Reset colors",red:"Red",orange:"Orange",yellow:"Yellow",green:"Green",cyan:"Cyan",blue:"Blue",violet:"Violet"});
Object.assign(copy.ru,{languageName:"Русский",settings:"Настройки",closeSettings:"Закрыть настройки",theme:"Тема",system:"Системная",lightTheme:"Светлая",darkTheme:"Тёмная",graphColors:"Цвета графиков",saveColor:"Таймсейв",lossColor:"Таймлосс",resetColors:"Сбросить цвета",red:"Красный",orange:"Оранжевый",yellow:"Жёлтый",green:"Зелёный",cyan:"Голубой",blue:"Синий",violet:"Фиолетовый"});
// Accessible theme-specific shades, not arbitrary color inputs.
const palette={
  red:{dark:"#f68a84",light:"#b43b35"},
  orange:{dark:"#ffad6e",light:"#9c4b13"},
  yellow:{dark:"#f5de76",light:"#806200"},
  green:{dark:"#65fa97",light:"#087d35"},
  cyan:{dark:"#69d8f1",light:"#08748d"},
  blue:{dark:"#83aaff",light:"#2559b0"},
  violet:{dark:"#c4a1ff",light:"#7443b1"}
};
const preferences={theme:"system",language:"en",save:"green",loss:"red",wrTolerance:.5,internetAccess:false};
const preferenceKey="speedgraph.preferences";
try{
  const saved=JSON.parse(localStorage.getItem(preferenceKey)||"{}")||{};
  if(["system","light","dark"].includes(saved.theme))preferences.theme=saved.theme;
  if(Object.hasOwn(copy,saved.language))preferences.language=saved.language;
  if(Object.hasOwn(palette,saved.save))preferences.save=saved.save;
  if(Object.hasOwn(palette,saved.loss))preferences.loss=saved.loss;
  preferences.internetAccess=saved.internetAccess===true;
  if(typeof saved.wrTolerance==="number"&&Number.isFinite(saved.wrTolerance)&&saved.wrTolerance>=0)preferences.wrTolerance=saved.wrTolerance;
  if(preferences.save===preferences.loss)preferences.loss=preferences.save==="red"?"green":"red";
}catch{}
function persistPreferences(){
  try{localStorage.setItem(preferenceKey,JSON.stringify(preferences));}catch{}
}
const internetDialog=$("internet-dialog"),internetSwitch=$("internet-access");
let resumeOnlineWR=false;
function renderInternetAccess(){
  internetSwitch.setAttribute("aria-pressed",String(preferences.internetAccess));
}
function setInternetAccess(allowed){
  preferences.internetAccess=allowed===true;
  WorldRecords.setInternetAccess(preferences.internetAccess);
  if(!preferences.internetAccess){
    if(wrAbort){cancelWRRequest();wrDialogStatus(t("wrInternetDisabled"));}
  }else wrDialogStatus();
  persistPreferences();renderInternetAccess();
}
function requestInternetAccess(resume=false){
  resumeOnlineWR=resume;
  hideTip();
  if(!internetDialog.open)internetDialog.showModal();
}
internetSwitch.onclick=()=>{
  if(preferences.internetAccess)setInternetAccess(false);
  else requestInternetAccess();
};
$("internet-decline").onclick=()=>internetDialog.close("declined");
$("internet-allow").onclick=()=>{
  const resume=resumeOnlineWR;
  setInternetAccess(true);
  internetDialog.close("allowed");
  if(resume)loadWRFromOnline();
};
internetDialog.addEventListener("cancel",()=>{resumeOnlineWR=false;});
internetDialog.addEventListener("close",()=>{resumeOnlineWR=false;});
WorldRecords.setInternetAccess(preferences.internetAccess);
renderInternetAccess();
function applyColors(){
  const theme=root.dataset.theme;
  for(const kind of ["save","loss"]){
    root.style.setProperty("--"+kind+"-color",palette[preferences[kind]][theme]);
    $(kind+"-color-name").textContent=t(preferences[kind]);
    for(const button of $(kind+"-colors").children){
      button.style.setProperty("--swatch",palette[button.dataset.color][theme]);
      button.setAttribute("aria-pressed",String(button.dataset.color===preferences[kind]));
    }
  }
  root.style.setProperty("--wr-match-color",palette[preferences.save==="blue"?"green":"blue"][theme]);
  root.style.setProperty("--wr-color",palette[preferences.save==="yellow"?"red":"yellow"][theme]);
  root.dataset.customColors=String(preferences.save!=="green"||preferences.loss!=="red");
  // Cyan and warm hues must blend via blue/purple, not via green.
  const warm=new Set(["red","orange","yellow"]);
  root.dataset.rampDirection=preferences.save==="cyan"&&warm.has(preferences.loss)?"cool-forward":
    preferences.loss==="cyan"&&warm.has(preferences.save)?"cool-backward":"shortest";
}
function buildPalettes(){
  for(const kind of ["save","loss"]){
    const group=$(kind+"-colors");
    group.replaceChildren(...Object.keys(palette).map(color=>{
      const button=el("button",undefined,"color-option");
      button.type="button";button.dataset.color=color;
      button.setAttribute("aria-label",t(color));button.title=t(color);
      button.onclick=()=>{
        const other=kind==="save"?"loss":"save";
        // If the opposite color is selected, swap the two to keep them distinct.
        if(preferences[other]===color)preferences[other]=preferences[kind];
        preferences[kind]=color;persistPreferences();applyColors();
      };
      return button;
    }));
  }
}
function applyTheme(){
  root.dataset.theme=preferences.theme==="system"?(systemTheme.matches?"dark":"light"):preferences.theme;
  for(const button of $("theme").children)button.setAttribute("aria-pressed",String(button.dataset.themeChoice===preferences.theme));
  applyColors();
}
$("theme").onclick=e=>{
  const button=e.target.closest("[data-theme-choice]");
  if(button){preferences.theme=button.dataset.themeChoice;persistPreferences();applyTheme();}
};
systemTheme.addEventListener("change",applyTheme);
$("reset-colors").onclick=()=>{preferences.save="green";preferences.loss="red";persistPreferences();applyColors();};
const toleranceInput=$("wr-tolerance");
function updateTolerance(value){
  if(Number.isFinite(value)&&value>=0&&value!==preferences.wrTolerance){
    preferences.wrTolerance=value;persistPreferences();
    if(run&&!$("history").hidden)renderHistory();
  }
  toleranceInput.value=String(preferences.wrTolerance);
  toleranceInput.setAttribute("aria-valuenow",String(preferences.wrTolerance));
}
function readTolerance(){
  const raw=toleranceInput.value.trim().replace(",",".");
  return /^\d+(?:\.\d*)?$|^\.\d+$/.test(raw)?Number(raw):preferences.wrTolerance;
}
function stepTolerance(direction){
  const n=Math.max(0,Math.round((readTolerance()+direction*.1)*1e10)/1e10);
  updateTolerance(n);
}
updateTolerance(preferences.wrTolerance);
toleranceInput.addEventListener("change",()=>updateTolerance(readTolerance()));
toleranceInput.addEventListener("keydown",e=>{
  if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();stepTolerance(e.key==="ArrowUp"?1:-1);}
  if(e.key==="Enter"){e.preventDefault();updateTolerance(readTolerance());}
});
$("wr-tolerance-up").onclick=()=>stepTolerance(1);
$("wr-tolerance-down").onclick=()=>stepTolerance(-1);
const settingsDialog=$("settings-dialog");
$("settings-open").onclick=()=>{ $("tooltip").hidden=true;settingsDialog.showModal(); };
$("settings-close").onclick=()=>settingsDialog.close();
settingsDialog.addEventListener("click",e=>{if(e.target===settingsDialog)settingsDialog.close();});
settingsDialog.addEventListener("close",()=> $("settings-open").focus());
function language(next){
  lang=next;preferences.language=next;root.lang=next;document.title=t("title");
  for(const n of document.querySelectorAll("[data-text]"))n.textContent=t(n.dataset.text);
  $("language").value=next;renderInternetAccess();
  for(const [id,k] of [["file","file"],["other-file","otherFile"],["graph","chart"],["thresholds","thresholds"],["delta-comparison","deltaComparison"],["language","language"],["settings-open","settings"],["settings-close","closeSettings"]])$(id).setAttribute("aria-label",t(k));
  $("wr-help").setAttribute("aria-label",t("wrHelp"));
  $("wr-tolerance-up").setAttribute("aria-label",t("wrToleranceUp"));
  $("wr-tolerance-down").setAttribute("aria-label",t("wrToleranceDown"));
  $("settings-open").title=t("settings");$("settings-close").title=t("closeSettings");
  if(errorKey)$("error").textContent=t(errorKey);
  hovering=focused=null;buildPalettes();applyTheme();
  tabs.setAttribute("aria-label",t("views"));
  if(run){choices(course.value);switchView(tabs.dataset.view);}
}
// Add a language dictionary with its native languageName to extend the selector.
$("language").replaceChildren(...Object.entries(copy).map(([code,strings])=>{
  const option=el("option",strings.languageName||code);
  option.value=code;option.lang=code;return option;
}));
$("language").onchange=()=>{const next=$("language").value;if(Object.hasOwn(copy,next)){language(next);persistPreferences();}};
language(preferences.language);
