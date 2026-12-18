import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { current, database } from "@/lib/portal";
import PortalForm from "@/components/PortalForm";
import Header from "@/components/Header";

export default async function Dashboard({searchParams}:{searchParams:Promise<{tab?:string;page?:string}>}) {
  const user = await current((await cookies()).get("vascco")?.value);
  if (!user || !["admin","superadmin"].includes(user.role)) redirect("/account");
  const root = user.role==="superadmin";
  const query = await searchParams;
  const tab = root && query.tab==="users" ? "users" : query.tab==="contact" ? "contact" : "download";
  const page = Math.min(100000,Math.max(1,parseInt(query.page || "1",10)||1));
  const {users,records} = await database();
  const list = tab==="users" ? users.find({},{projection:{name:1,email:1,role:1,created:1}}) : records.find({action:tab});
  const rows = await list.sort({created:-1}).skip((page-1)*25).limit(26).toArray();
  return <>
    <Header home={false} />
    <main className="portal">
      <section className="dashboard">
        <p className="eyebrow">Vascco / {root?"SuperAdmin":"Admin"}</p>
        <h1 className="display">Dashboard</h1>
        <nav>
          <a aria-current={tab==="download"} href="?tab=download">Magazine requests</a>
          <a aria-current={tab==="contact"} href="?tab=contact">Contact enquiries</a>
          {root && <a aria-current={tab==="users"} href="?tab=users">Users</a>}
        </nav>
        {!rows.length && <p>No entries yet.</p>}
        {rows.slice(0,25).map(row=><article key={String(row._id)}>
          <div><strong>{row.name}</strong><p>{row.email}</p><p>{row.phone}</p></div>
          <div>{row.details || row.role}</div>
          <div><small>{row.created.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST</small>
            {row.status && <p>Support email · {row.status}</p>}
            {tab==="users" && row.role!=="superadmin" && <PortalForm mode="role" email={row.email} role={row.role==="admin"?"user":"admin"} />}
          </div>
        </article>)}
        <nav>
          {page>1 && <a href={`?tab=${tab}&page=${page-1}`}>Previous</a>}
          {rows.length>25 && <a href={`?tab=${tab}&page=${page+1}`}>Next</a>}
        </nav>
        <PortalForm mode="logout" />
      </section>
    </main>
  </>;
}
