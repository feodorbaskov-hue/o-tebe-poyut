'use strict';
const MAX_BYTES = 8192;
const fields = [
  ['recipient','Для кого',75], ['occasion','Повод',120], ['story','История',1600],
  ['mood','Настроение',120], ['genre','Стиль',120], ['voice','Вокал',60], ['from','От кого',85],
  ['contact','Связь',100], ['example','Пример',120]
];
function validateOrder(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {error:'Некорректная заявка.'};
  if (body.website) return {error:'Не удалось отправить заявку.'};
  if (body.consent !== true) return {error:'Необходимо согласие на обработку данных.'};
  const data = {};
  for (const [key,label,max] of fields) {
    const v = body[key] ?? '';
    if(typeof v !== 'string' || v.length > max) return {error:`Проверьте поле «${label}».`};
    data[key]=v.trim().replace(/[\u0000-\u001f\u007f]/g,' ');
  }
  if (!data.recipient || !data.occasion || data.story.length < 12) return {error:'Укажите получателя, повод и историю от 12 символов.'};
  if (!data.contact || !((/^@[A-Za-z0-9_]{5,32}$/).test(data.contact) || (/^\+?[0-9 ()-]{10,22}$/).test(data.contact))) return {error:'Укажите Telegram @username или номер телефона.'};
  return {data};
}
function formatMessage(data) {
  return ['🎵 НОВАЯ ЗАЯВКА «О ТЕБЕ ПОЮТ»', `Когда: ${new Date().toISOString()}`,
    ...fields.map(([id,label])=>data[id]?`${label}: ${data[id]}`:null).filter(Boolean),
    'Статус: ожидает ответа и ручной оплаты'].join('\n\n').slice(0,4000);
}
function json(res, code, payload) {res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(payload));}
function enabled() {return process.env.ORDERS_ENABLED==='true' && process.env.LEGAL_READY==='true' && Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);}
async function submit(req,res) {
  if(req.method!=='POST') {res.setHeader('Allow','POST');return json(res,405,{ok:false,error:'Метод не поддерживается.'});}
  if(!enabled()) return json(res,503,{ok:false,error:'Приём заявок пока не включён. Напишите нам в Telegram.'});
  const origin=req.headers?.origin;
  if(origin && origin!=='https://o-tebe-poyut.vercel.app') return json(res,403,{ok:false,error:'Недопустимый источник.'});
  let body=req.body;
  try {if(typeof body==='string')body=JSON.parse(body);if(!body || Buffer.byteLength(JSON.stringify(body))>MAX_BYTES)return json(res,413,{ok:false,error:'Заявка слишком большая.'});}
  catch {return json(res,400,{ok:false,error:'Некорректные данные.'});}
  const check=validateOrder(body);
  if(check.error)return json(res,400,{ok:false,error:check.error});
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),9000);
  try {
    const response=await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({chat_id:process.env.TELEGRAM_CHAT_ID,text:formatMessage(check.data),disable_web_page_preview:true}),
      signal:controller.signal
    });
    const reply=await response.json();
    if(!response.ok||reply.ok!==true) return json(res,502,{ok:false,error:'Telegram временно недоступен. Попробуйте позже.'});
    return json(res,200,{ok:true,message:'Заявка отправлена! Мы напишем вам для согласования песни и оплаты.'});
  }catch{return json(res,502,{ok:false,error:'Не удалось отправить заявку. Попробуйте позже.'});}
  finally{clearTimeout(timeout);}
}
module.exports={submit,validateOrder,formatMessage,enabled,json};
