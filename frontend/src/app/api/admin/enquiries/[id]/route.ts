function retired(){return Response.json({detail:"Legacy endpoint retired. Use the Mayport platform."},{status:410,headers:{"Cache-Control":"no-store"}});}
export {retired as GET,retired as PATCH,retired as PUT,retired as DELETE};
