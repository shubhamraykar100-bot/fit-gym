// Allow only explicitly configured HTTPS origins (or localhost for development).
function configuredOrigins(value="") {
  return new Set(value.split(",").map(v=>v.trim()).filter(Boolean).map(v=>{
    const url=new URL(v);
    if(url.origin!==v.replace(/\/$/,"") || !["https:","http:"].includes(url.protocol) ||
       (url.protocol==="http:"&&!["localhost","127.0.0.1"].includes(url.hostname)))
      throw Error("FRONTEND_URL must contain exact HTTPS origins, or localhost HTTP for development.");
    return url.origin;
  }));
}
function corsFor(origins) {
  return (req,res,next)=>{
    const origin=req.get("Origin");
    if(!origin)return next();
    // Native same-origin browser requests also send an Origin for POST.
    // req.protocol is HTTPS behind Render's trusted first proxy.
    const sameOrigin=origin===req.protocol+"://"+req.get("host");
    if(!origins.has(origin)&&!sameOrigin)return res.status(403).json({error:"Origin is not allowed"});
    res.vary("Origin");
    res.set("Access-Control-Allow-Origin",origin);
    res.set("Access-Control-Allow-Methods","GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.set("Access-Control-Allow-Headers","Content-Type, Authorization");
    res.set("Access-Control-Max-Age","600");
    if(req.method==="OPTIONS")return res.sendStatus(204);
    next();
  };
}
module.exports={configuredOrigins,corsFor};
