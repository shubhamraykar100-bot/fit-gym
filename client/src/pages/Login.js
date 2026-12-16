import React,{useState} from "react";
import {Navigate} from "react-router-dom";
import {api} from "../api";
import {useAuth} from "../Auth";
export default function Login(){
 const {user,login,checking}=useAuth();const [register,setRegister]=useState(false),[name,setName]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[error,setError]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 if(user&&!checking)return <Navigate to="/dashboard" replace/>;
 async function submit(e){e.preventDefault();setError("");setStatus("");setBusy(true);
 try{if(register){await api("/api/auth/register",{method:"POST",body:{name,email,password}});setRegister(false);setPassword("");setStatus("Registration successful. Sign in with your new account.");}else{await login(email,password);}}
 catch(err){setError(Object.values(err.details||{}).join(" ")||err.message);}finally{setBusy(false);}}
 return <section className="page login-page"><h1>{register?"Create your Fit Gym account":"Welcome back"}</h1><form onSubmit={submit}>
 <div className="filter-row auth-tabs"><button type="button" className={!register?"filter active":"filter"} onClick={()=>{setRegister(false);setError("");setStatus("");}}>Sign in</button><button type="button" className={register?"filter active":"filter"} onClick={()=>{setRegister(true);setError("");setStatus("");}}>Register</button></div>
 {register&&<div className="form-field"><label htmlFor="auth-name">Name</label><input id="auth-name" value={name} onChange={e=>setName(e.target.value)} required maxLength={100} autoComplete="name"/></div>}
 <div className="form-field"><label htmlFor="auth-email">Email</label><input id="auth-email" value={email} onChange={e=>setEmail(e.target.value)} required type="email" autoComplete="email"/></div>
 <div className="form-field"><label htmlFor="auth-password">Password</label><input id="auth-password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={register?8:undefined} type="password" autoComplete={register?"new-password":"current-password"}/></div>
 <button type="submit" className="primary-button" disabled={busy}>{busy?"Please wait…":register?"Create account":"Sign in"}</button>{status&&<p role="status" className="success-message">{status}</p>}{error&&<p role="alert" className="error-message">{error}</p>}
 </form></section>;
}
