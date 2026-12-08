import {CorporateIntro} from "@/src/components/shared/corporate-editorial";
import {configuration,djangoRead} from "@/src/lib/django/server";
import type {PublishedRecord} from "@/src/components/shared/published-content";
import {JobList} from "./components/job-list";
export async function OpeningsPage({page=1}:{page?:number}){const result=await djangoRead<{results:PublishedRecord[];next_page:number|null}>("business/public/content/vacancy/?page="+page);return <main className="mp05-page" data-page="careers/openings"><CorporateIntro eyebrow="Careers" title="Current openings" summary="Review authorised job opportunities and the requirements attached to each role." tone="navy"/><JobList records={result.data?.results??[]} page={page} next={result.data?.next_page??null} unavailable={Boolean(configuration())&&result.status!==200}/></main>}
