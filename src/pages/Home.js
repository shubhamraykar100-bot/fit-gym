import React, { useState } from "react";
import { Link } from "react-router-dom";
import { validateForm } from "../validation";

const emptyForm = { name: "", email: "", phone: "" };

function Home() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSuccess("");
  }
  function joinGym(e) {
    e.preventDefault();
    const nextErrors = validateForm(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSuccess("Your form is valid, " + formData.name.trim() + "! This frontend demo does not send or store details.");
    setFormData(emptyForm);
    setShowForm(false);
  }

  return (
    <>
      <section className="home">
        <div className="hero-content">
          <h1>Welcome to Fit Gym</h1>
          <p>Your fitness journey starts here. Stay strong, healthy, and active!</p>
          <div className="hero-actions">
            <button type="button" className="primary-button" onClick={() => { setShowForm(!showForm); setSuccess(""); }} aria-expanded={showForm} aria-controls="join-form">
              {showForm ? "Close form" : "Join Now"}
            </button>
            <Link className="outline-button" to="/services">Explore services</Link>
          </div>
          <p role="status" className="hero-status">{success}</p>
        </div>
        {showForm && (
          <form className="form-panel" id="join-form" onSubmit={joinGym} noValidate>
            <h2>Join Fit Gym</h2>
            {["name", "email", "phone"].map((field) => (
              <div className="form-field" key={field}>
                <label htmlFor={"join-" + field}>{field === "phone" ? "Phone (optional)" : field === "email" ? "Email" : "Name"}</label>
                <input id={"join-" + field} name={field} type={field === "email" ? "email" : field === "phone" ? "tel" : "text"} value={formData[field]} onChange={handleChange} aria-invalid={!!errors[field]} aria-describedby={errors[field] ? "join-error-" + field : undefined} required={field !== "phone"} />
                {errors[field] && <small className="field-error" id={"join-error-" + field}>{errors[field]}</small>}
              </div>
            ))}
            <button className="primary-button" type="submit">Check details</button>
            <p className="form-note">Demo only — your information is not submitted.</p>
          </form>
        )}
      </section>
      <section className="page home-summary">
        <h2>Find your fitness routine</h2>
        <div className="service-grid">
          <article className="box"><h3>Strength</h3><p>Build strength with weight training.</p></article>
          <article className="box"><h3>Cardio</h3><p>Work on stamina and endurance.</p></article>
          <article className="box"><h3>Guidance</h3><p>Explore training and yoga services.</p></article>
        </div>
      </section>
    </>
  );
}
export default Home;
