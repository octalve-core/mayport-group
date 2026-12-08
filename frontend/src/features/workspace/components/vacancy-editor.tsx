"use client";
import {useRef,useState} from "react";
import {JobBody} from "@/src/features/careers/openings/components/job-body";

export function VacancyEditor({initial}:{initial:string}){
 const [value,setValue]=useState(initial),[preview,setPreview]=useState(false);
 const editor=useRef<HTMLTextAreaElement>(null);
 function format(kind:string){
  const el=editor.current;if(!el)return;
  const start=el.selectionStart,end=el.selectionEnd,selected=value.slice(start,end)||"Text";
  const block=kind==="heading"||kind==="bullets"||kind==="numbered";
  const insert=kind==="bold"?"**"+selected+"**":kind==="italic"?"_"+selected+"_":kind==="heading"?"## "+selected: selected.split("\n").map((line,i)=>(kind==="bullets"?"- ":(i+1)+". ")+line).join("\n");
  const replacement=block?"\n\n"+insert+"\n\n":insert;
  const next=value.slice(0,start)+replacement+value.slice(end);
  if(next.length>60000)return;
  setValue(next);
  requestAnimationFrame(()=>{el.focus();el.setSelectionRange(start,start+replacement.length);});
 }
 return <div data-vacancy-editor className="space-y-3 rounded-lg border border-slate-200 p-3">
  <label htmlFor="vacancy-body">Job description</label>
  <p className="text-sm text-slate-600">Paste from Word, select text and use formatting controls. External formatting and embedded objects are not imported. Preview before saving.</p>
  <div role="group" aria-label="Job description formatting" className="flex flex-wrap gap-2">
   {[["bold","Bold"],["italic","Italic"],["heading","Heading"],["bullets","Bullets"],["numbered","Numbered list"]].map(([kind,label])=><button key={kind} type="button" className="rounded border border-slate-300 px-3 py-2 text-sm" onMouseDown={e=>e.preventDefault()} onClick={()=>format(kind)}>{label}</button>)}
   <button type="button" aria-pressed={preview} onClick={()=>setPreview(v=>!v)} className="rounded border border-slate-300 px-3 py-2 text-sm">{preview?"Hide preview":"Preview"}</button>
  </div>
  <textarea id="vacancy-body" ref={editor} name="body" required maxLength={60000} rows={14} value={value} onChange={e=>setValue(e.target.value)} placeholder="About the role, responsibilities, qualifications and application requirements"/>
  <p className="text-xs text-slate-600">{value.length} / 60,000 characters</p>
  {preview&&<div className="rounded border border-slate-200 bg-white p-5"><h3 className="mb-4 font-medium">Applicant preview</h3><JobBody body={value}/></div>}
 </div>;
}
