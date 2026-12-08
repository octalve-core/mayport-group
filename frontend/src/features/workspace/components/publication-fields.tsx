import { publicationLanguages, type Publication } from "@/src/features/media/overview/publication";

export function PublicationFields({kind, value}:{kind:string;value?:Publication}) {
  return <fieldset className="space-y-4 rounded-xl border border-slate-200 p-4">
    <legend className="px-2 font-medium">{kind==="news"?"Article settings":kind==="media"?"Video publication":"Corporate document"}</legend>
    {kind!=="news"&&<><label>{kind==="media"?"YouTube video link":"Public document link"}<input name="publication_url" type="url" maxLength={2048} defaultValue={value?.url} placeholder={kind==="media"?"https://www.youtube.com/watch?v=…":"https://drive.google.com/…"} /></label>
    <p className="text-sm text-slate-600">{kind==="media"?"Use a public YouTube video that permits embedding.":"Use an authorised public HTTPS file or Google Drive link. Confirm visitor access before submitting."} The link becomes public only after review and publication. Leave blank for an ordinary text record.</p></>}
    {kind==="news"&&<p className="text-sm text-slate-600">Choose a local editorial cover and category. Write the article in the body field. Separate paragraphs with a blank line; prefix subheadings with ## and list items with -.</p>}
    <label>Language<select name="publication_language" defaultValue={value?.language??"en"}>{Object.entries(publicationLanguages).map(([code,label])=><option key={code} value={code}>{label}</option>)}</select></label>
    <label>{kind==="document"?"Document type":"Category"}<input name="publication_category" maxLength={80} defaultValue={value?.category} placeholder={kind==="media"?"Operations":"Corporate profile"} /></label>
    <label>Local cover artwork<select name="publication_cover" defaultValue={value?.cover??"default"}><option value="default">Mayport general cover</option>{kind!=="document"?<><option value="operations">Technical operations</option><option value="marine">Marine services</option>{kind==="news"&&<option value="safety">Health and safety</option>}</>:<><option value="capability">Technical capabilities</option><option value="policy">Corporate policies</option></>}</select></label>
    <label>Display order<input type="number" name="publication_order" min={0} max={10000} step={1} defaultValue={value?.display_order??0}/></label>
    <label className="flex items-center gap-2"><input type="checkbox" name="publication_featured" defaultChecked={value?.featured}/> Featured publication</label>
  </fieldset>;
}
export function PublicationDetails({value}:{value?:Publication}) {
  if(!value)return null;
  return <div className="space-y-1 rounded-lg border border-slate-200 p-3 text-sm break-words">{value.url&&<p><strong>Publication link:</strong> {value.url}</p>}<p>Language: {publicationLanguages[value.language]} · {value.category||"General"} · Order {value.display_order} · Cover: {value.cover||"default"}{value.featured?" · Featured":""}</p></div>;
}
