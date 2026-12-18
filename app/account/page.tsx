import { cookies } from "next/headers";
import { current } from "@/lib/portal";
import PortalForm from "@/components/PortalForm";
import Header from "@/components/Header";

export default async function Account({searchParams}:{searchParams:Promise<{mode?:string;updated?:string}>}) {
  const query = await searchParams;
  const mode = query.mode==="signup" || query.mode==="forgot" || query.mode==="reset" ? query.mode : "signin";
  const user = await current((await cookies()).get("vascco")?.value);
  const profile = user && mode==="signin";
  return <>
    <Header home={false} />
    <main className="portal">
      <section>
        <p className="eyebrow">Vascco / Account</p>
        <h1 className="display">{profile?user.name:{signin:"Sign in",signup:"Sign up",forgot:"Forgot password?",reset:"Reset password"}[mode]}</h1>
        {query.updated && <p>Password updated. Sign in again.</p>}
        {mode==="reset" && <p>If your email is registered, enter the code sent to you within 15 minutes.</p>}
        {profile && <p>{user.email}</p>}
        {profile && user.role!=="user" && <a href="/dashboard">Open dashboard</a>}
        <PortalForm mode={profile?"logout":mode} />
        <nav>
          {mode!=="signin" && <a href="/account">Sign in</a>}
          {!user && mode!=="signup" && <a href="/account?mode=signup">Sign up</a>}
          {mode!=="forgot" && <a href="/account?mode=forgot">{user?"Reset password":"Forgot password?"}</a>}
          {mode==="forgot" && <a href="/account?mode=reset">Enter code</a>}
        </nav>
      </section>
    </main>
  </>;
}
