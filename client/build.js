const path=require("node:path");
const fs=require("node:fs");
const {spawnSync}=require("node:child_process");
const result=spawnSync(process.execPath,[require.resolve("react-scripts/bin/react-scripts.js"),"build"],{stdio:"inherit",cwd:__dirname,env:{...process.env,INLINE_RUNTIME_CHUNK:"false",GENERATE_SOURCEMAP:"false"}});
if(result.status!==0)process.exit(result.status||1);
const dest=path.resolve(__dirname,"../server/public");
fs.rmSync(dest,{recursive:true,force:true});
fs.cpSync(path.join(__dirname,"build"),dest,{recursive:true});
console.log("React build copied to server/public.");
