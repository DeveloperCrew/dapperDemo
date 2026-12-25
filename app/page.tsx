import { readFileSync } from "node:fs";
import { join } from "node:path";
import Interactions from "./Interactions";

const sections = [
  "hero", "contacts", "services", "pricing", "benefits",
  "story", "quote", "stats", "ticker", "reviews", "packages",
  "contact", "contact-mobile",
] as const;

function markup(name: typeof sections[number] | "layout") {
  return readFileSync(join(process.cwd(), "app", "sections", name + ".html"), "utf8");
}

// Keep the original sibling relationships used by the responsive stylesheet.
export default function Home() {
  const html = markup("layout").replace("SECTION_SLOT", () => sections.map(markup).join(""));
  return <>
    <link rel="stylesheet" href="/template.css" precedence="page" />
    <div id="main" dangerouslySetInnerHTML={{ __html: html }} />
    <Interactions />
  </>;
}
