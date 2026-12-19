import { stays as picks } from "@/components/Picks";
import { stayDirectory, stayTypes } from "@/lib/activities";
import { database } from "@/lib/portal";
import s from "./stays.module.css";

type Query = {q?:string; type?:string; sort?:string; page?:string};

async function listings(q:string, category:string, sort:string, page:number) {
  const {stays,stayReviews}=await database();
  const match=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");
  const filter={
    ...(category && {category}),
    ...(q && {$or:[{title:match},{address:match},{amenities:match},{companyName:match},{category:match}]})
  };
  const [count,rows]=await Promise.all([
    stays.countDocuments(filter),
    stays.find(filter,{projection:{title:1,category:1,address:1,phone:1,verified:1,nightlyRate:1,imageVersion:1}})
      .sort(sort==="name"?{title:1,_id:1}:{created:sort==="oldest"?1:-1,_id:-1})
      .skip((page-1)*12).limit(12).toArray()
  ]);
  const ratings=await stayReviews.aggregate([
    {$match:{activity:{$in:rows.map(row=>row._id)}}},
    {$group:{_id:"$activity",avg:{$avg:"$rating"},count:{$sum:1}}}
  ]).toArray();
  return {rows,count,scores:new Map(ratings.map(r=>[String(r._id),r]))};
}

export default async function Accommodation({searchParams}:{searchParams:Promise<Query>}) {
  const params=await searchParams;
  const q=String(params.q||"").trim().slice(0,100);
  const category=stayTypes.find(t=>t===params.type)||"";
  const sort=params.sort==="name"||params.sort==="oldest"?params.sort:"newest";
  const page=Math.min(100000,Math.max(1,parseInt(params.page||"1",10)||1));
  const data=await listings(q,category,sort,page).catch(()=>null);
  const showPicksOnly=data?.count===0 && !q && !category && page===1 && sort==="newest";
  const href=(n:number)=>"?"+new URLSearchParams({q,type:category,sort,page:String(n)})+"#results";
  return <>
    <header className={s.hero}>
      <span>Pondicherry · Stay guide</span>
      <h1 className="display">Accommodation</h1>
      <p>Find a courtyard hideaway, a room by the sea or a base for exploring White Town.</p>
    </header>
    <form className={s.search} action={stayDirectory+"#results"}>
      <label>Where to stay
        <input type="search" name="q" placeholder="Property, area or amenity" defaultValue={q} maxLength={100}/>
      </label>
      <label>Property type
        <select name="type" defaultValue={category}>
          <option value="">All stays</option>
          {stayTypes.map(t=><option key={t}>{t}</option>)}
        </select>
      </label>
      <label>Sort by
        <select name="sort" defaultValue={sort}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A–Z</option>
        </select>
      </label>
      <button>Find stays <span aria-hidden="true">↗</span></button>
    </form>
    {!showPicksOnly && <div className={s.results} id="results">
      <div className={s.heading}>
        <h2>{category||"Places to stay"} {data && <small>({data.count})</small>}</h2>
        {(q || category || page>1 || sort!=="newest") && <a href={stayDirectory}>Reset filters</a>}
      </div>
      {!data ? <p role="alert">Listings are temporarily unavailable. Please try again later.</p>
        : !data.rows.length && <p>{q||category||page>1?"No stays found. Try another area or property type.":"No properties published yet."}</p>}
      <div className={s.cards}>
        {data?.rows.map(row=>{
          const id=String(row._id), score=data.scores.get(id);
          return <article key={id}>
            <a href={stayDirectory+"/"+id}>
              <img src={"/api/activities/"+id+"?stay&v="+(row.imageVersion||0)} alt="" loading="lazy"/>
              <span>{row.category}</span>
              <h3>{row.title}</h3>
            </a>
            <div className={s.meta}>
              {row.verified && <strong>✓ Vascco verified</strong>}
              {score && <span>★ {score.avg.toFixed(1)} ({score.count})</span>}
            </div>
            <p>{row.address}</p>
            <a href={"tel:"+row.phone}>{row.phone}</a>
            <footer>
              {row.nightlyRate && <strong>From ₹{row.nightlyRate.toLocaleString("en-IN")} / night</strong>}
              <a href={stayDirectory+"/"+id}>Details ↗</a>
            </footer>
          </article>;
        })}
      </div>
      <nav className={s.pages} aria-label="Accommodation pages">
        {page>1 && <a href={href(page-1)}>← Previous</a>}
        {data && data.count>page*12 && <a href={href(page+1)}>Next →</a>}
      </nav>
    </div>}
    {!q && !category && page===1 && <div className={s.picks} id={showPicksOnly?"results":undefined}>
      <h2>Vascco’s picks</h2>
      <div className={s.cards}>{picks.map(([name,image])=>
        <a key={name} href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(name+" Pondicherry")} target="_blank" rel="noopener noreferrer">
          <img src={image} alt=""/><h3>{name}</h3><span>View on Google Maps ↗</span>
        </a>
      )}</div>
    </div>}
  </>;
}
