import { useState, type FormEvent, type ReactNode } from "react";

const DEMO_ADMIN_EMAIL="demo.admin@happyholidays.asia";
const DEMO_ADMIN_PASSWORD="HappyDemo@2027";
const DEMO_ADMIN_SESSION_KEY="happy-holidays-asia:admin-demo-session:v1";

export default function AdminLogin({onExit,renderWorkspace}:{onExit:()=>void;renderWorkspace:(onLogout:()=>void)=>ReactNode}){
 const [authenticated,setAuthenticated]=useState(()=>{try{return window.sessionStorage.getItem(DEMO_ADMIN_SESSION_KEY)==="active"}catch{return false}});
 const [email,setEmail]=useState(DEMO_ADMIN_EMAIL);const [password,setPassword]=useState("");const [error,setError]=useState("");
 const login=(event:FormEvent)=>{event.preventDefault();if(email.trim().toLowerCase()!==DEMO_ADMIN_EMAIL||password!==DEMO_ADMIN_PASSWORD){setError("Those demo credentials do not match. Please use the demo account shown below.");return;}try{window.sessionStorage.setItem(DEMO_ADMIN_SESSION_KEY,"active")}catch{}setError("");setAuthenticated(true)};
 const logout=()=>{try{window.sessionStorage.removeItem(DEMO_ADMIN_SESSION_KEY)}catch{}setPassword("");setAuthenticated(false)};
 if(!authenticated)return <main className="admin-login-screen"><section className="admin-login-card"><div className="admin-login-brand"><span>H</span><div><b>Happy Holidays Asia</b><small>OPERATIONS STUDIO</small></div></div><span className="admin-login-eyebrow">TEAM ACCESS · DEMO ENVIRONMENT</span><h1>Welcome back.</h1><p>Sign in to explore the admin workspace and its sample travel operations.</p><form onSubmit={login}><label>Email address<input type="email" autoComplete="username" required value={email} onChange={event=>setEmail(event.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={event=>setPassword(event.target.value)}/></label>{error&&<p className="admin-login-error" role="alert">{error}</p>}<button className="admin-primary" type="submit">Enter admin workspace ↗</button></form><div className="admin-login-demo"><b>Demo account credentials</b><span>Email <strong>{DEMO_ADMIN_EMAIL}</strong></span><span>Password <strong>{DEMO_ADMIN_PASSWORD}</strong></span><small>Demo-only access gate. It is not production authentication and does not protect API or database operations.</small></div><button className="admin-login-back" onClick={onExit}>← Back to website</button></section></main>;
 return <>{renderWorkspace(logout)}</>;
}
