import React,{useState,useEffect,useCallback} from "react";
import {Link,Navigate} from "react-router-dom";
import {useAuth} from "../Auth";

function Records({records,kind,admin,onEdit,onDelete}){
 const member=kind==="members";
 if(!records.length)return <p className="muted">No {member?"membership requests":"enquiries"} yet.</p>;
 return <div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th>{member?<><th>Phone</th><th>Plan</th></>:<th>Message</th>}<th>Created</th>{admin&&<th>Actions</th>}</tr></thead><tbody>{records.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.email}</td>{member?<><td>{r.phone||"—"}</td><td><span className="plan-label">{r.plan}</span></td></>:<td>{r.message}</td>}<td>{new Date(r.createdAt).toLocaleDateString()}</td>{admin&&<td><div className="actions"><button className="small-button" onClick={()=>onEdit(kind,r)}>Edit</button><button className="danger-button" onClick={()=>onDelete(kind,r)}>Delete</button></div></td>}</tr>)}</tbody></table></div>;
}
function EditForm({editing,setEditing,onSave,busy}){
 const member=editing.kind==="members",record=editing.record;
 function update(e){setEditing({...editing,record:{...record,[e.target.name]:e.target.value}});}
 return <form className="edit-form" onSubmit={onSave}><h2>Edit {member?"membership":"enquiry"}</h2>
 <div className="edit-grid"><div className="form-field"><label htmlFor="edit-name">Name</label><input id="edit-name" name="name" required maxLength={100} value={record.name} onChange={update}/></div><div className="form-field"><label htmlFor="edit-email">Email</label><input id="edit-email" name="email" required type="email" value={record.email} onChange={update}/></div>
 {member?<><div className="form-field"><label htmlFor="edit-phone">Phone</label><input id="edit-phone" name="phone" maxLength={15} value={record.phone||""} onChange={update}/></div><div className="form-field"><label htmlFor="edit-plan">Plan</label><select id="edit-plan" name="plan" value={record.plan} onChange={update}><option value="basic">Basic</option><option value="standard">Standard</option><option value="premium">Premium</option></select></div></>:<div className="form-field"><label htmlFor="edit-message">Message</label><textarea id="edit-message" name="message" value={record.message} rows={4} maxLength={1000} required onChange={update}/></div>}</div>
 <div className="actions"><button className="primary-button" disabled={busy}>{busy?"Saving…":"Save changes"}</button><button type="button" className="small-button" onClick={()=>setEditing(null)}>Cancel</button></div></form>;
}
export default function Dashboard(){
 const {user,checking,request}=useAuth();const admin=user?.role==="admin";
 const [records,setRecords]=useState({members:[],enquiries:[]}),[counts,setCounts]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[status,setStatus]=useState(""),[editing,setEditing]=useState(null),[deleting,setDeleting]=useState(null),[busy,setBusy]=useState(false),[plan,setPlan]=useState(""),[tab,setTab]=useState("members");
 const load=useCallback(async()=>{
  if(!user)return;
  setLoading(true);setError("");
  try{
    const [members,enquiries,dashboard]=await Promise.all([
      request(admin?"/api/members"+(plan?"?plan="+encodeURIComponent(plan):""):"/api/my/memberships"),
      request(admin?"/api/enquiries":"/api/my/enquiries"),
      request(admin?"/api/admin/dashboard":"/api/user/dashboard")
    ]);
    setRecords({members,enquiries});setCounts(admin?dashboard.counts:null);
  }catch(err){setError(err.message);}finally{setLoading(false);}
 },[user,admin,plan,request]);
 useEffect(()=>{load();},[load]);
 function startEdit(kind,r){setDeleting(null);setEditing({kind,record:{...r}});setStatus("");setError("");}
 function startDelete(kind,r){setEditing(null);setDeleting({kind,record:r});setError("");setStatus("");}
 async function save(e){e.preventDefault();setBusy(true);setError("");setStatus("");try{
  await request("/api/"+editing.kind+"/"+editing.record.id,{method:"PUT",body:editing.record});
  setEditing(null);setStatus("Record updated successfully.");await load();
 }catch(err){setError(Object.values(err.details||{}).join(" ")||err.message);}finally{setBusy(false);}}
 async function remove(){setBusy(true);setError("");setStatus("");try{
  await request("/api/"+deleting.kind+"/"+deleting.record.id,{method:"DELETE"});setDeleting(null);setStatus("Record deleted successfully.");await load();
 }catch(err){setError(err.message);}finally{setBusy(false);}}
 if(checking)return <section className="page"><p>Verifying session…</p></section>;
 if(!user)return <Navigate to="/login" replace/>;
 return <section className="page dashboard-page"><div className="dashboard-heading"><div><p className="role-label">{admin?"Admin":"User"} dashboard</p><h1>Welcome, {user.name}</h1><p>{user.email}</p></div><button className="small-button" onClick={load} disabled={loading}>Refresh data</button></div>
 <div className="stats-grid">{admin&&<article className="stat"><span>Accounts</span><strong>{counts?.users??"—"}</strong></article>}<article className="stat"><span>{admin?"All memberships":"My memberships"}</span><strong>{admin?(counts?.members??"—"):records.members.length}</strong></article><article className="stat"><span>{admin?"All enquiries":"My enquiries"}</span><strong>{admin?(counts?.enquiries??"—"):records.enquiries.length}</strong></article></div>
 {!admin&&<div className="actions"><Link to="/" className="primary-button">Join Fit Gym</Link><Link to="/contact" className="small-button">Send enquiry</Link></div>}
 <div className="dashboard-controls"><div className="filter-row"><button className={tab==="members"?"filter active":"filter"} onClick={()=>{setTab("members");setEditing(null);setDeleting(null);}}>Memberships</button><button className={tab==="enquiries"?"filter active":"filter"} onClick={()=>{setTab("enquiries");setEditing(null);setDeleting(null);}}>Enquiries</button></div>
 {admin&&tab==="members"&&<div><label htmlFor="plan-filter">Filter plan</label><select id="plan-filter" value={plan} onChange={e=>setPlan(e.target.value)}><option value="">All plans</option><option value="basic">Basic</option><option value="standard">Standard</option><option value="premium">Premium</option></select></div>}</div>
 {status&&<p className="success-message" role="status">{status}</p>}{error&&<p className="error-message" role="alert">{error}</p>}
 {editing&&admin&&<EditForm editing={editing} setEditing={setEditing} onSave={save} busy={busy}/>}
 {deleting&&admin&&<div className="edit-form"><h2>Delete record?</h2><p>Delete the {deleting.kind==="members"?"membership":"enquiry"} for {deleting.record.name}? This removes it from MongoDB.</p><div className="actions"><button className="danger-button" disabled={busy} onClick={remove}>{busy?"Deleting…":"Confirm delete"}</button><button className="small-button" onClick={()=>setDeleting(null)}>Cancel</button></div></div>}
 {loading?<p role="status">Loading data…</p>:<Records records={records[tab]} kind={tab} admin={admin} onEdit={startEdit} onDelete={startDelete}/>}
 </section>;
}
