import type {Metadata} from "next";
import {DocumentsPage} from "@/src/features/media/documents/page";
import {pageNumber} from "@/src/features/media/press-releases/article-data";
export const metadata:Metadata={title:"Corporate documents",description:"Explore Mayport’s official publications, corporate policies and technical resources."};
export default async function Page({searchParams}:{searchParams:Promise<{page?:string}>}){return <DocumentsPage page={pageNumber((await searchParams).page)}/>;}
