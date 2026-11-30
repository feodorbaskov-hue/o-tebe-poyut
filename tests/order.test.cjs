const {test}=require('node:test');const assert=require('node:assert/strict');
const {validateOrder,formatMessage,enabled,submit}=require('../api/_order-core.cjs');
const valid={recipient:'Мама',occasion:'День рождения',story:'Тёплая история про нашу семью',contact:'@username',consent:true};
test('requires explicit consent and story',()=>{assert.match(validateOrder({...valid,consent:false}).error,/согласие/);assert.match(validateOrder({...valid,story:'коротко'}).error,/историю/);});
test('validates contact and sanitizes newlines',()=>{assert.match(validateOrder({...valid,contact:'https://t.me/xyz'}).error,/Telegram/);assert.equal(validateOrder({...valid,recipient:'Ма\nма'}).data.recipient,'Ма ма');});
test('limits and renders plain message',()=>{const v=validateOrder({...valid,story:'a'.repeat(1601)});assert.ok(v.error);assert.match(formatMessage(validateOrder(valid).data),/НОВАЯ ЗАЯВКА/);});
test('disabled unless explicitly enabled with secrets',()=>{assert.equal(enabled(),false);});
test('no data sent while disabled',async()=>{let code,body,headers={};const res={setHeader:(k,v)=>headers[k]=v,end:s=>body=JSON.parse(s),set statusCode(v){code=v}};await submit({method:'POST',headers:{},body:valid},res);assert.equal(code,503);assert.equal(body.ok,false);});

test('sends validated application and reports success in enabled mode', async()=>{
 const snapshot={ORDERS_ENABLED:process.env.ORDERS_ENABLED,LEGAL_READY:process.env.LEGAL_READY,TELEGRAM_BOT_TOKEN:process.env.TELEGRAM_BOT_TOKEN,TELEGRAM_CHAT_ID:process.env.TELEGRAM_CHAT_ID};
 const oldFetch=global.fetch;
 Object.assign(process.env,{ORDERS_ENABLED:'true',LEGAL_READY:'true',TELEGRAM_BOT_TOKEN:'test-token',TELEGRAM_CHAT_ID:'test-chat'});
 let transmitted;global.fetch=async (url,options)=>{transmitted=JSON.parse(options.body);return {ok:true,json:async()=>({ok:true})}};
 let code,body;const res={setHeader(){},end(s){body=JSON.parse(s)},set statusCode(v){code=v}};
 try {await submit({method:'POST',headers:{origin:'https://o-tebe-poyut.vercel.app'},body:valid},res);assert.equal(code,200);assert.equal(body.ok,true);assert.match(transmitted.text,/Мама/);}finally{global.fetch=oldFetch;for(const [k,v] of Object.entries(snapshot)){if(v===undefined)delete process.env[k];else process.env[k]=v}}
});
