const fs = require("fs");
const data = fs.readFileSync("halden_layout.js", "utf8");

// Slice from 24000 to 34000
const chunk = data.slice(24000, 34000);
fs.writeFileSync("footer_code.txt", chunk);
console.log("Written footer_code.txt");

