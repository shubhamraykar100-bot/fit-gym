// Client-side validation used by the static frontend.
export function validateForm(values, { contact = false } = {}) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (values.phone && !/^\+?[0-9\s-]{7,15}$/.test(values.phone.trim())) {
    errors.phone = "Please enter a valid phone number.";
  }
  if (contact && !values.message.trim()) {
    errors.message = "Please enter your message.";
  }
  return errors;
}
