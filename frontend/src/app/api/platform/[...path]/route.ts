import { relay } from "@/src/lib/django/relay";
export const runtime="nodejs";
export const dynamic="force-dynamic";
type Context={params:Promise<{path:string[]}>};
async function handle(request:Request,context:Context){return relay(request,(await context.params).path);}
export {handle as GET,handle as POST,handle as PATCH};
