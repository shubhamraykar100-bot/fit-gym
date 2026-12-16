const {test}=require("node:test");const assert=require("node:assert/strict");const {configuredOrigins}=require("./deployment");
test("Allow exact Vercel production origin",()=>assert.deepEqual([...configuredOrigins("https://fitgym-assignment7.vercel.app")],["https://fitgym-assignment7.vercel.app"]));
test("Allow localhost dev and normalize trailing slash",()=>assert.deepEqual([...configuredOrigins("http://localhost:3000/, http://127.0.0.1:3000")],["http://localhost:3000","http://127.0.0.1:3000"]));
test("Reject wildcard and paths",()=>{assert.throws(()=>configuredOrigins("*"));assert.throws(()=>configuredOrigins("https://example.com/path"));});
test("Reject insecure remote HTTP",()=>assert.throws(()=>configuredOrigins("http://example.com")));
