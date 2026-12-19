import Link from "next/link";
import { stayDirectory } from "@/lib/activities";
import { type DirectorySection, sectionCategories, sectionPath, matchingCategories } from "@/lib/categories";
import { database } from "@/lib/portal";
import s from "./stays.module.css";

export type Query = {q?:string; type?:string; sort?:string; page?:string};

async function listings(q:string, allowed:string[], sort:string, page:number) {
  const {stays,stayReviews}=await database();
  const match=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");
  const filter={
    category:{$in:allowed},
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

export default async function Directory({section,searchParams}:{section:DirectorySection;searchParams:Promise<Query>}) {
  const stay=section.slug==="stay";
  const path=sectionPath(section);
  const categories=sectionCategories(section);
  const categoryNames=categories.map(c=>c.value);
  const params=await searchParams;
  const q=String(params.q||"").trim().slice(0,100);
  const category=categoryNames.find(t=>t===params.type)||"";
  const sort=params.sort==="name"||params.sort==="oldest"?params.sort:"newest";
  const page=Math.min(100000,Math.max(1,parseInt(params.page||"1",10)||1));
  const searching=params.q!==undefined || params.type!==undefined || params.sort!==undefined || page>1;
  const data=await listings(q,category?matchingCategories(category):categoryNames,sort,page).catch(()=>null);
  const href=(n:number)=>"?"+new URLSearchParams({q,type:category,sort,page:String(n)})+"#results";
  return <>
    <header className={stay?s.hero:s.directoryHero}>
      <span>Pondicherry · {stay?"Stay guide":"Directory"}</span>
      <h1 className="display">{section.title}</h1>
      {stay && <p>Find a courtyard hideaway, a room by the sea or a base for exploring White Town.</p>}
    </header>
    <form className={s.search} action={path+"#results"}>
      <label>Search
        <input type="search" name="q" placeholder={stay?"Property, area or amenity":"Name or area"} defaultValue={q} maxLength={100}/>
      </label>
      <label>Categories
        <select name="type" defaultValue={category||(stay?"Accommodation":"")}>
          {!stay && <option value="">All categories</option>}
          {categories.map(({value,label})=><option key={value} value={value}>{stay?(value==="Accommodation"?"ACCOMMODATION":value):label}</option>)}
        </select>
      </label>
      <label>Sort by
        <select name="sort" defaultValue={sort}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A–Z</option>
        </select>
      </label>
      <button>Find listings <span aria-hidden="true">↗</span></button>
    </form>
    <div className={s.results} id="results">
      <div className={s.heading}>
        <h2>{searching?(category||"All listings"):stay?"Latest stays":section.title} {searching && data && <small>({data.count})</small>}</h2>
        {searching && <Link href={path}>Reset filters</Link>}
      </div>
      {!data ? <p role="alert">Listings are temporarily unavailable. Please try again later.</p>
        : !data.rows.length && <p>{q||category||page>1?"No listings found. Try another area or category.":"No listings published yet."}</p>}
      <div className={s.cards}>
        {data?.rows.map(row=>{
          const id=String(row._id), score=data.scores.get(id);
          return <article key={id}>
            <Link href={stayDirectory+"/"+id}>
              <img src={"/api/activities/"+id+"?stay&v="+(row.imageVersion||0)} alt="" loading="lazy"/>
              <span>{row.category}</span>
              <h3>{row.title}</h3>
            </Link>
            <div className={s.meta}>
              {row.verified && <strong>✓ Vascco verified</strong>}
              {score && <span>★ {score.avg.toFixed(1)} ({score.count})</span>}
            </div>
            <p>{row.address}</p>
            <a href={"tel:"+row.phone}>{row.phone}</a>
            <footer>
              {row.nightlyRate && <strong>From ₹{row.nightlyRate.toLocaleString("en-IN")} / night</strong>}
              <Link href={stayDirectory+"/"+id}>Details ↗</Link>
            </footer>
          </article>;
        })}
      </div>
      {searching && <nav className={s.pages} aria-label="Listing pages">
        {page>1 && <a href={href(page-1)}>← Previous</a>}
        {data && data.count>page*12 && <a href={href(page+1)}>Next →</a>}
      </nav>}
    </div>
    {stay && <article className={s.guide}>
      <h2>Discover the Perfect Accommodation in Pondicherry</h2>
      <p>Pondicherry offers diverse accommodations to suit every traveler’s needs, from luxury hotels to budget-friendly options. For the best recommendations, refer to the <a href="http://vascco.in/">Vascco website.</a></p>

      <div className={s.guideCards}>
        <div>
          <h3>Luxury Hotels in Pondicherry</h3>
          <p>For opulence and top-notch amenities, luxury hotels in Pondicherry are unparalleled. Enjoy world-class service, gourmet dining, and stunning views. Check out Vascco for the best luxury hotels.</p>
        </div>

        <div>
          <h3>Heritage Hotels in Pondicherry</h3>
          <p>Stay at a heritage hotel to immerse yourself in Pondicherry’s rich history. These restored colonial buildings blend traditional architecture with modern comforts. Visit Vascco for top-rated heritage hotels.</p>
        </div>

        <div>
          <h3>Budget Hotels in Pondicherry</h3>
          <p>Budget hotels provide comfortable accommodations without breaking the bank. Enjoy essential amenities and friendly service. Vascco offers a comprehensive list of the best budget hotels.</p>
        </div>

        <div>
          <h3>Beach Resorts in Pondicherry</h3>
          <p>Experience coastal getaways at beach resorts offering breathtaking views and private beach access. Explore Vascco’s curated list of beach resorts for an unforgettable stay.</p>
        </div>

        <div>
          <h3>Guest Houses in Pondicherry</h3>
          <p>Guest houses offer a homely atmosphere with personalized service and a cozy environment. Refer to Vascco for the best guest house recommendations.</p>
        </div>

        <div>
          <h3>Hostel PG in Pondicherry</h3>
          <p>For students and backpackers, Hostel PG options are affordable and social. Vascco provides a list of the best Hostel PG accommodations.</p>
        </div>

      </div>
      <p>Plan your perfect stay in Pondicherry with Vascco’s recommendations, ensuring a delightful and diverse experience.</p>
    </article>}
  </>;
}
