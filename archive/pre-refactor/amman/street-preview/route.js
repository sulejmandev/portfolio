import {node,palm,drafting,ICE,MIST,FIRE,DIM,edge} from './block.js'
import {training} from './training.js'
import {market} from './market.js'
import {night} from './night.js'
import {interior} from './fronts.js'
import {streetExit} from './irbid.js'

// [camera stop, surface id, optional destination and accessible label]
export const actionSteps=[
  [7.66,'workout'],[8.06,'workout'],[9.45,'account'],[10.76,'catalog'],
  [11.15,'catalog'],[11.43,'catalog',11.15,'Switch to pottery'],
  [12.25,'part'],[13.88,'register'],[14.34,'register'],[16.05,'table']
]

export const chapters=[
  [0,'brain','From the brain'],[2,'e-shobak','e-shobak'],[4.93,'badna-mi','Badna Mi'],
  [7.66,'kahoul','KAHOUL'],[9.45,'oauth','OAUTH'],[10.76,'marketplace','Marketplace'],
  [12.25,'pc-paleh','PC Paleh'],[13.88,'cash-station','Cash Station'],[15.6,'bss','BSS']
]

export const later=[
  [7.12,'The athlete','KAHOUL','Calisthenics','An athlete heads to the bars for tonight’s workout.','Reach the gym'],
  [7.66,'Training studio','KAHOUL','Calisthenics coaching','A coach assigns a week of bodyweight training.','See the plan'],
  [8.06,'Training plan','KAHOUL','Week 02 · Training plan','The athlete selects a day from the assigned program.','Open day 02'],
  [8.54,'Training day','KAHOUL','Day 02 · Bar skills','The first round combines pull-ups, muscle-ups and dips.','Visit the plaza'],
  [9.45,'Library','OAUTH','Single sign-on · Demo','One library account can open a second app.','Open audio app'],
  [9.95,'Audio library','OAUTH','Shared identity · Demo','Same account, new session. Each app sets its own permissions.','Visit the market'],
  [10.76,'The souq','Marketplace','Multi-vendor commerce','Two sellers share one marketplace. Each manages a separate catalog.','Browse pottery'],
  [11.15,'Pottery','Marketplace','Pottery · Demo','The potter lists ceramic mugs and handmade bowls.','Switch seller'],
  [11.43,'Textiles','Marketplace','Textiles · Demo','Change storefronts to browse the weaver’s own products.','Visit PC Paleh'],
  [12.25,'Hardware workshop','PC Paleh','Computer parts marketplace','A technician shows a buyer a graphics card from a PC.','Inspect part'],
  [12.84,'The listing','PC Paleh','Component listing · Demo','The seller lists a used 12 GB graphics card for 175 JD.','Visit the lounge'],
  [13.88,'Gaming lounge','Cash Station','PlayStation lounge · Jordan','The operator starts a console session from the register.','Start station 02'],
  [14.34,'Running session','Cash Station','Station 02 · Demo','The console is live. The cashier can end the session and take payment.','End & pay'],
  [14.78,'Receipt','Cash Station','Receipt · Demo','The console stops. The register records 2 JD for 30 minutes.','Join the table'],
  [15.6,'The café','BSS','Baloot · Four players','Four friends sit down for a round of Baloot.','Look over the table'],
  [16.05,'The teams','BSS','Two teams','Partners sit opposite each other at the digital table.','Play a trick'],
  [16.62,'The trick','BSS','Baloot · One trick','Four cards make one trick. Each team combines its partners’ points.','See the street'],
  [17.55,'The street','Irbid','Selected work','Eight projects on one street.','Replay journey']
]

// Alternate blocks on the two pavements, keeping the sightline to the
// next venue open even when the camera is still inside the previous one.
export function extension(scene){
  const part=[0,1,2].map(()=>node(scene))
  const run=training(part[0]),shops=market(part[1]),last=night(part[2])
  const g=drafting(scene)
  for(const [x,s] of [[43,1],[55,-1],[62,1],[71,-1],[87,1],[93,-1],[104,1],[111,-1],[119,1],[128,-1],[140,1],[143,-1]]){
    const z=s===1?-2.24:11.53
    g.box(x,2.49,z,.085,4.98,.085,edge,MIST)
    g.box(x,4.88,z+s*.78,.14,.081,1.58,MIST,ICE)
    g.dot(x,4.81,z+s*1.46,ICE,.51)
    g.box(x,.32,z,.23,.64,.23,edge,DIM)
    g.box(x,.54,z,.24,.055,.24,FIRE,null)
  }
  for(const x of [25.2,47,57.61,77.82,89.66,105.66,117.4,138.91])palm(g,x,-2.96,x*121)
  for(const x of [24,35,58.1,66.85,72.6,98.66,104.1,121.6,135.4])palm(g,x,12.14,x*67)
  g.finish()
  return (p,t)=>{
    // Never drop a neighboring facade mid-pan. Animate only the nearby interiors.
    if(p<1.63||p>4.4){
      if(p<1.63||p>9.9)last(p,t)
      if(p<1.63||p>7)shops(p,t)
      run(p,t)
    }
  }
}

