import React, { useState } from "react";

const services = [
  { name: "Weight Training", category: "Strength", detail: "Exercise with weights to build strength and muscles." },
  { name: "Cardio", category: "Cardio", detail: "Cardio exercises help improve stamina and fitness." },
  { name: "Personal Training", category: "Strength", detail: "Our trainers can guide you during your workout." },
  { name: "Yoga", category: "Flexibility", detail: "Yoga helps improve flexibility and relaxation." }
];

function Services() {
  const [category, setCategory] = useState("All");
  const visible = category === "All" ? services : services.filter(service => service.category === category);
  return (
    <section className="page">
      <h1>Our Services</h1>
      <div className="filter-row" aria-label="Filter services">
        {["All", "Strength", "Cardio", "Flexibility"].map(item => (
          <button type="button" key={item} className={category === item ? "filter active" : "filter"} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>
        ))}
      </div>
      <p className="results" aria-live="polite">{visible.length} {visible.length === 1 ? "service" : "services"}</p>
      <div className="service-grid">
        {visible.map(service => (
          <article className="box" key={service.name}>
            <h2>{service.name}</h2>
            <p>{service.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
export default Services;
