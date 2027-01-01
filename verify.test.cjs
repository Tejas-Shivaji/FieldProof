const assert = require("node:assert/strict");
const document = {getElementById: () => ({})};
eval(require("node:fs").readFileSync("verify.js","utf8") + "\nglobalThis.checkFile=verify");
(async()=>{
 const hash="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
 const file=new Blob(["abc"]);
 assert.equal((await checkFile(file,"")).hash,hash);
 assert.equal((await checkFile(file,hash.toUpperCase())).mismatch,false);
 assert.equal((await checkFile(new Blob(["abd"]),hash)).mismatch,true);
 await assert.rejects(checkFile(file,"xx"),/64/);
 await assert.rejects(checkFile({size:52428801},""),/50 MiB/);
 console.log("5 checks passed");
})();
