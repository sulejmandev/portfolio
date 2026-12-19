// Replace these fictional employers and role labels with verified employment history.
// Remove sample: true on each confirmed entry. Leave period empty to omit dates.
export const stations = [
  { company:'Cedar Byte', role:'Software Engineer', period:'', sample:true,
    area:'Identity systems', summary:'I moved user accounts into a dedicated authentication database so multiple applications could use one sign-in service.' },
  { company:'Olive Circuit', role:'Backend Developer', period:'', sample:true,
    area:'Commerce', summary:'I designed the ownership checks that keep one seller from changing another seller’s catalog.' },
  { company:'Stone Arch Labs', role:'API Developer', period:'', sample:true,
    area:'Service architecture', summary:'I reorganized the NestJS gateway by feature. Existing clients kept their routes and access checks.' },
  { company:'Juniper Stack', role:'Software Engineer', period:'', sample:true,
    area:'Data systems', summary:'I replaced separate writes for brand translations with one batch inside the existing database transaction.' },
  { company:'Hilltop Compute', role:'Software Engineer', period:'', sample:true,
    area:'Deployment', summary:'On my own Linux server, I deploy services with Docker Compose and Coolify, then check their logs, connections and health endpoints.' }
];
export const projects = [
  {name:'KAHOUL',type:'Online coaching platform',kind:'Coaching studio',
   intro:'A workspace for coaches to plan training and for athletes to follow it.',
   detail:'A program breaks down into weeks, training days, rounds and individual exercises. Coaches can assign a published plan while the head coach manages changes to the program.',
   action:'Follow a program',example:'A trainee opens the assigned week, selects a day and follows the exercises in each round.',
   ar:'منصّة تدريب أونلاين بتنظّم البرامج لأسابيع وأيام وجولات وتمارين. المدرّب بقدر يعيّن برنامج لمتدرّب، وتعديل البرنامج من صلاحيات المدرّب الرئيسي.'},
  {name:'OAUTH',type:'Single sign-on',kind:'Identity office',
   intro:'One sign-in service for multiple applications.',
   detail:'I separated identity from the original application and migrated user records into an authentication database. Each application can integrate with the same sign-in service.',
   action:'Trace a sign-in',example:'An app redirects the user to sign in. Once the service verifies the account, the app can establish its own session.',
   ar:'خدمة دخول موحّد بتسمح لأكثر من تطبيق يستخدموا حساب واحد. سليمان فصل بيانات الهوية عن التطبيق الأساسي ونقل الحسابات لقاعدة بيانات مخصّصة للمصادقة.'},
  {name:'MARKETPLACE',type:'Multi-vendor commerce',kind:'Market hall',
   intro:'Independent seller catalogs inside one shopping platform.',
   detail:'Sellers manage their products while customers browse storefronts. The platform checks store ownership before accepting an update.',
   action:'Trace a listing',example:'First the gateway checks the session. Next the service checks whether the seller owns that store. Only then can the product be saved.',
   ar:'منصّة تجارة بتجمع أكثر من بائع، وكل بائع إله متجر ومنتجاته. قبل أي تعديل بتتحقّق المنصّة من صلاحية البائع وملكيته للمتجر.'},
  {name:'BSS',type:'Baloot',kind:'Card room',
   intro:'A digital table for the four-player card game Baloot.',
   detail:'Two pairs sit opposite one another around the table. The project brings the shared experience of a Baloot round to a digital setting.',
   action:'About the table',example:'In Baloot, the two players facing one another are partners. Every round depends on how the two hands work together.',
   ar:'مشروع للعبة البلوت على طاولة رقمية لأربعة لاعبين. كل لاعبين قبال بعض بيشكّلوا فريق.'},
  {name:'e-shobak',type:'Event discovery & ticketing',kind:'Box office',
   intro:'A platform for discovering live events and booking tickets online.',
   detail:'A visitor can explore upcoming shows, check when and where an event takes place, and choose tickets for the performance they want to attend.',
   action:'Follow a booking',example:'A concert catches your eye. Open the event, check the venue and date, then select your tickets and complete the booking.',
   ar:'منصّة لاكتشاف الفعاليات والعروض وحجز تذاكرها أونلاين. الزائر بقدر يستعرض الفعاليات، يشوف موعد العرض ومكانه، ويختار التذاكر ويحجزها.'},
  {name:'PC Paleh',type:'PC parts marketplace',kind:'Hardware store',
   intro:'A marketplace dedicated to buying and selling PC components.',
   detail:'The focus is the individual part. Someone upgrading a computer can look for the component they need without shopping for a complete build.',
   action:'Example listing',example:'A graphics card can have its own listing with a model and asking price. A buyer can consider that component on its own.',
   ar:'سوق مخصّص لبيع وشراء قطع الكمبيوتر. اللي بده يطوّر جهازه بقدر يدور على القطعة اللي محتاجها لحالها.'},
  {name:'Badna Mi',type:'Water distribution in Jordan',kind:'Water station',
   intro:'A system for water stations managing deliveries across Jordan.',
   detail:'The design connects station inventory, driver routes and customer balances. Drivers can record bottle exchanges and coupon payments on their rounds.',
   action:'Follow a delivery',example:'A driver hands over a full bottle, takes back the empty one and logs a coupon. The station can reconcile both bottles and payment.',
   ar:'نظام لمحطات توزيع المياه بالأردن. بربط المخزون مع جولات السائقين وحسابات الزبائن، وبيتابع تبديل العبوات ودفعات الكوبونات.'},
  {name:'Cash Station',type:'PlayStation lounge management',kind:'Gaming lounge',
   intro:'A point-of-sale system with console controls for PlayStation lounges in Jordan.',
   detail:'The person at the counter can manage the PlayStation consoles alongside the register. A gaming session and its payment are handled from one place.',
   action:'At the counter',example:'A customer picks a station. The operator controls the console from the desk and handles payment at the same POS.',
   ar:'نظام كاشير لمحلات البلايستيشن بالأردن. الموظف بقدر يدير نقطة البيع ويتحكّم بأجهزة الـ PlayStation من نفس المكان.'}
];
export const skills: [string,string,string,string,number|null,string?][] = [
  ['Architecture','System Architecture','Microservices, Multi-Tenancy, API Gateway','I define which service owns each part of a request and where a seller’s permissions are checked.',2],
  ['Identity','Identity & Access Management','OAuth, SSO, JWT, RBAC','I separate account verification from application permissions so several apps can share sign-in.',1],
  ['Applications','Application Engineering','TypeScript, React, Next.js, TanStack','I turn nested data into interfaces that let a coach move from a full training week down to one exercise.',0],
  ['APIs','API & Service Development','Node.js, NestJS, Python, C++, Golang','I build service boundaries around real operations, from opening a session to checking access to a shared account.',1],
  ['Data','Data Engineering & Storage','PostgreSQL, MongoDB, Redis, MinIO','I model connected records so a delivery, a returned bottle and a payment stay traceable.',6],
  ['Infrastructure','Infrastructure & Deployment','Docker, Linux, Coolify, CI/CD','I run containerized services, verify their health endpoints and check connections between them.',null,'Self-hosted services'],
  ['Reliability','Performance & Reliability','Caching, Logging, Error Handling, Optimization','I follow a failing request through the logs and reduce repeated database work when the same records can be saved together.',2],
  ['Automation','AI Integration & Automation','AI APIs, Automated Workflows, AI Agents','I connect assistants to focused tasks. The portfolio terminal classifies a question locally and looks up an answer in a limited set of facts.',null,'Portfolio terminal']
];
export const about = [
  ['Window','Amman, Jordan','I’m Sulejman Alawashreh, a software engineer based in Amman. The hills outside this window are where this story starts.'],
  ['Monitor','Behind the screen','I build web applications from the interface down to the database. I especially enjoy designing APIs and sign-in systems.'],
  ['Headphones','Finding the fault','When a request fails, I start with the logs and follow it through the service and the database until I know where it broke.'],
  ['Coffee','After hours','I run services on my own Linux server. It’s where I work with Docker, deployment and backups outside the editor.']
];
