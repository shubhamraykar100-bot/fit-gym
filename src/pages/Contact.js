import React, { useState } from "react";
import { validateForm } from "../validation";

const emptyForm = { name: "", email: "", message: "" };

function Contact() {
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSuccess("");
  }
  function submitForm(e) {
    e.preventDefault();
    const nextErrors = validateForm(formData, { contact: true });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSuccess("Thank you, " + formData.name.trim() + "! Your message passed validation. No message was sent in this frontend demo.");
    setFormData(emptyForm);
  }

  return (
    <section className="page">
      <h1>Contact Us</h1>
      <p>Have a question about training or membership?</p>
      <form onSubmit={submitForm} className="contact-form" noValidate>
        {["name", "email", "message"].map(field => (
          <div className="form-field" key={field}>
            <label htmlFor={"contact-" + field}>{field[0].toUpperCase() + field.slice(1)}</label>
            {field === "message" ?
              <textarea id={"contact-" + field} name={field} required rows={5} value={formData[field]} onChange={handleChange} aria-invalid={!!errors[field]} aria-describedby={errors[field] ? "error-" + field : undefined} /> :
              <input id={"contact-" + field} name={field} type={field === "email" ? "email" : "text"} required value={formData[field]} onChange={handleChange} aria-invalid={!!errors[field]} aria-describedby={errors[field] ? "error-" + field : undefined} />
            }
            {errors[field] && <small className="field-error" id={"error-" + field}>{errors[field]}</small>}
          </div>
        ))}
        <button className="primary-button" type="submit">Submit</button>
        <p className="form-note">Frontend demo: this form checks your details but does not send them to a server.</p>
        {success && <p role="status" className="success-message">{success}</p>}
      </form>
    </section>
  );
}

export default Contact;
