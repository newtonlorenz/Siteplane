import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

function token(...parts) {
  return parts.join("");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const exactChecks = [
  token("Co", "dex"),
  token("cod", "ex"),
  token("compound", "-engineering"),
  token("AGENTS", ".md"),
  token("skills", "/agent", "-cms"),
  token("docs", "/brain", "storms"),
  token("docs", "/dog", "food"),
  token("docs", "/ide", "ation"),
  token("docs", "/plans"),
  token("Agent", "Cms"),
  token(".", "agent", "-cms"),
  token("AGENT", "_CMS", "_"),
  token("cod", "ex/**"),
];

const ceToken = token("c", "e:");
const cePattern = new RegExp(`(^|[^A-Za-z])${escapeRegExp(ceToken)}`);

const trackedFiles = execFileSync("git", ["ls-files", "-z"], {
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean);

const violations = [];

for (const file of trackedFiles) {
  if (!existsSync(file)) {
    continue;
  }

  for (const exactCheck of exactChecks) {
    if (file.includes(exactCheck)) {
      violations.push(`${file}: path contains banned token '${exactCheck}'`);
    }
  }

  let content;
  try {
    content = readFileSync(file, "utf8");
  } catch {
    continue;
  }

  for (const exactCheck of exactChecks) {
    if (content.includes(exactCheck)) {
      violations.push(`${file}: content contains banned token '${exactCheck}'`);
    }
  }

  if (cePattern.test(content)) {
    violations.push(`${file}: content contains banned token '${ceToken}'`);
  }
}

if (violations.length > 0) {
  console.error("Public hygiene check failed:");
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}
