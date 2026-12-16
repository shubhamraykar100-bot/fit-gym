// Validate input before saving it. Never trust the request body.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const plans = ["basic", "standard", "premium"];

function validate(resource, body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Send a JSON object." } };
  }
  const data = {};
  const errors = {};
  const text = (field, max, required = true) => {
    if (!required && body[field] === undefined) return;
    if (typeof body[field] !== "string" || (required && !body[field].trim())) {
      errors[field] = field + " must be a non-empty string.";
      return;
    }
    const value = body[field].trim();
    if (value.length > max) {
      errors[field] = field + " must be at most " + max + " characters.";
      return;
    }
    data[field] = value;
  };
  text("name", 100);
  text("email", 254);
  if (data.email !== undefined) {
    data.email = data.email.toLowerCase();
    if (!emailPattern.test(data.email)) errors.email = "Enter a valid email address.";
  }
  if (resource === "members") {
    text("phone", 15, false);
    if (data.phone && !/^\+?[0-9\s-]{7,15}$/.test(data.phone)) errors.phone = "Enter a valid phone number.";
    if (body.plan !== undefined && (typeof body.plan !== "string" || !plans.includes(body.plan.trim().toLowerCase()))) {
      errors.plan = "Choose basic, standard, or premium.";
    } else {
      data.plan = body.plan === undefined ? "basic" : body.plan.trim().toLowerCase();
    }
    if (data.phone === undefined) data.phone = "";
  } else {
    text("message", 1000);
  }
  return { data, errors };
}

module.exports = { validate };
