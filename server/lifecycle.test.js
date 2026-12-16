const {test}=require("node:test");
const assert=require("node:assert/strict");
const mongoose=require("mongoose");
const {validateLifecycle,canTransition}=require("./lifecycle");
const {parseQuery}=require("./query");
const {createModels}=require("./models");
test("Membership transition allows approval, pause and resumption",()=>{
  for(const [a,b] of [["pending","active"],["active","paused"],["paused","active"],["active","cancelled"]]) assert.ok(canTransition("members",a,b));
});
test("Cancelled membership is terminal and pending cannot be paused",()=>{
  assert.equal(canTransition("members","cancelled","active"),false);
  assert.equal(canTransition("members","pending","paused"),false);
});
test("Lifecycle rejects unknown status and protects other fields",()=>{
  assert.ok(validateLifecycle("members",{status:"paid"}).errors.status);
  assert.ok(validateLifecycle("members",{status:"active",ownerId:"wrong"}).errors.body);
  assert.ok(validateLifecycle("members",null).errors.body);
});
test("Enquiry resolution requires a nonblank reply",()=>{
  assert.ok(validateLifecycle("enquiries",{status:"resolved",reply:"  "}).errors.reply);
  assert.deepEqual(validateLifecycle("enquiries",{status:"resolved",reply:"  Demo reply  "}).data,{status:"resolved",reply:"Demo reply"});
  assert.ok(validateLifecycle("enquiries",{status:"open",reply:"a".repeat(1001)}).errors.reply);
});
test("Status filters reject unsupported values and arrays",()=>{
  assert.deepEqual(parseQuery("members",{status:"active",plan:"basic"}).filter,{status:"active",plan:"basic"});
  assert.deepEqual(parseQuery("enquiries",{status:"resolved"}).filter,{status:"resolved"});
  assert.ok(parseQuery("members",{status:"resolved"}).errors.status);
  assert.ok(parseQuery("members",{status:["active"]}).errors.status);
});
test("MongoDB models default to pending/open and reject invalid states",async()=>{
  const connection=mongoose.createConnection();
  try{
    const {members,enquiries}=createModels(connection);
    const member=new members({name:"Demo",email:"demo@example.com"});
    const enquiry=new enquiries({name:"Demo",email:"demo@example.com",message:"Demo question"});
    assert.equal(member.status,"pending");assert.equal(enquiry.status,"open");
    assert.equal(enquiry.reply,"");
    await member.validate();await enquiry.validate();
    member.status="paid";
    await assert.rejects(member.validate(),{name:"ValidationError"});
  }finally{await connection.close();}
});
