// Only accept scalar, whitelisted filter and sorting parameters.
function parseQuery(resource, query, stats = false) {
  const filter = {};
  const errors = {};
  const allowed = ["email", ...(resource === "members" ? ["plan"] : []),
    ...(stats ? [] : ["sort", "order"])];
  for (const [key, value] of Object.entries(query)) {
    if (!allowed.includes(key)) {
      errors[key] = "Unsupported query parameter.";
    } else if (typeof value !== "string" || !value.trim()) {
      errors[key] = "Provide one non-empty value.";
    }
  }
  if (typeof query.email === "string" && query.email.length <= 254) {
    const email = query.email.trim().toLowerCase();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) filter.email = email;
    else errors.email = "Enter a valid email address.";
  } else if (query.email !== undefined) errors.email = "Enter one valid email address.";
  if (query.plan !== undefined && resource === "members") {
    if (typeof query.plan === "string" && ["basic", "standard", "premium"].includes(query.plan.toLowerCase())) {
      filter.plan = query.plan.toLowerCase();
    } else errors.plan = "Choose basic, standard, or premium.";
  }
  const field = query.sort === undefined ? "createdAt" : query.sort;
  const order = query.order === undefined ? "desc" : query.order;
  if (!["name", "createdAt", "email"].includes(field)) errors.sort = "Choose name, createdAt, or email.";
  if (!["asc", "desc"].includes(order)) errors.order = "Choose asc or desc.";
  const sort = Object.keys(errors).length ? {} : { [field]: order === "asc" ? 1 : -1, _id: 1 };
  return { filter, sort, errors };
}
module.exports = { parseQuery };
