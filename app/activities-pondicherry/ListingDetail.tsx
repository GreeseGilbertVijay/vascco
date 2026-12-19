import Link from "next/link";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { current, database } from "@/lib/portal";
import { directory } from "@/lib/activities";
import { directorySections, sectionCategories, sectionPath } from "@/lib/categories";
import ActivityForm, { PublishNotice } from "./ActivityForm";
import s from "./style.module.css";

export default async function ListingDetail({params,stay=false}:{params:Promise<{id:string}>;stay?:boolean}) {
  const {id}=await params;
  if (!ObjectId.isValid(id)) notFound();
  const activity=new ObjectId(id);
  const db=await database();
  const activities=stay?db.stays:db.activities;
  const reviews=stay?db.stayReviews:db.reviews;
  const item=await activities.findOne({_id:activity},{projection:{image:0,banner:0}});
  if (!item) notFound();
  const section=stay?directorySections.find(group=>sectionCategories(group).some(c=>c.value===item.category)):undefined;
  const user=await current((await cookies()).get("vascco")?.value);
  const list=await reviews.find({activity}).sort({created:-1}).toArray();
  const mine=list.find(r=>user && r.author.equals(user._id));
  const photo="/api/activities/"+id+"?v="+(item.imageVersion||0)+(stay?"&stay":"");
  const location=encodeURIComponent(item.mapLocation||item.address);
  return <>
    <PublishNotice stay={stay} id={id}/>
    <Link href={section?sectionPath(section):directory}>← All {section?.slug==="stay"?"stays":section?.title||"activities"}</Link>
    {item.hasBanner && <img className={s.cover} src={photo+"&banner"} alt=""/>}
    <div className={s.detail}>
      <img src={photo} alt={item.title}/>
      <div><strong>{item.category}</strong><h1 className="display">{item.title}</h1>
        {item.companyName && item.companyName!==item.title && <p>{item.companyName}</p>}
        {stay && item.verified && <strong>Vascco verified</strong>}
        {stay && item.nightlyRate && <p>From &#8377;{item.nightlyRate.toLocaleString("en-IN")} per night</p>}
        <a href="#reviews">{list.length?"★ "+(list.reduce((sum,r)=>sum+r.rating,0)/list.length).toFixed(1)+" · Reviews ("+list.length+")":"No ratings yet"}</a>
        <div className={s.detailsContact}>
        {item.links.length>0 && <div>
          <h3>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>
            </svg>
            Website
          </h3>
          {item.links.map((link,i)=><a key={i} href={link} target="_blank" rel="noopener noreferrer">{link} ↗</a>)}
        </div>}
        <div>
          <h3>Phone</h3>
          <a href={"tel:"+item.phone}>{item.phone}</a>
        </div>
        <div>
          <h3>Address</h3>
          {item.addressHtml?<div className={s.rich} dangerouslySetInnerHTML={{__html:item.addressHtml}}/>:<p>{item.address}</p>}
        </div>
        </div>
      </div>
    </div>
    <section className={s.information}>
      <div>
        {stay && item.amenities && <ul className={s.amenities}>
          {item.amenities.split(",").map(a=>a.trim()).filter(Boolean).map((a,i)=><li key={i}>{a}</li>)}
        </ul>}
        <h2>Detailed information</h2>
        {item.aboutHtml
          ? <div className={s.rich} dangerouslySetInnerHTML={{__html:item.aboutHtml}}/>
          : <p>{item.about}</p>}
      </div>
      <aside className={s.contact} aria-label="Times and location">
        <div>
          <h3>{section?.slug==="stay"?"Check-in and check-out":"Opening hours"}</h3>
          {item.hoursHtml?<div className={s.rich} dangerouslySetInnerHTML={{__html:item.hoursHtml}}/>:<p>{item.hours}</p>}
        </div>
        <div>
          <iframe className={s.map} title={"Map for "+item.title} loading="lazy" src={"https://www.google.com/maps?q="+location+"&output=embed"}/>
          <a href={"https://www.google.com/maps/search/?api=1&query="+location} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
        </div>
      </aside>
    </section>
    <section id="reviews"><h2>Reviews ({list.length})</h2>
      {user?<ActivityForm stay={stay} id={id} rating={mine?.rating} comment={mine?.comment}/>:<Link className="btn" href="/account">Sign in to write a review</Link>}
      {list.map(r=><article className={s.review} key={String(r._id)}>
        <strong>{r.name} · ★ {r.rating}/5</strong><p>{r.comment}</p>
      </article>)}
    </section>
  </>;
}
