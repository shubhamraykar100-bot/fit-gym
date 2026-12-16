import React,{useState,useEffect,useCallback} from "react";
import {Link,Navigate} from "react-router-dom";
import {useAuth} from "../Auth";

const memberStatuses=["pending","active","paused","cancelled"];
const enquiryStatuses=["open","in-progress","resolved"];
const labels={pending:"Pending",active:"Active",paused:"Paused",cancelled:"Cancelled",open:"Open","in-progress":"In progress",resolved:"Resolved",basic:"Basic",standard:"Standard",premium:"Premium"};
const transitions={pending:["pending","active","cancelled"],active:["active","paused","cancelled"],paused:["paused","active","cancelled"],cancelled:["cancelled"]};
const Status=({value})=><span className={"status-chip status-"+value}>{labels[value]||value}</span>;
const Stat=({label,value})=><article className="stat"><span>{label}</span><strong>{value??"—"}</strong></article>;

function Records({records,kind,admin,onEdit,onDelete,onManage}){
 const member=kind==="members";
 if(!records.length)return <p className="muted">No matching {member?"membership requests":"enquiries"}.</p>;
 return <div className="table-scroll"><table><thead><tr><th>Name / email</th>{member?<><th>Phone</th><th>Plan</th></>:<><th>Message</th><th>Admin reply</th></>}<th>Status</th><th>Created</th>{admin&&<th>Actions</th>}</tr></thead><tbody>{records.map(r=><tr key={r.id}>
 <td><strong>{r.name}</strong><span className="record-email">{r.email}</span></td>
 {member?<><td>{r.phone||"—"}</td><td><span className="plan-label">{r.plan}</span></td></>:<><td>{r.message}</td><td>{r.reply||"Awaiting reply"}</td></>}
 <td><Status value={r.status}/></td><td>{new Date(r.createdAt).toLocaleDateString()}</td>
 {admin&&<td><div className="actions"><button className="primary-button compact-button" onClick={()=>onManage(kind,r)}>{member?"Manage":"Reply"}</button><button className="small-button" onClick={()=>onEdit(kind,r)}>Edit</button><button className="danger-button" onClick={()=>onDelete(kind,r)}>Delete</button></div></td>}</tr>)}</tbody></table></div>;
}
function EditForm({editing,setEditing,onSave,busy}){
 const member=editing.kind==="members",record=editing.record;
 function update(e){setEditing({...editing,record:{...record,[e.target.name]:e.target.value}});}
 return <form className="edit-form" onSubmit={onSave}><h2>Edit {member?"membership":"enquiry"}</h2>
 <div className="edit-grid"><div className="form-field"><label htmlFor="edit-name">Name</label><input id="edit-name" name="name" required maxLength={100} value={record.name} onChange={update}/></div><div className="form-field"><label htmlFor="edit-email">Email</label><input id="edit-email" name="email" required type="email" value={record.email} onChange={update}/></div>
 {member?<><div className="form-field"><label htmlFor="edit-phone">Phone</label><input id="edit-phone" name="phone" maxLength={15} value={record.phone||""} onChange={update}/></div><div className="form-field"><label htmlFor="edit-plan">Plan</label><select id="edit-plan" name="plan" value={record.plan} onChange={update}>{["basic","standard","premium"].map(p=><option key={p} value={p}>{labels[p]}</option>)}</select></div></>:<div className="form-field"><label htmlFor="edit-message">Message</label><textarea id="edit-message" name="message" value={record.message} rows={4} maxLength={1000} required onChange={update}/></div>}</div>
 <div className="actions"><button className="primary-button" disabled={busy}>{busy?"Saving…":"Save changes"}</button><button type="button" className="small-button" onClick={()=>setEditing(null)}>Cancel</button></div></form>;
}
function ManageForm({managing,setManaging,onSave,busy}){
 const member=managing.kind==="members",record=managing.record;
 const options=member?(transitions[record.status]||memberStatuses):enquiryStatuses;
 return <form className="edit-form" onSubmit={onSave}>
 <h2>{member?"Manage membership":"Reply to enquiry"} — {record.name}</h2>
 <p>Current status: <Status value={record.status}/></p>
 <div className="form-field"><label htmlFor="next-status">New status</label><select id="next-status" value={managing.status} onChange={e=>setManaging({...managing,status:e.target.value})}>{options.map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></div>
 {member?<p className="form-note">Cancelled memberships cannot be reactivated. Ask the member to submit a new request.</p>:<div className="form-field"><label htmlFor="admin-reply">Reply visible to the user</label><textarea id="admin-reply" rows={4} maxLength={1000} required={managing.status==="resolved"} value={managing.reply} onChange={e=>setManaging({...managing,reply:e.target.value})}/></div>}
 <div className="actions"><button className="primary-button" disabled={busy}>{busy?"Saving…":"Save status"}</button><button type="button" className="small-button" onClick={()=>setManaging(null)}>Cancel</button></div></form>;
}
function Breakdown({title,values}){
 const total=Object.values(values).reduce((a,b)=>a+b,0);
 return <section className="analytics-box"><h2>{title}</h2>
 {Object.entries(values).map(([key,value])=><div key={key} className="metric-row"><span>{labels[key]||key}</span><progress max={total||1} value={value} aria-label={labels[key]||key}/><strong>{value}</strong></div>)}
 </section>;
}
export default function Dashboard(){
 const {user,checking,request}=useAuth();const admin=user?.role==="admin";
 const [records,setRecords]=useState({members:[],enquiries:[]}),[counts,setCounts]=useState(null),[analytics,setAnalytics]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[editing,setEditing]=useState(null),[managing,setManaging]=useState(null),[deleting,setDeleting]=useState(null),[busy,setBusy]=useState(false),[plan,setPlan]=useState(""),[filters,setFilters]=useState({members:"",enquiries:""}),[tab,setTab]=useState("members");
 const load=useCallback(async()=>{
  if(!user)return;
  setLoading(true);setError("");
  try{
    const memberQuery=new URLSearchParams();if(plan)memberQuery.set("plan",plan);if(filters.members)memberQuery.set("status",filters.members);
    const enquiryQuery=new URLSearchParams();if(filters.enquiries)enquiryQuery.set("status",filters.enquiries);
    const [members,enquiries,dashboard]=await Promise.all([
      request(admin?"/api/members?"+memberQuery.toString():"/api/my/memberships"),
      request(admin?"/api/enquiries?"+enquiryQuery.toString():"/api/my/enquiries"),
      request(admin?"/api/admin/dashboard":"/api/user/dashboard")
    ]);
    setRecords({members,enquiries});setCounts(admin?dashboard.counts:null);setAnalytics(admin?dashboard.analytics:null);
  }catch(err){setError(err.message);}finally{setLoading(false);}
 },[user,admin,plan,filters,request]);
 useEffect(()=>{load();},[load]);
 function clearActions(){setEditing(null);setManaging(null);setDeleting(null);setNotice("");setError("");}
 function startEdit(kind,r){clearActions();setEditing({kind,record:{...r}});}
 function startManage(kind,r){clearActions();setManaging({kind,record:r,status:r.status,reply:r.reply||""});}
 function startDelete(kind,r){clearActions();setDeleting({kind,record:r});}
 async function save(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{
  await request("/api/"+editing.kind+"/"+editing.record.id,{method:"PUT",body:editing.record});
  setEditing(null);setNotice("Record updated successfully.");await load();
 }catch(err){setError(Object.values(err.details||{}).join(" ")||err.message);}finally{setBusy(false);}}
 async function saveStatus(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{
  const body={status:managing.status};
  if(managing.kind==="enquiries")body.reply=managing.reply;
  await request("/api/"+managing.kind+"/"+managing.record.id+"/status",{method:"PATCH",body});
  setManaging(null);setNotice("Status saved. The member can see the update in their dashboard.");await load();
 }catch(err){setError(Object.values(err.details||{}).join(" ")||err.message);}finally{setBusy(false);}}
 async function remove(){setBusy(true);setError("");setNotice("");try{
  await request("/api/"+deleting.kind+"/"+deleting.record.id,{method:"DELETE"});setDeleting(null);setNotice("Record deleted successfully.");await load();
 }catch(err){setError(err.message);}finally{setBusy(false);}}
 if(checking)return <section className="page"><p>Verifying session…</p></section>;
 if(!user)return <Navigate to="/login" replace/>;
 return <section className="page dashboard-page"><div className="dashboard-heading"><div><p className="role-label">{admin?"Admin":"Member"} dashboard</p><h1>Welcome, {user.name}</h1><p>{user.email}</p></div><button className="small-button" onClick={load} disabled={loading}>Refresh data</button></div>
 <div className="stats-grid">
 {admin?<><Stat label="Accounts" value={counts?.users}/><Stat label="All memberships" value={counts?.members}/><Stat label="Active memberships" value={analytics?.membersByStatus.active}/><Stat label="Pending requests" value={analytics?.membersByStatus.pending}/><Stat label="Unresolved enquiries" value={analytics?analytics.enquiriesByStatus.open+analytics.enquiriesByStatus["in-progress"]:null}/></>:<>
 <Stat label="Membership requests" value={records.members.length}/><Stat label="Active memberships" value={records.members.filter(r=>r.status==="active").length}/><Stat label="Pending requests" value={records.members.filter(r=>r.status==="pending").length}/><Stat label="Resolved enquiries" value={records.enquiries.filter(r=>r.status==="resolved").length}/></>}
 </div>
 {admin&&analytics&&<div className="analytics-grid"><Breakdown title="Membership status" values={analytics.membersByStatus}/><Breakdown title="Membership plans" values={analytics.membersByPlan}/><Breakdown title="Enquiry status" values={analytics.enquiriesByStatus}/></div>}
 {!admin&&<div className="actions"><Link to="/" className="primary-button">Join Fit Gym</Link><Link to="/contact" className="small-button">Send enquiry</Link></div>}
 <div className="dashboard-controls"><div className="filter-row">{["members","enquiries"].map(t=><button key={t} className={tab===t?"filter active":"filter"} aria-pressed={tab===t} onClick={()=>{setTab(t);clearActions();}}>{t==="members"?"Memberships":"Enquiries"}</button>)}</div>
 {admin&&<div className="dashboard-filters">{tab==="members"&&<div><label htmlFor="plan-filter">Plan</label><select id="plan-filter" value={plan} onChange={e=>setPlan(e.target.value)}><option value="">All plans</option>{["basic","standard","premium"].map(p=><option key={p} value={p}>{labels[p]}</option>)}</select></div>}
 <div><label htmlFor="status-filter">Status</label><select id="status-filter" value={filters[tab]} onChange={e=>setFilters({...filters,[tab]:e.target.value})}><option value="">All statuses</option>{(tab==="members"?memberStatuses:enquiryStatuses).map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></div></div>}</div>
 {notice&&<p className="success-message" role="status">{notice}</p>}{error&&<p className="error-message" role="alert">{error}</p>}
 {editing&&admin&&<EditForm editing={editing} setEditing={setEditing} onSave={save} busy={busy}/>}
 {managing&&admin&&<ManageForm managing={managing} setManaging={setManaging} onSave={saveStatus} busy={busy}/>}
 {deleting&&admin&&<div className="edit-form"><h2>Delete record?</h2><p>Delete the {deleting.kind==="members"?"membership":"enquiry"} for {deleting.record.name}? This removes it from MongoDB.</p><div className="actions"><button className="danger-button" disabled={busy} onClick={remove}>{busy?"Deleting…":"Confirm delete"}</button><button className="small-button" onClick={()=>setDeleting(null)}>Cancel</button></div></div>}
 {loading?<p role="status">Loading data…</p>:<Records records={records[tab]} kind={tab} admin={admin} onEdit={startEdit} onDelete={startDelete} onManage={startManage}/>}
 </section>;
}
