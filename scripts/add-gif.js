const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "data", "gifs.json");

function main() {
  const [name, category, file] = process.argv.slice(2);

  if (!name || !category || !file) {
    console.error("Usage: node scripts/add-gif.js <name> <category> <source-file>");
    process.exit(1);
  }

  const validCategories = ["coding", "work", "fun", "loading", "social", "emoji"];
  if (!validCategories.includes(category)) {
    console.error(`Invalid category. Must be one of: ${validCategories.join(", ")}`);
    process.exit(1);
  }

  if (!fs.existsSync(file)) {
    console.error(`Source file not found: ${file}`);
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (err) {
    console.error(`Failed to read ${DATA_FILE}: ${err.message}`);
    process.exit(1);
  }

  const id = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  const outFile = path.join("gifs", category, `${id}.gif`);

  const entry = {
    id,
    title: name,
    alt: name,
    category,
    file: outFile,
    width: 400,
    height: 225,
    size_kb: 0,
    url: ""
  };

  if (data.gif.some((g) => g.id === id)) {
    console.error(`GIF with id "${id}" already exists.`);
    process.exit(1);
  }

  data.gif.push(entry);
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + "\n");

  console.log(`Added GIF "${name}" to ${category}: ${outFile}`);
}

main();
