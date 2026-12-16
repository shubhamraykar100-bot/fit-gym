"use strict";
const $ = id => document.getElementById(id);
let mode = "login";
let token = sessionStorage.getItem("fitgym_assignment4_token");
function setMode(value) {
  mode=value; const registering=mode==="register";
  $("name-group").hidden=!registering;
  $("name").required=registering;
  $("password").autocomplete=registering?"new-password":"current-password";
  $("password").minLength=registering?8:0;
  $("password-hint").hidden=!registering;
  $("form-title").textContent=registering?"Create your account":"Welcome back";
  $("submit").textContent=registering?"Register":"Sign in";
  for(const key of ["login","register"]){const tab=$(key+"-tab");tab.classList.toggle("active",key===mode);tab.setAttribute("aria-pressed",String(key===mode));}
  $("message").textContent="";
}
async function api(path, options={}) {
  const headers={...options.headers};
  if(options.body) headers["Content-Type"]="application/json";
  if(token) headers.Authorization="Bearer "+token;
  const res=await fetch(path,{...options,headers});
  const body=await res.json().catch(()=>({error:"Unexpected server response"}));
  if(!res.ok){const err=new Error(body.error||"Request failed");err.status=res.status;throw err;}
  return body;
}
function showLogin(message="") {
  token=null;sessionStorage.removeItem("fitgym_assignment4_token");
  $("auth").hidden=false;$("dashboard").hidden=true;$("logout").hidden=true;$("admin").hidden=true;
  setMode("login");$("password").value="";$("message").textContent=message;
}
async function loadDashboard() {
  try{
    const {user}=await api("/api/auth/me");
    const {message}=await api("/api/user/dashboard");
    $("welcome").textContent=message+", "+user.name;
    $("role").textContent=user.role==="admin"?"Admin account":"User account";
    $("profile-name").textContent=user.name;$("profile-email").textContent=user.email;$("profile-role").textContent=user.role;
    $("access-info").textContent=user.role==="admin"?"You may access admin-only resources.":"Admin-only resources are restricted.";
    $("auth").hidden=true;$("dashboard").hidden=false;$("logout").hidden=false;
    $("admin").hidden=true;$("dashboard-status").textContent="";
    if(user.role==="admin"){
      const {counts}=await api("/api/admin/dashboard");
      $("user-count").textContent=counts.users;$("member-count").textContent=counts.members;$("enquiry-count").textContent=counts.enquiries;$("admin").hidden=false;
    }
  }catch(err){if(err.status===401)showLogin("Session expired. Sign in again.");else if(!$("dashboard").hidden)$("dashboard-status").textContent=err.message;else showLogin(err.message);}
}
$("login-tab").addEventListener("click",()=>setMode("login"));
$("register-tab").addEventListener("click",()=>setMode("register"));
$("logout").addEventListener("click",()=>showLogin("You have signed out."));
$("auth-form").addEventListener("submit",async e=>{
  e.preventDefault();$("submit").disabled=true;$("message").textContent="";
  try{
    const data={email:$("email").value,password:$("password").value};
    if(mode==="register"){data.name=$("name").value;await api("/api/auth/register",{method:"POST",body:JSON.stringify(data)});setMode("login");$("password").value="";$("message").textContent="Registration successful. Please sign in.";}
    else{const result=await api("/api/auth/login",{method:"POST",body:JSON.stringify(data)});token=result.token;sessionStorage.setItem("fitgym_assignment4_token",token);$("password").value="";await loadDashboard();}
  }catch(err){$("message").textContent=err.message;}
  finally{$("submit").disabled=false;}
});
if(token)loadDashboard();
