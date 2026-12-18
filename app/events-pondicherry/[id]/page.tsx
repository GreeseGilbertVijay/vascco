import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import { database } from "@/lib/portal";
import { eventDate, eventsPath, imagePath, eventWindow } from "@/lib/events";
import s from "../events.module.css";

export const dynamic="force-dynamic";

export default async function EventPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if (!ObjectId.isValid(id)) notFound();
  const {events}=await database();
  const {today,oldestPublic}=eventWindow();
  const event=await events.findOne({_id:new ObjectId(id),date:{$gte:oldestPublic}});
  if (!event) notFound();
  return <>
    <a href={eventsPath}>← All events</a>
    <article className={s.detail}>
      <div>
        {event.images.map((file,i)=><a href={imagePath(file)} key={file} target="_blank" rel="noopener">
          <img src={imagePath(file)} alt={event.title+" — image "+(i+1)} />
        </a>)}
      </div>
      <div>
        {event.date<today && <strong className={s.expired}>Expired</strong>}
        <small>{event.category}</small>
        <h1>{event.title}</h1>
        <time>{eventDate(event.date,event.time)} IST</time>
        <h2>{event.location}</h2>
        <p>{event.address}</p>
        <h2>About the event</h2>
        <p>{event.about}</p>
        <h2>Tickets</h2>
        {event.date<today?<p>This event has ended.</p>:<>
          <p>{event.platforms || (!event.bookmyshow&&!event.insider?"Contact the organiser for ticket information.":"")}</p>
          {event.bookmyshow && <a className={s.button} href={event.bookmyshow} target="_blank" rel="noopener noreferrer">BookMyShow ↗</a>}
          {event.insider && <a className={s.button} href={event.insider} target="_blank" rel="noopener noreferrer">Insider ↗</a>}
        </>}
        <h2>Contact number</h2>
        <a href={"tel:"+event.phone.replace(/[^+\d]/g,"")}>{event.phone}</a>
      </div>
    </article>
  </>;
}
