const fs = require("fs");
const text = fs.readFileSync("halden-layout.js", "utf8");

let idx = text.indexOf("26577:");
let endIdx = text.indexOf("18900:", idx);
if (endIdx === -1) endIdx = text.indexOf("}},", idx);
console.log(text.substring(idx, idx + 4500));

