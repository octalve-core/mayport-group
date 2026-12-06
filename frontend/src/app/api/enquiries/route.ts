import { relay } from "@/src/lib/django/relay";
export async function POST(request:Request){return relay(request,["business","public","enquiries"]);}
