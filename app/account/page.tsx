import { cookies } from "next/headers";
import { current } from "@/lib/portal";
import PortalForm from "@/components/PortalForm";
import Header from "@/components/Header";
import Destination from "./Destination";
import styles from "./account.module.css";

export default async function Account({searchParams}:{searchParams:Promise<{mode?:string;updated?:string}>}) {
  const query = await searchParams;
  const mode = query.mode==="signup" || query.mode==="forgot" || query.mode==="reset" ? query.mode : "signin";
  const user = await current((await cookies()).get("vascco")?.value);
  const profile = user && mode==="signin";
  const auth = !user && (mode==="signin" || mode==="signup");
  return <>
    <Header home={false} />
    <main className={`portal ${styles.account}`}>
      <div className={styles.panel}>
        <Destination />
        <section>
          {auth && <nav aria-label="Account access">
            <a href="/account" aria-current={mode==="signin"?"page":undefined}>Sign in</a>
            <a href="/account?mode=signup" aria-current={mode==="signup"?"page":undefined}>Sign up</a>
          </nav>}
          <h1 className="display">{profile?user.name:{signin:"Welcome back",signup:"Create an account",forgot:"Forgot password?",reset:"Reset password"}[mode]}</h1>
          {auth && <p>{mode==="signin"?"Sign in to your Vascco account.":"Use your email and a password of at least 8 characters."}</p>}
          {query.updated && <p role="status">Password updated. Sign in again.</p>}
          {mode==="forgot" && <p>Enter your account email to receive a reset code.</p>}
          {mode==="reset" && <p>If your email is registered, enter the code sent to you within 15 minutes.</p>}
          {profile && <p>{user.email}</p>}
          {profile && ["admin","superadmin"].includes(user.role) && <a href="/dashboard">Open dashboard</a>}
          <PortalForm mode={profile?"logout":mode} />
          <div className={styles.links}>
            {mode==="signin" && <a href="/account?mode=forgot">{user?"Reset password":"Forgot password?"}</a>}
            {mode==="forgot" && <a href="/account?mode=reset">Enter code</a>}
            {mode==="reset" && <a href="/account?mode=forgot">Request another code</a>}
            {mode!=="signin" && !auth && <a href="/account">Back to account</a>}
          </div>
        </section>
      </div>
    </main>
  </>;
}
