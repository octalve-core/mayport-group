import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
test("careers uses feature-specific components, safe editor and encrypted draft storage",async()=>{
 const root="src/features/careers/";
 const overview=await readFile(root+"sections/../overview/page.tsx".replace("sections/../",""),"utf8");
 assert.match(overview,/<CareersCta/);
 const wizard=await readFile(root+"apply/components/application-wizard.tsx","utf8");
 assert.match(wizard,/Personal data","The job","Credentials/);
 assert.match(wizard,/cv_url:cv/);
 assert.doesNotMatch(wizard,/type="file"/);
 const storage=await readFile(root+"apply/draft-storage.ts","utf8");
 assert.match(storage,/AES-GCM/);
 assert.match(storage,/PBKDF2/);
 const editor=await readFile("src/features/workspace/components/vacancy-editor.tsx","utf8");
 assert.match(editor,/Job description formatting/);
 assert.doesNotMatch(editor,/dangerouslySetInnerHTML/);
});
