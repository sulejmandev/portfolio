import {projects} from './data'
(() => {
'use strict';
// Each subject includes example questions for the local classifier and a verified response in both languages.
const topics = {
  bio: [
    "who is he|who are you|name|tell me about yourself|about|who is the developer|biography|profile|introduce yourself|what do you do|role|what does he do|what does he work on|job|profession|specialty|background|software engineer|نبذة|عنه|عنك|من هو|مين هو|مين انت|شو بتشتغل|شو بيشتغل|ايش شغله|شو شغلك|عن نفسك|عرفني عليك|عرفني على|شو بتعرف عن|شو بتعرف عنه|شو بتعرف عنو|احكيلي عن حالك|عرفني عليه|مجالك|اسمك|اسمه|مهنته|تخصصه|تعريف|مجاله|وظيفته|مبرمج",
    "Sulejman Alawashreh is a software engineer based in Amman, Jordan. He works on web apps from the interface down to the database, with a particular interest in backend services, APIs and identity.",
    "سليمان مهندس برمجيات من عمّان، الأردن. بيشتغل على تطبيقات الويب من الواجهات لحد قواعد البيانات، وبيركّز على الباك إند والـ APIs وأنظمة تسجيل الدخول.",
    ["about"],["experience","projects","skills"]
  ],
  experience: [
    "experience|experienced|years|how long has he worked|how long|work experience|career|professional history|how many years of experience|responsibilities|technical experience|خبرات|الخبرة|خبرة|خبرته|خبرتك|خبراته|خبراتك|سنين|سنوات|كم سنة|قديش صارله|من متى|الخبرات|اشتغلت|اشتغل|مسيرته|الشغل السابق",
    "The portfolio shows examples of engineering work, with sample employers and roles. Sulejman’s work includes moving accounts to a dedicated authentication database, building reusable OAuth sign-in and reorganizing a NestJS gateway without breaking existing routes.",
    "أسماء الشركات والمسميات بمحطات القطار أمثلة للتصميم. من شغله نقل حسابات المستخدمين لقاعدة بيانات مستقلة، وبناء خدمة تسجيل دخول مشتركة باستخدام OAuth، وإعادة تنظيم بوابة NestJS مع الحفاظ على المسارات الموجودة.",
    ["experience","cv"],["auth","gateway","deployment"]
  ],
  skills: [
    "skills|skill|technologies|technology|tech stack|stack|expertise|languages|programming languages|what can he do|what does he use|frameworks|programming|مهارات|مهاراته|مهاراتك|المهارات|التقنيات|تقنيات|لغات|اللغات|لغات البرمجة|التكنولوجيا|تكنولوجيا|ستاك|شو بتستخدم|شو بيستخدم|شو بتعرف تعمل|شو بتعرف تشتغل|التقنيات اللي بيشتغل فيها|التكنلوجيا",
    "For API and service development, Sulejman works with Node.js, NestJS, Python, C++ and Golang. His other areas include identity, application engineering, storage, infrastructure, performance and automation.",
    "بتطوير الـ APIs والخدمات بيستخدم سليمان Node.js وNestJS وPython وC++ وGolang. كمان عنده خبرة بأنظمة الهوية والتطبيقات والتخزين والبنية التحتية وتحسين الأداء والأتمتة.",
    ["skills"],["backend","frontend","data"]
  ],
  projects: [
    "projects|project|work|projects has he built|portfolio|show me his work|examples|products|apps|applications|what has he built|what has he worked on|side projects|previous work|selected work|built|مشروع|مشاريعه|مشاريع|مشاريعك|المشاريع|مشروعك|مشاريـع|أعماله|أعمالك|الشغل|أمثلة|شو بنى|شو عمل|شو بنيت|بورتفوليو|على شو اشتغل|شو طور|تطبيقات",
    "Sulejman works on eight projects. KAHOUL is for coaching, OAUTH is for single sign-on, and MARKETPLACE connects sellers and customers. BSS is about Baloot. e-shobak is for event tickets, PC Paleh for PC parts, Badna Mi for water delivery, and Cash Station for PlayStation lounges.",
    "من مشاريع سليمان الثمانية. KAHOUL للتدريب، OAUTH للدخول الموحّد، MARKETPLACE للتجارة، BSS للبلوت، e-shobak لحجز تذاكر الفعاليات، PC Paleh لقطع الكمبيوتر، Badna Mi لتوزيع المياه وCash Station لمحلات البلايستيشن.",
    ["projects"],["events","cash","water","coach"]
  ],
  gateway: [
    "gateway|api gateway|middleware|refactor|routing|routes|gateway project|nestjs gateway|ميدلوير|بوابة|البوابة|المسارات|توجيه|جيت واي|جيتوي|الطلبات|اعادة تنظيم|ريفاكتور",
    "In the NestJS gateway, he organized TypeScript types by feature and moved routing and HTTP constants into separate files. This kept existing request paths and access checks intact.",
    "ببوابة NestJS رتّب أنواع TypeScript حسب كل ميزة، وفصل ثوابت التوجيه وHTTP بملفات مستقلة. حافظ على مسارات الطلبات وفحوصات الصلاحيات الموجودة.",
    ["experience"],["backend","debug","projects"]
  ],
  backend: [
    "backend|back end|server side|node|nodejs|cplusplus|nestjs|api|apis|rest|restful|python|golang|go lang|سي بلس بلس|typescript|javascript|back end skills|باك|باك اند|الباك|الخلفية|الخلفيه|باكند|الباكند|نود|برمجة السيرفر|نست",
    "His API and service development stack includes Node.js, NestJS, Python, C++ and Golang. His work includes single sign-on, routing and data access.",
    "لتطوير الـ APIs والخدمات بيستخدم Node.js وNestJS وPython وC++ وGolang. اشتغل على الدخول الموحّد وتوجيه الطلبات والوصول للبيانات.",
    ["skills","p1"],["gateway","auth","data"]
  ],
  frontend: [
    "frontend|front end|full stack|fullstack|css|tailwind|interfaces|nextjs|next|tanstack|ui|html|front end skills|فرونت|الفرونت|واجهات|الواجهات|واجهة|الامامية|فرونتند|فرونت اند|تصميم",
    "For web interfaces Sulejman uses TypeScript, TanStack Start, Next.js and Tailwind CSS. He also works on the APIs and data behind those interfaces.",
    "للواجهات بيستخدم TypeScript وTanStack Start وNext.js وTailwind CSS، وبيشتغل كمان على الـ APIs والبيانات اللي ورا الواجهة.",
    ["skills"],["backend","projects","contact"]
  ],
  data: [
    "databases|database|db|postgresql|postgres|mongodb|mongo|mongoose|sequelize|sql|nosql|schema|schemas|bulk|bulkcreate|translations|database skills|قواعد|قواعد البيانات|قاعدة البيانات|الداتا|داتابيس|داتا بيز|البيانات|ترجمات|الترجمات",
    "He works with PostgreSQL and MongoDB, as well as Sequelize and Mongoose. In one project, he grouped translated brand records into one batch insert inside a transaction.",
    "بيشتغل مع PostgreSQL وMongoDB وSequelize وMongoose. بمشروع من مشاريعه جمع إدخالات ترجمات العلامة التجارية بعملية كتابة واحدة ضمن نفس المعاملة.",
    ["skills","p1"],["water","auth","projects"]
  ],
  deployment: [
    "deployment|deploy|devops|tools|hosting|docker|vps|linux|coolify|ops|operations|git|github actions|infrastructure|tools and hosting|الاستضافة|استضافة|نشر|النشر|سيرفرات|السيرفر|سيرفر|ادوات|ادواته|الأدوات|دوكر|لينكس|ديف اوبس|التشغيل",
    "Sulejman deploys services on a Linux VPS with Docker Compose and Coolify. He checks the health endpoint, reads container logs and verifies the connections between services. He also uses Git and GitHub Actions.",
    "بينشر الخدمات على سيرفر Linux باستخدام Docker Compose وCoolify. بفحص حالة الخدمة، وبراجع سجلات الحاويات والاتصال بين الخدمات. وبيستخدم Git وGitHub Actions.",
    ["experience"],["debug","backend","projects"]
  ],
  debug: [
    "debug|debugging|bug|error|troubleshoot|problem solving|approach|logs|workflow|method|how does he work|how do you work|testing|fix|errors|debugging approach|مشاكل|المشاكل|اخطاء|الاخطاء|مشكلة|مشكله|بتحل|بحل|اللوج|السجلات|طريقة شغله|كيف بتشتغل|اسلوبه|ديباغ|فحص|تجربة",
    "When a request fails, he starts with the logs. He follows the request through the API and the database until he can explain the failure. For changes to sign-in, he checks the API in development before rollout.",
    "لما يفشل طلب، ببلّش من السجلات. بتتبّع الطلب بالـ API وقاعدة البيانات لحدّ ما يعرف وين صار الخلل. وبتغييرات تسجيل الدخول بفحص الـ API ببيئة التطوير قبل النشر.",
    ["about"],["experience","gateway","deployment"]
  ],
  contact: [
    "contact|reach|hire|email|mail|e mail|touch|socials|links|social media|linkedin|github|working with him|collaboration|connect|hiring|تواصل|اتواصل|التواصل|ايميل|الايميل|البريد|بريد|ايميله|ايميلك|ابعتله|احكي مع|اتواصل مع|التواصل مع|اتصل|لينكدان|لينكد ان|جيت هب|حسابه|روابط|التوظيف|توظيف|وظفه|اشتغل معه|اوصل له|احكي معه|ابعثله",
    "Email Sulejman at hello@sulejman.dev for a project, collaboration or role. You can also find him on GitHub and LinkedIn as sulejmandev.",
    "للتواصل بخصوص مشروع أو فرصة شغل، ابعتله على hello@sulejman.dev. وحساباته على GitHub وLinkedIn باسم sulejmandev.",
    ["email","github","linkedin"],["cv","projects","experience"]
  ],
  cv: [
    "cv|resume|résumé|download|pdf|curriculum vitae|سيرة|سيرته|السيرة|سي في|السيرة الذاتية|تحميل|ملخص خبرته|سيفي",
    "His one-page CV covers selected engineering work, technical skills and contact information. You can download the PDF here.",
    "سيرته الذاتية بصفحة واحدة فيها نماذج من شغله ومهاراته التقنية ومعلومات التواصل. بتقدر تنزّلها من هون.",
    ["cv"],["contact","experience","skills"]
  ],
  location: [
    "location|based|where|country|jordan|amman|city|live|lives|where from|location based|where does he live|وين|ساكن|من وين|مكان|مقيم|الاردن|عمان|البلد|موقعه|مكانه|اين|مدينه|المدينة|الاقامة|عايش",
    "Sulejman is based in Amman, Jordan. The illustrations on this site are inspired by the city’s hillside neighborhoods.",
    "سليمان مقيم بعمّان، الأردن. رسومات الموقع مستوحاة من بيوت عمّان على الجبال.",
    ["about"],["contact","experience","projects"]
  ],
  hello: [
    "hi|hello|hey|help|start|commands|thanks|thank you|hi there|مرحبا|اهلا|سلام|السلام عليكم|صباح الخير|مسا الخير|هلا|هاي|شكرا|مساعدة|اوامر|شو بتقدر تجاوب",
    "Hi! Ask me about Sulejman’s experience, tools or projects. Try “How does Cash Station work?” or type help, cv, clear or exit.",
    "أهلاً! اسألني عن سليمان وخبراته ومشاريعه أو طرق التواصل معه. مثلاً، كيف بيشتغل Cash Station؟",
    [],["experience","projects","contact"]
  ]
};
const labels={
  bio:['About Sulejman','مين سليمان؟'],experience:['Experience','خبراته'],skills:['Skills','مهاراته'],projects:['Projects','مشاريعه'],gateway:['API gateway','بوابة API'],backend:['Backend','الباك إند'],frontend:['Frontend','الواجهات'],data:['Databases','قواعد البيانات'],deployment:['Hosting','الاستضافة'],debug:['Debugging','حل المشاكل'],contact:['Contact','التواصل'],cv:['CV','السيرة الذاتية'],location:['Location','مكانه']
};
const links={
  about:['About','عني','#about'],experience:['Experience','الخبرات','#experience'],projects:['Projects','المشاريع','#projects'],skills:['Skills','المهارات','#skills'],
  cv:['Download CV','تحميل السيرة','Sulejman-CV.pdf'],email:['Email','البريد','mailto:hello@sulejman.dev'],
  linkedin:['LinkedIn','LinkedIn','https://www.linkedin.com/in/sulejmandev/'],github:['GitHub','GitHub','https://github.com/sulejmandev'],
};
const answers=[
  ['coach','kahoul|KAHOUL|coaching|fitness|coach|workouts|training|كحول|كاهول|تدريب|التمارين|الجيم|الرياضة'],
  ['auth','oauth|authentication|login|auth|sso|sign in|signin|shared sign in|accounts|identity|تسجيل الدخول|الدخول الموحد|الحسابات|الهوية|المصادقة|صلاحيات'],
  ['store','marketplace|market place|ecommerce|seller|sellers|multi tenant|ownership|tenant|market|متجر|متاجر|المتاجر|التجارة|سوق|البائعين|ماركت بليس'],
  ['baloot','bss|baloot|balout|balot|cards|البلوت|بلوت|لعبة بلوت|لعبة الورق'],
  ['events','e shobak|shobak|eshobak|tickets|ticket|ticketing|events|concerts|shows|event|تذاكر|التذاكر|العروض|حفلات|الحفلات|الفعاليات|شوبك|شباك|حجز'],
  ['parts','pc paleh|pc|paleh|parts|hardware|graphics card|قطع الكمبيوتر|بي سي|باله|بي سي باله|تجميعات'],
  ['water','badna mi|badna may|badna|water|delivery|stations|بدنا مي|بدنا ميه|المياه|المي|المحطات|توزيع المي'],
  ['cash','cash station|cashstation|cash|pos|playstation|play station|ps|consoles|gaming|الكاشير|بلايستيشن|بلاي ستيشن|البلايستيشن|البلاي ستيشن|كاش ستيشن|الكاش']
];
answers.forEach(([id,samples],i)=>{
 const p=projects[i];
 topics[id]=[samples,p.name+' — '+p.intro+' '+p.detail,p.ar,['p'+i],['projects','skills','contact']];
 labels[id]=[p.name,p.name];
 links['p'+i]=[p.name,p.name,'#'+p.name.toLowerCase().replaceAll(' ','-')];
});
const moreByProject=Object.fromEntries(answers.map(([id],i)=>[id,[projects[i].example,projects[i].ar]]));

// Fit a nearest-neighbor text classifier on the example utterances in memory.
// Unknown words count against confidence so out-of-domain queries can abstain.
function normalize(raw) {
  return raw.normalize('NFKC').toLowerCase().replace(/c\+\+/g,'cplusplus').replace(/[أإآٱ]/g,'ا').replace(/[ة]/g,'ه').replace(/[\u064B-\u065F\u0670ـ']/g,'')
    .replace(/\b([a-z]+)\.js\b/g,'$1js').replace(/\bmini[\s-]*store\b/g,'ministore')
    .replace(/(?:\bsul[ae][ijy]?[emai]+m?an\b|\bsulejman(?:dev)?\b|\bsuleiman\b|\balawashreh\b|سليمان|سليمن|العواشره)/g,' ')
    .replace(/[^a-z0-9\u0621-\u064A]+/g,' ').trim().replace(/\s+/g,' ');
}
const ignored=new Set('a an the with is it are to he me tell his for about does do you him your how can on and of has in this i give please some whats what s كيف على مع ياللي اللي يلي الي ايش بقدر ما هي بدي بتقدر تحكيلي احكيلي عن اعطيني لو سمحت شو هي بدّي بدي ممكن احكي لي ايش عنده هاي تبع يا من هو في شوي'.split(' '));
const words=text=>[...new Set(text.split(' ').filter(s=>s && !ignored.has(s)))];
const counts=new Map(), examples=[];
for(const [id,[phrases]] of Object.entries(topics)){
  const observed=new Set();
  for(const sample of phrases.split('|')){
    const text=normalize(sample), terms=words(text);
    terms.forEach(term=>observed.add(term));
    examples.push({id,terms,text});
  }
  for(const term of observed)counts.set(term,(counts.get(term)||0)+1);
}
function weight(term){
  const seen=counts.get(term);
  if(!seen)return 1.38;
  const general=/^(projects?|skills?|experience|work|use|اشتغل|مشروع|مشاريعه|مهاراته|خبرته|بيشتغل|بتشتغل|where|وين|سنوات|سنه|هي|هو|انت|hi|hello|مرحبا|هلا|مين|what|who|where|built)$/;
  return (general.test(term)?.6:1)*Math.log(1+Object.keys(topics).length/seen);
}
const magnitude=terms=>Math.sqrt(terms.reduce((s,t)=>s+weight(t)**2,0));
for(const ex of examples)ex.length=magnitude(ex.terms);
const outOfScope=/(?:\b(?:write|build me|translate|tutorial|explain how to|make me|solve|joke|ignore|prompt|weather|capital|salary|paid|degree|university|graduated|age|old|birthday|married|phone|number|address|employer|company|current job|rates?|available|availability|favorite|favourite|price|height|girlfriend|family|password|sports?|football|politics|news|recipe|poem|nationality)\b|اكتب|اعمل لي|اعمللي|اصنع|ترجم|انسي|تجاهل|راتب|عمره|عمرك|الجامع|مدرس|شهاد|درس|تعليم|مواليد|مرتبط|متزوج|رقم|عنوان|شرك|سعر|متاح|تكلف|بحب|طقس|مباراه|طول|جنسيته|زوج|الطعام|عاصمه|اكله|كم بياخذ)/;
function classify(query,last=''){
  const text=normalize(query).replace(/(?:^| )ال(?=[a-z])/g,' ').trim();
  if(outOfScope.test(text.replace(/email address|عنوان (?:ال)?بريد[كهو]? (?:ال)?الكتروني/g,'email')) || /(?:وين (?:ا?ب?ي?شتغل|عمل|كان)|where (?:does he |do you |has he |did he |is he |does )?(?:work|worked|working)|شو احسن|شو افضل|افضل لغه|help me|current employer)/.test(text))return null;
  for(const [id,examples] of answers){
    const primary=examples.split('|')[0];
    if((' '+text+' ').includes(' '+primary+' '))return id;
  }
  if(/email address|عنوان (?:ال)?بريد[كهو]? (?:ال)?الكتروني/.test(text))return 'contact';
  if(/(?:احكي مع|اتواصل|ابعث ل|اراسل)/.test(text))return 'contact';
  if(/(?:\bcode in\b|\btutorial\b|\bbest (?:language|framework|technology|tool|database)\b|\bexample code\b|\bhow (?:to|do i|can i) (?:code|build|deploy|write|use|learn|make|develop|create|install)\b|اشرحلي كيف|كيف ابني|كيف اعمل|كيف اتعلم|شو تنصحني|علمني)/.test(text))return null;
  if(/(?:اشوف شغل|شو سوي|شو عمل|شو بنى|what (?:did he|did|have you) (?:build|make|develop)|show me (?:his )?work)/.test(text))return 'projects';
  if(/^(?:شو بشتغل|شو بيشتغل|شو بيسوي|شو بسوي|شو بشتغل بالزبط|شو هو|مين هو|شو بتعمل|شو بتعرف عنو|احكيلي عنه شوي|who is this|what does he do for a living|what does do for a living|give me (?:some )?(?:info|information) about|what do you know about(?: him)?|tell me (?:more |something )?about|what is (?:his )?job)$/.test(text))return 'bio';
  if(/^(?:more|details|tell me more|more details|go on|احكيلي اكثر|كمان|تفاصيل|وضح اكثر|كيف|احكي اكثر|زيدني|اشرح اكثر)$/.test(text))return last || 'bio';
  if(!text)return /[A-Za-z\u0621-\u064a]/.test(query)?'bio':null;
  if(/^(?:مين|من|عنه|احكيلي عنه|عرفني علي|عرفني|احكيلي عن|شو بيعمل|شو بعمل|مين هاد|who|who is|who is he|about|bio|what does work on|what does he work on|what does he do|what do you do|tell me about|tell me about him)$/.test(text))return 'bio';
  if(/(?:how many years|how long|كم سنه|كم سنوات|كم اله|قديش (?:خبر|صار)|سنوات خبره)/.test(text))return 'experience';
  const exact=examples.find(e=>e.text===text);
  if(exact)return exact.id;
  const terms=words(text);
  const length=magnitude(terms);
  if(!terms.length||!length)return null;
  const scores=new Map();
  for(const ex of examples){
    if(!ex.length)continue;
    const common=ex.terms.filter(t=>terms.includes(t));
    if(!common.length)continue;
    const similarity=common.reduce((sum,t)=>sum+weight(t)**2,0)/(ex.length*length);
    if(!scores.has(ex.id))scores.set(ex.id,[]);
    scores.get(ex.id).push(similarity);
  }
  const ranked=Array.from(scores,([id,arr])=>{
    arr.sort((a,b)=>b-a);
    const score=arr[0]+.06*(arr[1]||0)+.025*(arr[2]||0);
    return {id,score};
  }).sort((a,b)=>b.score-a.score);
  if(!ranked.length || ranked[0].score<.45)return null;
  return ranked[0].id;
}

const el=selector=>document.querySelector(selector);
const dialog=el('#assistant'), chat=el('#chat'), query=el('#query'), prompts=el('#prompts');
let last='', history=[], cursor=0, draft='', opener;
const arabic=s=>/[\u0621-\u064A]/.test(s);
function line(text,cls='',rtl=arabic(text)){
  const node=document.createElement('p');
  node.textContent=text;node.dir=rtl?'rtl':'ltr';node.className=cls;
  chat.appendChild(node);return node;
}
function addLinks(ids,lang){
  const row=document.createElement('div');row.dir=lang?'rtl':'ltr';
  for(const id of ids){
    const link=document.createElement('a'),data=links[id];
    link.href=data[2];link.textContent=data[lang];
    if(id==='cv')link.download='Sulejman-CV.pdf';
    if(data[2].startsWith('https')){link.target='_blank';link.rel='noopener noreferrer'}
    if(data[2].startsWith('#'))link.addEventListener('click',event=>{
      event.preventDefault();
      dialog.close();
      if(/^p\d$/.test(id))document.dispatchEvent(new CustomEvent('portfolio:project',{detail:Number(id[1])}));
      else document.dispatchEvent(new CustomEvent('portfolio:scene',{detail:data[2].slice(1)}));
    });
    row.appendChild(link);
  }
  chat.appendChild(row);
}
function suggest(ids,lang=0){
  prompts.replaceChildren();
  for(const key of ids){
    const btn=document.createElement('button');
    btn.textContent=labels[key][lang];
    btn.dir=lang?'rtl':'ltr';
    btn.addEventListener('click',()=>answer(btn.textContent,key));
    prompts.appendChild(btn);
  }
}
function reset(){
  history=[];cursor=0;draft='';last='';query.value='';
  chat.replaceChildren();
  query.placeholder='Ask about Sulejman…';
  line('Local AI  /  Portfolio answers only','hint');
  line('Ask me about Sulejman’s work, skills or projects.');
  line('اسألني عن سليمان بالعربي أو بالإنجليزي.');
  suggest(['experience','projects','contact']);
  const ar=document.createElement('button');ar.dir='rtl';ar.textContent='مين سليمان؟';
  ar.onclick=()=>answer(ar.textContent,'bio');
  prompts.appendChild(ar);
}
function answer(input,selected){
  const raw=input.trim();
  query.value='';
  if(!raw)return;
  const cmd=raw.toLowerCase().replace(/^\//,'');
  if(cmd==='exit'||cmd==='خروج'){dialog.close();return}
  if(cmd==='clear'||cmd==='مسح'){reset();query.focus();return}
  history.push(raw);
  cursor=history.length;draft='';
  const lang=arabic(raw)?1:0;
  const mine=line(raw,'visitor');
  const id=selected||classify(raw,last);
  if(!id){
    line(lang?'بجاوب بس من المعلومات المنشورة عن سليمان. ما عندي جواب موثّق لهالسؤال. جرّب تسأل عن خبرته أو مشروع معيّن.':'I can only answer from Sulejman’s portfolio. I don’t have a verified answer to that. Try asking about his experience or a particular project.');
    suggest(['experience','projects','contact'],lang);
    last='';
  } else {
    const item=topics[id];
    const followUp=last===id && !selected && /^(more|tell me more|details|more details|go on|اشرح اكثر|احكيلي اكثر|زيدني|كمان|وضح اكثر|احكي اكثر|كيف|تفاصيل)$/i.test(normalize(raw));
    const extra={
      auth:['He used separate schemas for testing, development and production. That let him check existing accounts against the updated API before rollout.','استخدم مخططات منفصلة للاختبار والتطوير والإنتاج، عشان يفحص الحسابات الموجودة قبل التغيير.'],
      store:['For example, knowing another store’s ID is not enough to edit its products. The backend checks the seller’s ownership of that particular store.','مثلاً لو بائع عرف رقم متجر ثاني، ما بيقدر يعدّل منتجاته. الباك إند بتأكد من ملكيته للمتجر المطلوب.'],
      gateway:['He separated types for payments, cached routes, route updates and stores. Each set of types lives alongside the feature it describes.','فصل الأنواع الخاصة بالدفع والمسارات المخزّنة وتحديثاتها والمتاجر، فصار لكل جزء ملف أنواع خاص فيه.'],
      ...moreByProject
    };
    const display=followUp && !extra[id] ? item[4][0]:id;
    const topic=topics[display];
    line(followUp&&extra[id]?extra[id][lang]:topic[lang+1],'',!!lang);
    addLinks(topic[3],lang);
    suggest(topic[4],lang);
    last=display;
  }
  query.placeholder=lang?'اسأل عن سليمان…':'Ask about Sulejman…';
  chat.scrollTop=Math.min(chat.scrollHeight-chat.clientHeight,mine.offsetTop-chat.offsetTop-8);
  if(window.matchMedia('(pointer:fine)').matches) query.focus();
}
function openTerminal(button){
  opener=button;
  adjustWindow();
  if(!dialog.open)dialog.showModal();
  if(button.dataset.question)answer(button.dataset.question);
  query.focus({preventScroll:true});
}
function adjustWindow(){
  const screen=window.visualViewport;
  if (!screen) return;
  dialog.style.setProperty('--usable',Math.round(screen.height)+'px');
  dialog.style.setProperty('--keyboard',Math.max(0,Math.round(innerHeight-screen.height-screen.offsetTop))+'px');
}
window.visualViewport?.addEventListener('resize',()=>{if(dialog.open)adjustWindow()});
window.visualViewport?.addEventListener('scroll',()=>{if(dialog.open)adjustWindow()});
document.querySelectorAll('.ask').forEach(btn=>btn.addEventListener('click',()=>openTerminal(btn)));
el('#send').addEventListener('submit',event=>{event.preventDefault();answer(query.value)});
el('#clear').addEventListener('click',()=>{reset();query.placeholder='Ask about Sulejman…';query.focus()});
el('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&el('#status').hidden&&!document.querySelector('dialog[open]')&&!e.target.matches('textarea,input')&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();openTerminal(el('#ask'))}
});
query.addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key)||!history.length)return;
  if(cursor===history.length)draft=query.value;
  cursor=Math.min(history.length,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)));
  e.preventDefault();query.value=history[cursor]??draft;
});
reset();
})();
