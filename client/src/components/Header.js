import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {useAuth} from "../Auth";

function Header() {
  const {user,logout,checking}=useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <NavLink to="/" className="brand" onClick={closeMenu}>Fit Gym</NavLink>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
        <nav id="main-nav" className={menuOpen ? "nav-links open" : "nav-links"} aria-label="Main navigation">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/services" onClick={closeMenu}>Services</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
          {!checking && (user ? <><NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink><button className="nav-logout" onClick={()=>{logout();closeMenu();}}>Logout</button></> : <NavLink to="/login" onClick={closeMenu}>Login</NavLink>)}
        </nav>
      </div>
    </header>
  );
}

export default Header;
