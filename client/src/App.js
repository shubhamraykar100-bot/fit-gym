import React from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { AuthProvider } from "./Auth";
import { Routes, Route, Navigate } from "react-router-dom";

export default function App(){
  return <AuthProvider><Header/><main id="main-content"><Routes>
    <Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/>
    <Route path="/services" element={<Services/>}/><Route path="/contact" element={<Contact/>}/>
    <Route path="/login" element={<Login/>}/><Route path="/dashboard" element={<Dashboard/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></main><Footer/></AuthProvider>;
}
