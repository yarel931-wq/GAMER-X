export async function onRequestGet({env}){
 const out=(data)=>Response.json(data,{headers:{"Cache-Control":"no-store"}});
 const clabe=String(env.SPEI_RECIPIENT_CLABE||"");
 const valid=/^\d{18}$/.test(clabe)&&((10-[...clabe.slice(0,17)].reduce((s,d,i)=>s+(Number(d)*[3,7,1][i%3])%10,0)%10)%10===Number(clabe[17]));
 if(!env.VERIKO_API_KEY||!valid)return out({recipient_valid:valid,api_connected:false,live_payments:false});
 try{
 const r=await fetch("https://api.veriko.mx/v1/usage/summary",{headers:{Authorization:"Bearer "+env.VERIKO_API_KEY,Accept:"application/json"},redirect:"manual"});
 return out({recipient_valid:valid,api_connected:r.ok,provider_status:r.status,redirect_detected:r.status>=300&&r.status<400,diagnostic_version:2,live_payments:false});
 }catch{return out({recipient_valid:valid,api_connected:false,provider_status:"network_error",diagnostic_version:2,live_payments:false});}
}
