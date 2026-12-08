import type { Metadata } from "next";
import { PressReleasesPage } from "@/src/features/media/press-releases/page";
import { pageNumber } from "@/src/features/media/press-releases/article-data";
export const metadata:Metadata={title:"Press releases",description:"Read Mayport’s latest company announcements, industry insights and corporate updates."};
export default async function Page({searchParams}:{searchParams:Promise<{page?:string}>}){return <PressReleasesPage page={pageNumber((await searchParams).page)}/>;}
