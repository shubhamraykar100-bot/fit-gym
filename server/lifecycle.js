const memberStatuses = ["pending", "active", "paused", "cancelled"];
const enquiryStatuses = ["open", "in-progress", "resolved"];
const transitions = {
  pending: ["active", "cancelled"], active: ["paused", "cancelled"],
  paused: ["active", "cancelled"], cancelled: []
};
function canTransition(resource, from, to) {
  const list = resource === "members" ? memberStatuses : enquiryStatuses;
  if(!list.includes(from) || !list.includes(to)) return false;
  return from === to || resource === "enquiries" || transitions[from].includes(to);
}
function validateLifecycle(resource, body) {
  const statuses = resource === "members" ? memberStatuses : enquiryStatuses;
  const errors = {}, data = {};
  if (!body || typeof body !== "object" || Array.isArray(body)) return {errors:{body:"Send a JSON object."}};
  const allowed = resource === "members" ? ["status"] : ["status","reply"];
  for(const key of Object.keys(body)) if(!allowed.includes(key)) errors.body="Only status and supported reply fields are allowed.";
  if(!statuses.includes(body.status)) errors.status="Choose a valid status.";
  else data.status=body.status;
  if(resource === "enquiries"){
    if(typeof body.reply !== "string" || body.reply.trim().length > 1000) errors.reply="Reply must be text of at most 1000 characters.";
    else if(body.status==="resolved" && !body.reply.trim()) errors.reply="Write a reply before resolving an enquiry.";
    else data.reply=body.reply.trim();
  }
  return {data,errors};
}
module.exports={memberStatuses,enquiryStatuses,canTransition,validateLifecycle};
