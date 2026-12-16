const {test}=require("node:test");
const assert=require("node:assert/strict");
const mongoose=require("mongoose");
const {createApp}=require("./server");
const {tokenFor}=require("./auth");

// Real HTTP requests against Express, with Mongoose model methods stubbed.
// Live MongoDB integration is tested by the independent Postman collection in CI.
test("Admin-only lifecycle routes, persisted fields and CORS preflight",async()=>{
  const secret="route-tests-only-secret-0123456789012345";
  const conn=mongoose.createConnection();
  const previousOrigin=process.env.FRONTEND_URL;
  process.env.FRONTEND_URL="https://fitgym.test";
  let server;
  try{
    const app=createApp(conn,secret);
    const admin={_id:new mongoose.Types.ObjectId(),role:"admin"};
    const user={_id:new mongoose.Types.ObjectId(),role:"user"};
    const member={_id:new mongoose.Types.ObjectId(),status:"pending"};
    const enquiry={_id:new mongoose.Types.ObjectId(),status:"open",reply:""};
    conn.models.User.findById=async id=>String(id)===String(admin._id)?admin:user;
    for(const [model,record] of [[conn.models.Member,member],[conn.models.Enquiry,enquiry]]){
      model.findById=async id=>String(id)===String(record._id)?record:null;
      model.findOneAndUpdate=async (filter,update)=>{
        if(String(filter._id)!==String(record._id)||filter.status!==record.status)return null;
        Object.assign(record,update.$set);
        return record;
      };
    }
    server=await new Promise(resolve=>{const s=app.listen(0,"127.0.0.1",()=>resolve(s));});
    const base="http://127.0.0.1:"+server.address().port;
    const send=(path,body,account,method="PATCH")=>fetch(base+path,{method,headers:{"Authorization":"Bearer "+tokenFor(account,secret),"Content-Type":"application/json","Origin":"https://fitgym.test"},body:JSON.stringify(body)});
    const m="/api/members/"+member._id+"/status",e="/api/enquiries/"+enquiry._id+"/status";
    const pre=await fetch(base+m,{method:"OPTIONS",headers:{"Origin":"https://fitgym.test","Access-Control-Request-Method":"PATCH"}});
    assert.equal(pre.status,204);assert.match(pre.headers.get("access-control-allow-methods"),/PATCH/);
    let r=await send(m,{status:"active"},user);assert.equal(r.status,403);assert.equal(member.status,"pending");
    r=await send("/api/my/memberships",{status:"active",plan:"basic"},user,"POST");assert.equal(r.status,400);
    r=await send(m,{status:"paused"},admin);assert.equal(r.status,409);
    r=await send(m,{status:"active"},admin);assert.equal(r.status,200);assert.equal((await r.json()).status,"active");assert.ok(member.statusChangedAt instanceof Date);
    r=await send(e,{status:"resolved",reply:""},admin);assert.equal(r.status,400);
    r=await send(e,{status:"resolved",reply:"Please visit the gym."},admin);assert.equal(r.status,200);assert.equal((await r.json()).reply,"Please visit the gym.");
    r=await send(m,{status:"cancelled"},admin);assert.equal(r.status,200);
    r=await send(m,{status:"active"},admin);assert.equal(r.status,409);
  } finally {
    if(server)await new Promise(resolve=>server.close(resolve));
    if(previousOrigin===undefined)delete process.env.FRONTEND_URL;else process.env.FRONTEND_URL=previousOrigin;
    await conn.close();
  }
});
