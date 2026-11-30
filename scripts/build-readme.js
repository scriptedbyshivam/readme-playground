const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "data", "gifs.json");
const README_FILE = path.join(ROOT, "README.md");
const TPL_FILE = path.join(ROOT, "src", "templates", "README.tpl.md");
const CARD_TPL_FILE = path.join(ROOT, "src", "templates", "card.tpl.md");

function read(p) {
  return fs.readFileSync(p, "utf8");
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

function buildCards(data) {
  const cardTpl = read(CARD_TPL_FILE);
  return data.gif.map((gif) => {
    return cardTpl
      .replace(/{{TITLE}}/g, gif.title)
      .replace(/{{ALT}}/g, gif.alt)
      .replace(/{{URL}}/g, gif.url)
      .replace(/{{SIZE}}/g, gif.size_kb)
      .replace(/{{WIDTH}}/g, gif.width)
      .replace(/{{HEIGHT}}/g, gif.height)
      .replace(/{{CATEGORY}}/g, gif.category);
  }).join("\n");
}

function buildCategories(data) {
  const cols = 3;
  const rows = chunk(data.categories, cols);
  let html = "";
  for (const row of rows) {
    html += "  <tr>";
    for (const cat of row) {
      html += `<td><b>${cat}</b></td>`;
    }
    // pad empty cells
    while (row.length < cols) {
      html += "<td></td>";
      row.length = cols;
    }
    html += "</tr>\n";
  }
  return html;
}

function main() {
  if (!fs.existsSync(DATA_FILE)) {
    console.error(`Missing ${DATA_FILE}`);
    process.exit(1);
  }

  const data = JSON.parse(read(DATA_FILE));

  let tpl = read(TPL_FILE);

  // header / intro / footer
  tpl = tpl.replace(/{{HEADER}}/g, `<!DOCTYPE html>`);
  tpl = tpl.replace(/{{TITLE}}/g, data.title);
  tpl = tpl.replace(/{{INTRO}}/g, data.intro);
  tpl = tpl.replace(/{{FOOTER}}/g, data.footer);

  // categories table
  tpl = tpl.replace("{{#CATEGORIES}}\n  <tr>\n    {{#COLUMNS}}\n    <td><b>{{NAME}}</b></td>\n    {{/COLUMNS}}\n  </tr>\n  {{/CATEGORIES}}", buildCategories(data));

  // cards block
  const cardsMatch = tpl.match(/\{\{#CARDS\}\}[\s\S]*?\{\{\/CARDS\}\}/);
  if (cardsMatch) {
    tpl = tpl.replace(cardsMatch[0], buildCards(data));
  }

  fs.writeFileSync(README_FILE, tpl);
  console.log(`Generated ${README_FILE} with ${data.gif.length} GIFs`);
}

main();
