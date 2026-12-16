export async function onRequestGet(){return Response.json({status:'pending_configuration'},{headers:{'Cache-Control':'no-store'}});}
export async function onRequestPost(){return Response.json({error:'Payment verification not enabled'},{status:503,headers:{'Cache-Control':'no-store'}});}
