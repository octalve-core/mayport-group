import type{Metadata}from"next";import{notFound}from"next/navigation";import{getLeader,leaders}from"@/src/features/company/leadership/data";import{LeadershipProfilePage}from"@/src/features/company/leadership/profile/page";
export function generateStaticParams(){return leaders.map(({slug})=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const{slug}=await params;const leader=getLeader(slug);if(!leader)return{};return{title:`${leader.name} | Mayport Leadership`,description:leader.summary}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const{slug}=await params;if(!getLeader(slug))notFound();return <LeadershipProfilePage slug={slug}/>}
