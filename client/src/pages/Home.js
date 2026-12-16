import React,{useState} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../Auth";
export default function Home(){
 const {user,checking,request}=useAuth();
 const [showForm,setShowForm]=useState(false),[phone,setPhone]=useState(""),[plan,setPlan]=useState("basic"),[status,setStatus]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function join(e){
   e.preventDefault();setBusy(true);setError("");setStatus("");
   try{await request("/api/my/memberships",{method:"POST",body:{phone,plan}});setStatus("Membership request submitted. Check its approval status in your dashboard.");setPhone("");setShowForm(false);}
   catch(err){setError(Object.values(err.details||{}).join(" ")||err.message);}
   finally{setBusy(false);}
 }
 return <>
 <section className="home">
 <div className="hero-content"><h1>Welcome to Fit Gym</h1><p>Your fitness journey starts here. Stay strong, healthy, and active!</p>
 <div className="hero-actions">{user?<button type="button" className="primary-button" onClick={()=>{setShowForm(!showForm);setStatus("");}} aria-expanded={showForm}>{showForm?"Close form":"Join Now"}</button>:<Link className="primary-button" to="/login">{checking?"Checking session…":"Sign in to join"}</Link>}<Link className="outline-button" to="/services">Explore services</Link></div>
 {status&&<p role="status" className="hero-status">{status} <Link to="/dashboard">View dashboard</Link></p>}
 </div>
 {user&&showForm&&<form className="form-panel" onSubmit={join}><h2>Join Fit Gym</h2>
 <div className="form-field"><label htmlFor="join-name">Name</label><input id="join-name" value={user.name} readOnly/></div>
 <div className="form-field"><label htmlFor="join-email">Email</label><input id="join-email" value={user.email} readOnly/></div>
 <div className="form-field"><label htmlFor="join-phone">Phone (optional)</label><input id="join-phone" type="tel" value={phone} onChange={e=>setPhone(e.target.value)} maxLength={15}/></div>
 <div className="form-field"><label htmlFor="join-plan">Membership plan</label><select id="join-plan" value={plan} onChange={e=>setPlan(e.target.value)}><option value="basic">Basic</option><option value="standard">Standard</option><option value="premium">Premium</option></select></div>
 {error&&<p className="error-message" role="alert">{error}</p>}<button className="primary-button" disabled={busy}>{busy?"Submitting…":"Submit membership"}</button>
 </form>}
 </section>
 <section className="page home-summary"><h2>Find your fitness routine</h2><div className="service-grid"><article className="box"><h3>Strength</h3><p>Build strength with weight training.</p></article><article className="box"><h3>Cardio</h3><p>Work on stamina and endurance.</p></article><article className="box"><h3>Guidance</h3><p>Explore training and yoga services.</p></article></div></section>
 </>;
}
