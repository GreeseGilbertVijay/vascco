import { database } from "@/lib/portal";
import { categories, today, eventDate, eventsPath, imagePath } from "@/lib/events";
import type { EventInfo } from "@/lib/events";
import type { Filter } from "mongodb";
import s from "./events.module.css";

export const dynamic="force-dynamic";

export default async function Events({searchParams}:{searchParams:Promise<Record<string,string|string[]>>}) {
  const params=await searchParams;
  const get=(key:string)=>typeof params[key]==="string"?params[key].trim().slice(0,140):"";
  const q=get("q"),location=get("location"),category=get("category"),date=get("date");
  const past=get("period")==="past";
  const page=Math.min(10000,Math.max(1,parseInt(get("page"))||1));
  const {events}=await database();
  const filter:Filter<EventInfo>={date:date || (past?{$lt:today()}:{$gte:today()})};
  if (location) filter.location=location;
  if (category) filter.category=category;
  if (q) {
    const term=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");
    filter.$or=[{title:term},{location:term},{about:term},{address:term}];
  }
  const direction=past?-1:1;
  const [locations,rows]=await Promise.all([
    events.distinct("location"),
    events.find(filter).sort({date:direction,time:direction,_id:1}).skip((page-1)*12).limit(13).toArray()
  ]);
  const url=(next:number)=>"?"+new URLSearchParams({q,location,category,date,period:past?"past":"upcoming",page:String(next)});
  return <>
    <div className={s.heading}>
      <h1>{date?"":past?"Past ":"Upcoming "}<strong>Events in Pondicherry</strong></h1>
      <p>Vascco’s event suggestions for your stay in Pondicherry. Check them out…</p>
    </div>
    <form action={eventsPath} className={s.filters}>
      <label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input name="q" type="search" aria-label="Search events" defaultValue={q} placeholder="Find your next event" maxLength={140}/>
      </label>
      <label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        <select name="location" aria-label="Event location" defaultValue={location}>
          <option value="">Event location</option>
          {locations.sort().map(item=><option key={item}>{item}</option>)}
        </select>
      </label>
      <label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/></svg>
        <select name="category" aria-label="Event category" defaultValue={category}>
          <option value="">Event category</option>
          {categories.map(item=><option key={item}>{item}</option>)}
        </select>
      </label>
      <input type="date" name="date" aria-label="Event date" defaultValue={date}/>
      {!date && past && <input type="hidden" name="period" value="past"/>}
      <button className={s.button}>Search now</button>
    </form>
    <nav className={s.nav}>
      <a href={eventsPath} aria-current={!date&&!past}>Upcoming</a>
      <a href="?period=past" aria-current={!date&&past}>Past events</a>
      {(q||category||date||location) && <a href={eventsPath}>Clear filters ×</a>}
    </nav>
    {!rows.length && <div className={s.empty}>
      <h2>{q||category||date||location?"No matching events":past?"No past events":"No upcoming events yet"}</h2>
      <p>{q||category||date||location?"Try another date or clear the filters.":"Check back for new events in Pondicherry."}</p>
    </div>}
    <div className={s.grid}>
      {rows.slice(0,12).map(item=><article key={String(item._id)}>
        <a href={eventsPath+"/"+item._id}>
          <img src={imagePath(item.images[0])} alt="" loading="lazy"/>
          <div>
            <small>{item.category} · {item.location}</small>
            <h2>{item.title}</h2>
            <time>{eventDate(item.date,item.time)}</time>
            <span className={s.button}>{item.date<today()?"View event":"Attend"} ↗</span>
          </div>
        </a>
      </article>)}
    </div>
    <nav className={s.nav}>{page>1&&<a href={url(page-1)}>← Previous</a>}{rows.length>12&&<a href={url(page+1)}>Next →</a>}</nav>
  </>;
}
