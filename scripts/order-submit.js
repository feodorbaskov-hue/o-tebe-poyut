// Progressive enhancement: demo stays as-is until production is explicitly enabled.
(async () => {
  'use strict';
  const form=document.getElementById('form');
  const preview=document.getElementById('created');
  if(!form || !preview) return;
  let enabled=false;
  try {
    const response=await fetch('/api/order-status',{cache:'no-store'});
    if(response.ok)enabled=(await response.json()).enabled===true;
  } catch { /* Fail closed: the original, local demo remains accessible. */ }
  if(!enabled)return;
  const title=document.querySelector('#order h2');
  const intro=document.querySelector('#order .muted');
  if(intro)intro.textContent='Расскажите историю и оставьте контакт в Telegram. Мы получим вашу заявку и ответим, чтобы обсудить песню и оплату.';
  const actions=document.querySelector('#order .wizard-buttons');
  if(!actions)return;
  const contactField=document.createElement('div');contactField.className='field full';
  const label=document.createElement('label');label.htmlFor='order-contact';label.textContent='Как с вами связаться? Telegram @ник или телефон *';
  const contact=document.createElement('input');contact.type='text';contact.id='order-contact';contact.name='contact';contact.maxLength=100;contact.required=true;contact.autocomplete='off';contact.placeholder='@username или +7 999 123-45-67';
  contactField.append(label,contact);
  const honeypot=document.createElement('input');honeypot.type='text';honeypot.name='website';honeypot.tabIndex=-1;honeypot.autocomplete='off';honeypot.setAttribute('aria-hidden','true');honeypot.style.cssText='position:absolute;left:-10000px;opacity:0;pointer-events:none';
  const consentWrap=document.createElement('label');consentWrap.className='check';
  const consent=document.createElement('input');consent.type='checkbox';consent.required=true;
  const consentText=document.createElement('span');consentText.append('Согласен(на) с обработкой персональных данных по ');
  const policy=document.createElement('a');policy.href='/privacy.html';policy.target='_blank';policy.rel='noopener';policy.textContent='политике конфиденциальности';consentText.append(policy,'.');consentWrap.append(consent,consentText);
  const feedback=document.createElement('p');feedback.id='order-send-status';feedback.className='help';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  actions.before(contactField,honeypot,consentWrap,feedback);
  const send=actions.querySelector('button[type="submit"]');if(send)send.textContent='Отправить заявку ↗';
  const original=form.onsubmit;
  function customValue(id){const select=document.getElementById(id);return select?.value==='custom' ? document.getElementById(id+'-custom')?.value.trim()||'' : select?.value?.trim()||'';}
  form.onsubmit=async event=>{
    event.preventDefault();
    if(send?.disabled)return;
    for(const id of ['name','story']){
      const field=document.getElementById(id);
      field.setCustomValidity(field.value.trim().length<(id==='story'?12:1)?'Заполните поле корректно.':'');
    }
    if(!form.reportValidity())return;
    const recipient=document.getElementById('name').value.trim();
    const payload={recipient,occasion:customValue('occasion'),story:document.getElementById('story').value.trim(),mood:customValue('mood'),genre:customValue('genre'),voice:document.getElementById('voice').value,from:document.getElementById('from').value.trim(),contact:contact.value.trim(),consent:consent.checked,website:honeypot.value,example:document.getElementById('selected-example')?.hidden?'':document.getElementById('selected-example')?.textContent?.slice(0,120)||''};
    const prior=send?.textContent;if(send){send.disabled=true;send.textContent='Отправляем…';}
    feedback.textContent='Отправляем заявку в Telegram…';
    try {
      const response=await fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const data=await response.json();
      if(!response.ok||!data.ok)throw Error(data.error||'Не удалось отправить заявку.');
      form.hidden=true;preview.classList.remove('hidden');
      const summary=preview.querySelector('#idea-summary');if(summary){summary.replaceChildren();const text=document.createElement('p');text.textContent='Заявка на песню для «'+recipient+'» принята. Мы напишем по указанному контакту для согласования деталей и оплаты.';summary.append(text);}
      const tag=preview.querySelector('.tag');if(tag)tag.textContent='ЗАЯВКА ОТПРАВЛЕНА';
      const note=preview.querySelector('.help');if(note)note.textContent='Оплата производится вручную после согласования заказа.';
      const copy=preview.querySelector('#copy');if(copy)copy.hidden=true;
      feedback.textContent='';preview.scrollIntoView({behavior:'smooth',block:'center'});
    } catch (error) {feedback.textContent=error.message||'Ошибка отправки. Попробуйте позже.';}
    finally {if(send){send.disabled=false;send.textContent=prior;}}
  };
})();
