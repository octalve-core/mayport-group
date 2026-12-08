// Deliberately plain-text formatting: no HTML or executable Markdown.
export function ArticleBody({body}:{body:string}) {
 const blocks=body.replace(/\r\n?/g,"\n").trim().split(/\n\s*\n/);
 return <div data-article-body className="space-y-6 text-[clamp(1.0625rem,1.3vw,1.1875rem)] leading-[1.8] text-[#30343B] [overflow-wrap:anywhere]">
   {blocks.filter(Boolean).flatMap((block,index)=>{
      const lines=block.split("\n");
      if(lines.every(line=>/^[-*]\s+/.test(line)))return <ul key={index} className="list-disc space-y-2 pl-6">{lines.map((line,i)=><li key={i}>{line.replace(/^[-*]\s+/,"")}</li>)}</ul>;
      if(lines.every(line=>/^\d+\.\s+/.test(line)))return <ol key={index} className="list-decimal space-y-2 pl-6">{lines.map((line,i)=><li key={i}>{line.replace(/^\d+\.\s+/,"")}</li>)}</ol>;
      if(/^#{2,3}\s+/.test(lines[0])){
        const heading=lines[0].replace(/^#{2,3}\s+/,"");
        const rest=lines.slice(1).join("\n");
        return [<h2 key={index+"h"} className="mt-9 text-[clamp(1.35rem,2vw,1.65rem)] font-medium leading-snug text-[#24272C]!">{heading}</h2>,...(rest?[<p key={index+"p"} className="whitespace-pre-line">{rest}</p>]:[])];
      }
      return <p key={index} className="whitespace-pre-line">{block}</p>;
   })}
 </div>;
}
