import React,{createContext,useContext,useState,useEffect,useCallback} from "react";
import {api} from "./api";
const AuthContext=createContext(null);
const key="fitgym_assignment6_token";
export function AuthProvider({children}){
  const [token,setToken]=useState(()=>sessionStorage.getItem(key));
  const [user,setUser]=useState(null);
  const [checking,setChecking]=useState(!!token);
  const logout=useCallback(()=>{sessionStorage.removeItem(key);setToken(null);setUser(null);setChecking(false);},[]);
  useEffect(()=>{
    let active=true;
    if(!token){setChecking(false);return;}
    setChecking(true);
    api("/api/auth/me",{token}).then(({user})=>{if(active)setUser(user);}).catch(()=>{if(active)logout();}).finally(()=>{if(active)setChecking(false);});
    return ()=>{active=false;};
  },[token,logout]);
  const login=async(email,password)=>{
    const result=await api("/api/auth/login",{method:"POST",body:{email,password}});
    sessionStorage.setItem(key,result.token);setToken(result.token);setUser(result.user);setChecking(true);
  };
  const request=useCallback(async(path,options={})=>{
    try{return await api(path,{...options,token});}
    catch(err){if(err.status===401&&token)logout();throw err;}
  },[token,logout]);
  return <AuthContext.Provider value={{user,checking,login,logout,request}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
