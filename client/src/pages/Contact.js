import React,{useState} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../Auth";
export default function Contact(){
 const {user,request,checking}=useAuth();
 const [message,setMessage]=useState(""),[status,setStatus]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);setStatus("");setError("");try{await request("/api/my/enquiries",{method:"POST",body:{message}});setMessage("");setStatus("Your enquiry is saved. Check the admin reply in your dashboard.");}catch(err){setError(Object.values(err.details||{}).join(" ")||err.message);}finally{setBusy(false);}}
 return <section className="page"><h1>Contact Us</h1><p>Have a question about training or membership?</p>
 {checking?<p>Checking session…</p>:!user?<><p>Sign in to submit an enquiry and track it in your dashboard.</p><Link className="primary-button" to="/login">Sign in</Link></>:<form className="contact-form" onSubmit={submit}>
 <div className="form-field"><label htmlFor="contact-name">Name</label><input id="contact-name" value={user.name} readOnly/></div>
 <div className="form-field"><label htmlFor="contact-email">Email</label><input id="contact-email" value={user.email} readOnly/></div>
 <div className="form-field"><label htmlFor="contact-message">Message</label><textarea id="contact-message" value={message} onChange={e=>setMessage(e.target.value)} rows={5} required maxLength={1000}/></div>
 <button className="primary-button" disabled={busy}>{busy?"Submitting…":"Send enquiry"}</button>
 {status&&<p className="success-message" role="status">{status} <Link to="/dashboard">View dashboard</Link></p>}
 {error&&<p className="error-message" role="alert">{error}</p>}
 </form>}
 </section>;
}
