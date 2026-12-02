function mountPulse(root) {
 const tabs = root.querySelector('.pm-tabs'), drawing = root.querySelector('.pm-drawing');
 const form = root.querySelector('[data-quiz]'), el = key => form.querySelector(key);
 const types = {
  'Кухня':['Прямая кухня','Угловая кухня','Кухня с островом'],
  'Гостиная':['ТВ-зона','Библиотека','Система хранения'],
  'Спальня':['Встроенный шкаф','Гардеробная','Комплект вокруг кровати'],
  'Несколько помещений':['Кухня и гостиная','Гостиная и спальня','Индивидуальный комплект']
 };
 let step=0,room='',item='';
 const changes=new AbortController(), opts={signal:changes.signal};
 tabs.addEventListener('click', e=>{
  const b=e.target.closest('button');if(!b)return;
  const name=b.textContent;drawing.dataset.room=name;drawing.setAttribute('aria-label','Эскиз — '+name);
  root.querySelector('[data-caption]').textContent=name;
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab===b));
 },opts);
 function render(){
  el('[data-counter]').textContent=(step+1)+' / 3';
  el('[data-question]').textContent=['Для какого помещения?','Что хотите заказать?',room+' · '+item][step];
  el('[data-feedback]').textContent='';
  el('[data-contact]').hidden=step!==2;el('[data-back]').hidden=step===0;
  el('.pm-send').hidden=step!==2;
  const choices=step===0?Object.keys(types):step===1?[...types[room],'Нужна помощь с выбором']:[];
  el('[data-options]').replaceChildren(...choices.map(label=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.onclick=()=>{if(step===0)room=label;else item=label;step++;render();focusQuestion()};return b;
  }));
 }
 function focusQuestion(){const h=el('[data-question]');h.tabIndex=-1;h.focus({preventScroll:true})}
 el('[data-back]').addEventListener('click',()=>{if(step>0){step--;render();focusQuestion()}},opts);

 form.addEventListener('submit', event => {
  event.preventDefault();
  if (step !== 2 || !form.reportValidity()) return;
  const phone = form.elements.phone.value.trim();
  const email = form.elements.email.value.trim();
  if (!/^[+0-9(). -]{5,35}$/.test(phone) || phone.replace(/\D/g, '').length < 5) {
   el('[data-feedback]').textContent = 'Укажите тестовый телефон с минимум пятью цифрами.';
   form.elements.phone.focus();
   return;
  }
  try {
   const requests = readRequests();
   requests.unshift({room, item, phone, email, createdAt: new Date().toISOString()});
   localStorage.setItem(storageKey, JSON.stringify(requests));
  } catch {
   el('[data-feedback]').textContent = 'Хранилище браузера недоступно. Заявка не сохранена.';
   return;
  }
  form.reset();
  step = 0;
  render();
  focusQuestion();
  el('[data-feedback]').textContent = 'Тестовая заявка сохранена в этом браузере.';
 }, opts);
 render();
}

const storageKey = 'pulse-mebel-demo-requests-v1';

function readRequests() {
 const records = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
 return Array.isArray(records) ? records : [];
}

function showRequests(container) {
 const status = document.querySelector('[data-admin-status]');
 try {
  const requests = readRequests().filter(record => record && typeof record.room === 'string');
  status.textContent = requests.length ? 'Локальных заявок: ' + requests.length : 'Тестовых заявок пока нет.';
  for (const request of requests) {
   const entry = document.createElement('article');
   const title = document.createElement('h2');
   const contact = document.createElement('p');
   const date = document.createElement('p');
   title.textContent = request.room + ' · ' + request.item;
   contact.textContent = request.phone + ' · ' + request.email;
   date.textContent = new Date(request.createdAt).toLocaleString('ru-RU');
   entry.append(title, contact, date);
   container.append(entry);
  }
 } catch {
  status.textContent = 'Не удалось прочитать локальные заявки.';
 }
}

if (document.querySelector('[data-quiz]')) mountPulse(document.body);
const requests = document.querySelector('[data-requests]');
if (requests) showRequests(requests);
