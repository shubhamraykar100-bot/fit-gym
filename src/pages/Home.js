import React, { useState } from "react";
import { postJSON } from "../api";

function Home() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const joinGym = async (e) => {
    e.preventDefault();
    const { name, email } = formData;

    if (!name || !email) {
      alert("Please enter your name and email.");
      return;
    }

    try {
      setLoading(true);
      await postJSON("/api/members", formData);
      alert(`Welcome to Fit Gym, ${name}!`);
      setFormData({ name: "", email: "", phone: "" });
      setShowForm(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <h2>Welcome to Fit Gym</h2>
      <p>Your fitness journey starts here. Stay strong, healthy, and active!</p>

      {!showForm ? (
        <button onClick={() => setShowForm(true)}>Join Now</button>
      ) : (
        <form onSubmit={joinGym}>
          <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} />
          <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} />
          <input type="tel" name="phone" placeholder="Phone (optional)" value={formData.phone} onChange={handleChange} />
          <button type="submit" disabled={loading}>
            {loading ? "Joining..." : "Join"}
          </button>
        </form>
      )}
    </div>
  );
}

export default Home;