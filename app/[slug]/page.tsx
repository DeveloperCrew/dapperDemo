import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import Interactions from "../Interactions";

const folder = join(process.cwd(), "app", "content");
const pages = readdirSync(folder).filter(file => file.endsWith(".html"));
export const dynamicParams = false;

export function generateStaticParams() {
  return pages.map(file => ({ slug: file.slice(0,-5) }));
}

// The export left the map box on the contact page empty, so it is filled here.
const map = '<iframe title="Map showing Dapper, MG Road, Bengaluru" src="https://www.google.com/maps?q=MG+Road,+Bengaluru+560001&output=embed" style="border:0;width:100%;height:100%" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';

type Props = { params: Promise<{slug:string}> };
export async function generateMetadata({params}:Props) {
  const {slug} = await params;
  const title = slug.replaceAll("-", " ");
  return {title: title[0].toUpperCase()+title.slice(1)+" | Dapper"};
}

export default async function Page({params}:Props) {
  const key = (await params).slug;
  if (!pages.includes(key+".html")) notFound();
  const html = readFileSync(join(folder,key+".html"),"utf8")
    .replace(/(<div[^>]*id="bW2rfgSZn"[^>]*>)(<\/div>)/, (_, open, close) => open + map + close);
  return <>
    <link rel="stylesheet" href={"/styles/"+key+".css"} precedence="page" />
    <div id="main" dangerouslySetInnerHTML={{__html:html}} />
    <Interactions key={key} />
  </>;
}
