const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "data", "gifs.json");

function main() {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  const budget = data.size_budget_kb || 0;

  let total = 0;
  let over = [];

  for (const gif of data.gif) {
    const filePath = path.join(ROOT, gif.file);
    if (fs.existsSync(filePath)) {
      const sizeKB = Math.round(fs.statSync(filePath).size / 1024);
      gif.size_kb = sizeKB;
      total += sizeKB;
      if (sizeKB > (gif.budget_kb || budget / Math.max(data.gif.length, 1))) {
        over.push(`${gif.file} (${sizeKB} KB)`);
      }
    }
  }

  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + "\n");

  console.log(`Total GIF size: ${total} KB (budget: ${budget} KB)`);

  if (total > budget) {
    console.error(`⚠ Size budget exceeded by ${total - budget} KB`);
    process.exit(1);
  }

  if (over.length) {
    console.warn(`Individual files over budget: ${over.join(", ")}`);
  }

  console.log("✓ Size budget OK");
}

main();
