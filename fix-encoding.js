const fs = require("fs");
const path = require("path");

function isValidUtf8(buf) {
  try {
    const s = buf.toString("utf8");
    return Buffer.from(s, "utf8").equals(buf);
  } catch {
    return false;
  }
}

const exts = [".tsx", ".ts", ".js", ".jsx", ".json", ".toml", ".md", ".gitignore"];
const targetNames = ["netlify.toml", ".eslintrc.json"];

function fix(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith(".") && entry.name !== "node_modules" && entry.name !== ".next") {
        fix(full);
      }
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      if (exts.includes(ext) || targetNames.includes(entry.name)) {
        const buf = fs.readFileSync(full);
        if (!isValidUtf8(buf)) {
          console.log("Arreglando:", full);
          fs.writeFileSync(full, buf.toString("latin1"), "utf8");
        }
      }
    }
  }
}

fix(process.cwd());
console.log("Listo. Ahora haz git add, commit y push.");