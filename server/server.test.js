const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { validate } = require("./validation");
const { parseQuery } = require("./query");
const { createModels } = require("./models");

test("member input is normalized and validated", () => {
  const {data, errors} = validate("members", {name:" Demo Member ", email:"DEMO@example.com", plan:"Premium"});
  assert.deepEqual(errors, {});
  assert.deepEqual(data, {name:"Demo Member",email:"demo@example.com",plan:"premium",phone:""});
});
test("invalid member input is rejected", () => {
  const {errors} = validate("members", {name:"", email:"not-email", plan:"unknown"});
  assert.deepEqual(Object.keys(errors).sort(), ["email","name","plan"]);
});
test("enquiry must contain a message", () => {
  const {errors} = validate("enquiries", {name:"Demo",email:"demo@example.com"});
  assert.ok(errors.message);
});
test("valid filter and ascending sort", () => {
  const parsed = parseQuery("members", {plan:"premium",sort:"name",order:"asc"});
  assert.deepEqual(parsed, {filter:{plan:"premium"},sort:{name:1,_id:1},errors:{}});
});
test("default sort is newest first", () => {
  assert.deepEqual(parseQuery("members", {}).sort, {createdAt:-1,_id:1});
});
test("invalid plan and sorting rejected", () => {
  const {errors} = parseQuery("members", {plan:"unknown",sort:"password",order:"sideways"});
  assert.deepEqual(Object.keys(errors).sort(), ["order","plan","sort"]);
});
test("duplicate filters rejected", () => {
  assert.ok(parseQuery("members", {plan:["basic","premium"]}).errors.plan);
});
test("MongoDB operator query rejected", () => {
  assert.ok(parseQuery("members", {"plan[$ne]":"basic"}).errors["plan[$ne]"]);
});
test("enquiry email filter normalized", () => {
  assert.deepEqual(parseQuery("enquiries", {email:"DEMO@example.com"}).filter, {email:"demo@example.com"});
});
test("aggregation rejects sorting queries", () => {
  assert.ok(parseQuery("members", {sort:"name"}, true).errors.sort);
});
test("member model validates schema and serializes ObjectId", () => {
  const conn = mongoose.createConnection();
  const {members} = createModels(conn);
  const doc = new members({name:"Demo",email:"demo@example.com",plan:"basic"});
  assert.equal(doc.validateSync(), undefined);
  assert.equal(doc.toJSON().id, doc._id.toString());
  assert.equal(doc.toJSON()._id, undefined);
  assert.equal(members.collection.name, "members");
});
test("member model rejects unsupported plan", () => {
  const conn = mongoose.createConnection();
  const {members} = createModels(conn);
  const doc = new members({name:"Demo",email:"demo@example.com",plan:"unknown"});
  assert.ok(doc.validateSync().errors.plan);
});
test("enquiry model validates schema", () => {
  const conn = mongoose.createConnection();
  const {enquiries} = createModels(conn);
  const doc = new enquiries({name:"Demo",email:"demo@example.com"});
  assert.ok(doc.validateSync().errors.message);
  assert.equal(enquiries.collection.name, "enquiries");
});
