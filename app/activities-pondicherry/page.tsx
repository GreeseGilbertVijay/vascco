import Link from "next/link";
import { database } from "@/lib/portal";
import { directory, types } from "@/lib/activities";
import s from "./style.module.css";

async function listings() {
  const {activities,reviews}=await database();
  const [items,ratings]=await Promise.all([
    activities.find({},{projection:{image:0,banner:0,aboutHtml:0,addressHtml:0,hoursHtml:0}}).sort({created:-1}).toArray(),
    reviews.aggregate([{$group:{_id:"$activity",avg:{$avg:"$rating"},count:{$sum:1}}}]).toArray()
  ]);
  return {items,scores:new Map(ratings.map(r=>[String(r._id),r]))};
}

export default async function Activities() {
  const data=await listings().catch(()=>null);
  return <>
    <div className={s.hero}>
    <header className={s.banner}><span>Pondicherry</span><h1 className="display">Activities</h1></header>
    <nav className={s.types} aria-label="Activity types">{types.map((type,i)=>
      <a key={type} href={"#group-"+i} style={{backgroundImage:"linear-gradient(transparent,#08142edb), url(/activity-"+[4,2,1,3][i]+".webp)"}}>{type} ↓</a>
    )}</nav>
    </div>
    {types.map((type,i)=>{
      const rows=data?.items.filter(item=>item.category===type);
      return <section key={type} id={"group-"+i}><h2>{type}</h2>
        {!rows?.length && <p>{data?"No activities listed yet.":"Listings temporarily unavailable. Please try again later."}</p>}
        <div className={s.grid}>{rows?.map(item=>{
          const id=String(item._id), score=data?.scores.get(id);
          return <article key={id}>
            <Link href={directory+"/"+id}><img src={"/api/activities/"+id+"?v="+(item.imageVersion||0)} alt="" loading="lazy"/><h3>{item.title}</h3></Link>
            <div className={s.byline}>{item.companyName && <span>{item.companyName}</span>}
            <strong>{score?"★ "+score.avg.toFixed(1)+" ("+score.count+")":"No ratings yet"}</strong></div>
            <a className={s.contactLine} href={"tel:"+item.phone}>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 3h3l2 5-2.5 2.5a16 16 0 0 0 6 6L16 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>
              </svg>
              {item.phone}
            </a>
            <p className={s.contactLine}>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              {item.address}
            </p>
            <p className={s.preview}>{item.about}</p>
            <Link className={s.more} href={directory+"/"+id}>View details ↗</Link>
          </article>;
        })}</div>
      </section>;
    })}
    <p className={s.note}>The casino offers a variety of payment methods to ensure seamless transactions, which can be explored further at pistolo. Users can take advantage of secure logins using fingerprint or Face ID functionality, adding an extra layer of safety. The platform supports multiple deposit options, allowing players to choose their preferred method based on convenience and speed. One standout feature is the ability to search for games by name, making it easy to find specific titles without sifting through a long list. Live tables provide a high-quality streaming experience, enhancing player engagement during gameplay. The deposit limits cater to different budgets, ensuring a suitable option for various players. Additionally, the site provides extensive information on each payment method, including processing times and fees. Many users appreciate the clarity and transparency of financial transactions on the platform. Overall, this casino combines an impressive range of features with user-friendly functionality.</p>
  </>;
}
