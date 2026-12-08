import type {ReactNode} from "react";
function inline(text:string):ReactNode[]{
 return text.split(/(\*\*[^*\n]+\*\*|_[^_\n]+_)/g).map((part,i)=>part.startsWith("**")&&part.endsWith("**")?<strong key={i}>{part.slice(2,-2)}</strong>:part.startsWith("_")&&part.endsWith("_")?<em key={i}>{part.slice(1,-1)}</em>:part);
}
export function JobBody({body}:{body:string}){
 return <div data-job-body className="space-y-5 text-base leading-[1.8] text-[#30343B] [overflow-wrap:anywhere]">{body.replace(/\r\n?/g,"\n").trim().split(/\n\s*\n/).filter(Boolean).flatMap((block,i)=>{
 const lines=block.split("\n");
 if(lines.every(l=>/^[-*]\s+/.test(l)))return <ul key={i} className="list-disc space-y-2 pl-6">{lines.map((l,j)=><li key={j}>{inline(l.replace(/^[-*]\s+/,""))}</li>)}</ul>;
 if(lines.every(l=>/^\d+\.\s+/.test(l)))return <ol key={i} className="list-decimal space-y-2 pl-6">{lines.map((l,j)=><li key={j}>{inline(l.replace(/^\d+\.\s+/,""))}</li>)}</ol>;
 if(/^#{2,3}\s+/.test(lines[0]))return [<h2 key={i+"h"} className="mt-7 text-2xl font-medium text-[#0B2D71]!">{inline(lines[0].replace(/^#{2,3}\s+/,""))}</h2>,...(lines.length>1?[<p key={i+"p"} className="whitespace-pre-line">{inline(lines.slice(1).join("\n"))}</p>]:[])];
 return <p key={i} className="whitespace-pre-line">{inline(block)}</p>;
 })}</div>;
}
