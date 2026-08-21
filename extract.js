const fs = require("fs");
const code = fs.readFileSync("bundle.js", "utf8");

// Print all component structures and string literals
const lines = [];

// Search for section headings and components
const regex = /"([^"\\]|\\.)*"/g;
let match;
const seen = new Set();
while ((match = regex.exec(code)) !== null) {
  const str = match[0].slice(1, -1);
  if (str.length > 15 && !seen.has(str) && !str.includes("http") && !str.startsWith("M") && !str.includes("=")) {
    seen.add(str);
    lines.push(str);
  }
}

fs.writeFileSync("extracted_strings.txt", lines.join("\n"));
console.log("Total extracted strings written to extracted_strings.txt:", lines.length);
