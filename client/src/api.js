export async function api(path, {token,body,method="GET"}={}) {
  const headers={};
  if(token)headers.Authorization="Bearer "+token;
  if(body!==undefined)headers["Content-Type"]="application/json";
  const response=await fetch(path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  const data=await response.json().catch(()=>({error:"Unexpected server response"}));
  if(!response.ok){const error=new Error(data.error||"Request failed");error.status=response.status;error.details=data.details||{};throw error;}
  return data;
}
