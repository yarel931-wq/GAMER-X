// Parses normalized plain text only. Never establishes authenticity or settlement.
export function parseSpinNotice(text) {
 if(typeof text!=="string"||text.length>50000)return null;
 const t=text.replace(/\r/g,"").replace(/\u00a0/g," ");
 const field=(label,pattern)=>{const matches=[...t.matchAll(new RegExp("(?:^|\\n)[ \\t]*"+label+"[ \\t]*:?[ \\t]*(?:\\n[ \\t]*)?("+pattern+")[ \\t]*(?=\\n|$)","gi"))];return matches.length===1?matches[0][1]:null;};
 const date=field("Fecha","\\d{4}-\\d{2}-\\d{2}"),time=field("Hora","\\d{2}:\\d{2}:\\d{2}"),reference=field("Número de referencia","\\d{1,7}"),tracking=field("Clave de rastreo","[A-Za-z0-9]{8,40}"),movement=field("ID de movimiento","#?[A-Za-z0-9_-]{8,80}"),account=field("Número de cuenta Spin","\\*{4} +\\d{4}"),amount=field("Cantidad total","\\$[0-9]+(?:,[0-9]{3})*\\.[0-9]{2}");
 if(!date||!time||!reference||!tracking||!movement||!account||!amount)return null;
 const cents=Number(amount.replace(/[$,.]/g,""));
 if(!Number.isSafeInteger(cents)||cents<=0)return null;
 return {date,time,reference,tracking,movement,accountLast4:account.slice(-4),cents,status:"pending_bank_confirmation"};
}
