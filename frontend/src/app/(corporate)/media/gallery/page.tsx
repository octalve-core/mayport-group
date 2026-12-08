import type {Metadata} from "next";
import {GalleryPage} from "@/src/features/media/gallery/page";
import {pageNumber} from "@/src/features/media/press-releases/article-data";
export const metadata:Metadata={title:"Photo and video gallery",description:"Explore Mayport’s published videos, company features and technical insights."};
export default async function Page({searchParams}:{searchParams:Promise<{page?:string}>}){return <GalleryPage page={pageNumber((await searchParams).page)}/>;}