export function cameraKeys(v,narrow){
  const f=v?1:0,extra=narrow*14+f*8
  return [
    [6.57,[29.01,1.69,-1.81],[32.38,1.35,-3.41],56+extra],
    [6.69,[32.94,1.67,-2.12],[37.41,1.16,-3.13],55+extra],
    [6.78,[35.69,1.67,-2.74],[40.07,1.17,-1.91],56+extra],
    [6.89,[38.94,1.54,-2.27],[41.97,1.16,1.23],54+extra],
    [7,[38.67,1.61,2.02-f],[41.73,1.12,5.65],49+extra],
    [7.12,[38.24-f,1.58,6.89],[42.49,1.28,10.23],50+extra],
    [7.27,[40.73,1.88,9.65],[46.36,1.67,13.36],57+extra],
    [7.45,[44.32,2.64,6.48],[50.62,2.53,15.71],56+extra],
    [7.66,[48.78+f*1.36,2.42+f*.82,5.31-f*3.65],[51.94,2.47,16.82],54+extra],
    [7.85,[51.62,1.92,11.1-f],[51.69,1.95,17.78],50+extra],
    interior(52,8.06,[-.66+.91*f,1.74,3.59+2.75*f],[1.09,1.826,-1.94],46+extra+8*narrow),
    interior(52,8.28,[.622,1.626,.12],[2.34,1.678,-2.29],48+extra),
    interior(52,8.54,[2.09,1.763,-.18+1.27*f],[2.59,1.668,-2.34],55+extra),
    // Each crossing pulls out past the awning, looks down the street,
    // then eases toward the opposite curb before inspecting the next shop.
    [8.68,[50.21,1.91,13.62],[50.59,1.73,17.68],56+extra],
    [8.82,[51.72,2.46,10.62],[57.51,2.21,14.45],62+extra],
    [8.96,[55.84,2.94,7.56],[65.26,2.31,5.05],64+extra],
    [9.1,[60.18,2.78,4.72],[67.46,2.19,-5.12],61+extra],
    [9.26,[64.86+f,2.26,.36+f*2],[68,1.92,-6.31],56+extra],
    [9.45,[68.94,1.77,-2.64+f*1.48],[67.79,1.56,-6.39],47+extra],
    [9.95,[68.58,1.75,-3.76+f*.85],[68.04,1.61,-6.42],53+extra],
    [10.08,[68.66,1.87,-2.21],[69.36,1.65,-6.21],55+extra],
    [10.24,[69.28,2.25,.85],[75.04,2.15,-4.2],62+extra],
    [10.41,[72.07,2.73,3.17],[82.2,2.31,4.68],64+extra],
    [10.58,[76.61,2.75,4.34-f*1.68],[84.03,2.4,15.37],57+extra],
    [10.76,[81.91+f,2.74,4.22-f*4],[84,2.52,15.98],50+extra+4*f],
    [10.98,[83.86,1.59,12.49],[84.11,1.32,16.11],57+extra],
    interior(84,11.15,[-.468,1.52,1.82+1.01*f],[-.03,1.38,.24],46+extra),
    interior(84,11.43,[-.22,1.51,1.696+1.05*f],[0,1.355,.24],46+extra),
    [11.55,[84.39,1.795,12.43],[84.66,1.53,15.68],54+extra],
    [11.68,[85.35,2.41,10.32],[91.16,2.21,14.01],61+extra],
    [11.8,[87.99,2.87,7.76],[98.01,2.56,5.94],64+extra],
    [11.92,[92.21,2.8,5.32+f*2.25],[99.82,2.79,-6.97],58+extra],
    [12.06,[96.88,2.67,3.225+f*3.1],[100,2.64,-7.75],53+extra],
    [12.25,[98.56,1.785,-4.36+2*f],[100,1.574,-9.21],49+extra],
    [12.54,[98.9,1.54,-6.55+f],[99.81,1.391,-9.36],50+extra],
    [12.84,[100.23,1.58,-6.89+f*1.78],[100.28,1.429,-9.08],55+extra+6*f],
    [13,[100.62,1.79,-4.46],[101.29,1.65,-8.87],58+extra],
    [13.19,[101.81,2.34,-.89],[106.55,2.15,-5.28],62+extra],
    [13.36,[104.86,2.84,2.59],[114.93,2.32,4.81],64+extra],
    [13.52,[109.94,2.83,4.71-2.45*f],[116.1,2.59,15.96],58+extra],
    [13.66,[114.18,2.69,5.59-3.18*f],[116,2.66,16.71],54+extra+3*f],
    interior(116,13.88,[-.43,1.81,4.77+f*2.26],[-.66,1.59,-2.19],54+extra),
    interior(116,14.11,[-.06,2.18,2.72+f],[-.28,1.643,-2.09],48+extra),
    interior(116,14.34,[-.01,1.789,2.275+1.056*f],[-.864,1.416,-.72],47+extra),
    interior(116,14.78,[-.59,1.55,1.689+f*.991],[-.905,1.4,.14],48+extra),
    [14.89,[116.74,1.81,12.26],[117.63,1.74,15.98],54+extra],
    [15.02,[117.69,2.54,9.54],[124.15,2.19,13.46],62+extra],
    [15.15,[120.61,2.87,6.92],[130.64,2.4,4.32],63+extra],
    [15.29,[125.14,2.81,5.54+f*1.5],[132.19,2.63,-6.98],61+extra],
    [15.4,[129.14,2.66,3.64+f*3.68],[132.05,2.48,-7.46],55+extra],
    [15.6,[129.837,1.699,-5.73+1.3*f],[132,1.024,-9.22],49+extra],
    [15.82,[129.96,2.75,-7.15+f],[132,.985,-9.22],54+extra],
    [16.05,[131.65,4.012,-8.74],[132,.902,-9.22],62+extra+14*narrow],
    [16.32,[132.62,3.72,-8.71],[132,.923,-9.22],55+extra+13*narrow],
    [16.62,[132.73,3.139,-8.315],[132,.894,-9.22],57+extra+12*narrow],
    [16.88,[134.03,2.131,-6.17],[132,1.11,-9.52],57+extra],
    [17.12,[137.42,4.85,4.72],[121.6,2.14,-3.43],61+extra],
    [17.35,[141.2,17.92,6.82],[94,4.09,-2.6],62+f*6],
    [17.55,...streetExit(v)]
  ]
}
