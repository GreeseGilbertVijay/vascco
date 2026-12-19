import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { current, database } from "@/lib/portal";
import PortalForm from "@/components/PortalForm";
import Header from "@/components/Header";
import PublicationForm from "./PublicationForm";
import { ObjectId } from "mongodb";
import { directory } from "@/lib/activities";
import ActivityForm, { DeleteActivity } from "../activities-pondicherry/ActivityForm";
import EventForm from "./EventForm";
import { eventsPath, eventDate, eventWindow } from "@/lib/events";

export default async function Dashboard({searchParams}:{searchParams:Promise<{tab?:string;page?:string;edit?:string;updated?:string;deleted?:string}>}) {
  const user = await current((await cookies()).get("vascco")?.value);
  if (!user || !["admin","superadmin"].includes(user.role)) redirect("/account");
  const root = user.role==="superadmin";
  const query = await searchParams;
  const tab = query.tab==="activities" || query.tab==="publications" || query.tab==="events" || query.tab==="drafts" ? query.tab : root && query.tab==="users" ? "users" : query.tab==="contact" ? "contact" : "download";
  const eventTab = tab==="events" || tab==="drafts";
  const {today,oldestPublic} = eventWindow();
  const page = Math.min(100000,Math.max(1,parseInt(query.page || "1",10)||1));
  const {users,records,events,activities} = await database();
  const list = tab==="users" ? users.find({},{projection:{name:1,email:1,role:1,created:1}}) : records.find({action:tab});
  const rows = tab==="activities" || eventTab || tab==="publications" ? [] : await list.sort({created:-1}).skip((page-1)*25).limit(26).toArray();
  const eventRows = eventTab ? await events.find({date:tab==="drafts"?{$lt:oldestPublic}:{$gte:oldestPublic}})
    .sort({date:-1,time:-1,_id:-1}).skip((page-1)*25).limit(26).toArray() : [];
  const activityRows=tab==="activities" ? await activities.find({},{projection:{title:1,category:1,companyName:1}})
    .sort({created:-1,_id:-1}).skip((page-1)*25).limit(26).toArray() : [];
  const selected=tab==="activities" && query.edit && ObjectId.isValid(query.edit)
    ? await activities.findOne({_id:new ObjectId(query.edit)},{projection:{image:0,banner:0,created:0}}) : null;
  const initial=selected ? {
    activityId:String(selected._id), title:selected.title, category:selected.category, companyName:selected.companyName,
    phone:selected.phone, links:selected.links, mapLocation:selected.mapLocation, hasBanner:selected.hasBanner,
    address:selected.address, addressHtml:selected.addressHtml, hours:selected.hours, hoursHtml:selected.hoursHtml,
    about:selected.about, aboutHtml:selected.aboutHtml
  } : undefined;
  const count = rows.length + eventRows.length + activityRows.length;
  return <>
    <Header home={false} />
    <main className="portal">
      <section className="dashboard">
        <p className="eyebrow">Vascco / {root?"SuperAdmin":"Admin"}</p>
        <h1 className="display">Dashboard</h1>
        <nav>
          <a aria-current={tab==="publications"} href="?tab=publications">Publications &amp; Media</a>
          <a aria-current={tab==="activities"} href="?tab=activities">Activities</a>
          <a aria-current={tab==="events"} href="?tab=events">Events</a>
          <a aria-current={tab==="drafts"} href="?tab=drafts">Event drafts</a>
          <a aria-current={tab==="download"} href="?tab=download">Magazine requests</a>
          <a aria-current={tab==="contact"} href="?tab=contact">Contact enquiries</a>
          {root && <a aria-current={tab==="users"} href="?tab=users">Users</a>}
        </nav>
        {tab==="events" && <><EventForm /><h2>Published events</h2></>}
        {tab==="drafts" && <><h2>Event drafts</h2><p>Events move here after seven days marked as expired. Only admins can see them.</p></>}
        {tab==="publications" && <PublicationForm />}
        {tab==="activities" && <>
          {query.edit && !initial && <p role="alert">Activity unavailable.</p>}
          {(query.updated || query.deleted) && <p role="status">Activity {query.updated?"updated":"deleted"} successfully!</p>}
          <ActivityForm key={initial?.activityId||"create"} initial={initial}/>
          <h2>Published activities</h2>
          {!activityRows.length && <p>No activities yet.</p>}
          {activityRows.slice(0,25).map(row=>{
            const id=String(row._id);
            return <article key={id}>
              <div><strong>{row.title}</strong><p>{row.companyName}</p></div>
              <span>{row.category}</span>
              <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                <a href={directory+"/"+id}>View</a>
                <a href={"?tab=activities&page="+page+"&edit="+id}>Edit</a>
                <DeleteActivity activityId={id} title={row.title}/>
              </div>
            </article>;
          })}
        </>}
        {!count && tab!=="activities" && tab!=="publications" && <p>No entries yet.</p>}
        {eventRows.slice(0,25).map(row=><article key={String(row._id)}>
          {tab==="drafts" ? <details>
            <summary>{row.title}</summary>
            <p>{row.about}</p><p>{row.address}</p><p>{row.phone}</p><p>{row.platforms}</p>
          </details> : <a href={eventsPath+"/"+row._id}>{row.title}</a>}
          <span>{eventDate(row.date,row.time)}</span>
          <span>{row.location} · <strong>{tab==="drafts"?"Draft":row.date<today?"Expired":"Upcoming"}</strong></span>
        </article>)}
        {rows.slice(0,25).map(row=><article key={String(row._id)}>
          <div><strong>{row.name}</strong><p>{row.email}</p><p>{row.phone}</p></div>
          <div>{row.details || row.role}</div>
          <div><small>{row.created.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST</small>
            {row.status && <p>Support email · {row.status}</p>}
            {tab==="users" && row.role!=="superadmin" && <PortalForm mode="role" email={row.email} role={row.role==="admin"?"customer":"admin"} />}
          </div>
        </article>)}
        <nav>
          {page>1 && <a href={`?tab=${tab}&page=${page-1}`}>Previous</a>}
          {count>25 && <a href={`?tab=${tab}&page=${page+1}`}>Next</a>}
        </nav>
        <PortalForm mode="logout" />
      </section>
    </main>
  </>;
}
