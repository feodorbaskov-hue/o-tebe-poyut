(() => {
  const form=document.querySelector('#form');
  const grid=form.querySelector('.grid2');
  const ids=[['name','occasion'],['story'],['mood','genre','voice','from']];
  const titles=['Кому посвятим песню?','Какая история у вас есть?','Выберите её настроение'];
  const groups=ids.map(names=>{
    const group=document.createElement('div');group.className='wizard-group';
    for (const id of names) group.append(document.getElementById(id).closest('.field'));
    grid.append(group);return group;
  });
  let step=0;
  const back=document.querySelector('#wizard-back'),next=document.querySelector('#wizard-next'),submit=document.querySelector('#wizard-submit'),title=document.querySelector('#wizard-step-title');
  title.tabIndex=-1;
  const show=(n,focus=true)=>{
    step=n;groups.forEach((g,i)=>g.classList.toggle('active',i===step));
    document.querySelector('#wizard-num').textContent=step+1;
    document.querySelector('#wizard-progress').style.width=`${(step+1)/3*100}%`;
    title.textContent=titles[step];back.style.display=step?'inline-flex':'none';
    next.style.display=step===2?'none':'inline-flex';submit.style.display=step===2?'inline-flex':'none';
    if(focus) title.focus();
  };
  const validate=(n)=>{
    for(const id of ids[n]){
      const el=document.getElementById(id);
      if(id==='story') el.setCustomValidity(el.value.trim().length<12?'Напишите хотя бы 12 символов истории.':'');
      if(id==='name') el.setCustomValidity(el.value && !el.value.trim()?'Укажите имя.':'');
      if(!el.checkValidity()){el.reportValidity();return false;}
    }return true;
  };
  next.addEventListener('click',()=>{if(validate(step)) show(Math.min(step+1,2));});
  back.addEventListener('click',()=>show(Math.max(step-1,0)));
  form.addEventListener('submit',e=>{
    e.preventDefault();for(let i=0;i<3;i++){if(!validate(i)){show(i,false);return;}}
    const value=id=>document.getElementById(id).value.trim();
    const lines=[['Для кого',value('name')],['Повод',value('occasion')],['История',value('story')],['Настроение',value('mood')],['Стиль',value('genre')],['Вокал',value('voice')],['От кого',value('from')]];
    const out=document.querySelector('#idea-summary');out.replaceChildren();
    for(const [label,text] of lines){if(!text)continue;const div=document.createElement('p');const b=document.createElement('strong');b.textContent=label+': ';div.append(b,document.createTextNode(text));out.append(div);}
    form.hidden=true;document.querySelector('.wizard-header').hidden=true;document.querySelector('.wizard-track').hidden=true;title.hidden=true;
    document.querySelector('#created').classList.remove('hidden');document.querySelector('#created').scrollIntoView({behavior:'smooth',block:'center'});
  });
  document.querySelector('#idea-restart').addEventListener('click',()=>{
    form.hidden=false;document.querySelector('.wizard-header').hidden=false;document.querySelector('.wizard-track').hidden=false;title.hidden=false;
    document.querySelector('#created').classList.add('hidden');show(0);document.querySelector('#order').scrollIntoView({behavior:'smooth'});
  });
  form.addEventListener('input',e=>{e.target.setCustomValidity?.('');});
  document.querySelectorAll('.example-request').forEach(button=>button.addEventListener('click',()=>{
    const desc=button.dataset.example.toLowerCase();const candidates=[['поп','Поп'],['хип-хоп','Рэп'],['баллад','Баллада'],['акустич','Акустика']];
    const target=candidates.find(([key])=>desc.includes(key));if(target) document.querySelector('#genre').value=target[1];show(0,false);
    document.querySelector('#order').scrollIntoView({behavior:'smooth'});
  }));
  show(0,false);
})();