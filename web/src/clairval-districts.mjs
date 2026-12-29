// South of the old fire: a market on the west bank, trades that use the
// water on the east, the orchard and the wooded ridge beyond the last ford.
// x, y are the north-west corner of the actual blocked footprint.
export const COURTS = [
  [14,36,'fours','Fournil','FORGE','Nèle, boulangère','orren',
    'Le premier pain revient au veilleur du pont.',"Ce matin il était encore chaud quand le veilleur de la nuit passée est revenu le chercher."],
  [36,38,'halles','Halle aux grains','ATELIER','Brun, peseur','bard',
    'Posez vos mesures sur la dalle claire.',"Le bois travaille avec la pluie. La pierre ne ment pas sur le poids du seigle."],
  [12,54,'relais','Relais des courriers','ARCHIVES','Avel, messager','bard',
    'Dernier départ avant la tombée de la brume.',"Une lettre pour la rive droite ? Mon frère part à pied par le pont du marché."],
  [37,57,'cierges','Maison des cires','HERBES','Célie, cirière','lys',
    'Rapportez les fonds de chandelle au comptoir.',"On les refond en une seule veilleuse pour les archives. Même les plus courts servent encore."],
  [67,35,'tisserands','Maison des tisserands','ATELIER','Soline, tisserande','mira',
    'Deux fils bleus au bord des toiles de Clairval.',"Un pour chaque rive. Au milieu du drap, on ne voit plus la couture."],
  [87,37,'teintures','Cuves des teinturiers','HERBES','Jolan, teinturier','lys',
    'Le pastel sèche au vent du levant.',"Quand le linge du moulin prend la couleur du ciel, je sais que ma cuve est prête."],
  [69,53,'moulin','Moulin des Saules','ATELIER','Malo, meunier','orren',
    'Gardez une pelle de farine pour les chemins gelés.',"On y lit les empreintes du matin. Hier, un cerf a suivi le chemin des fours."],
  [91,55,'cloches','Fonderie des cloches','FORGE','Edern, fondeur','orren',
    'Ne sonnez pas les cloches à la nuit close.',"Il en manque une au beffroi. Les soirs de brouillard, elle répond du fond de la rivière."],
  [107,25,'arpenteurs','Loge des arpenteurs','ARCHIVES','Senna, arpenteuse','mira',
    'Le chemin du nord a été rayé des cartes.',"La route existe encore sous les ronces. Ce sont les bornes qui ont changé de place."],
  [116,44,'refuge','Refuge des lisières','LOGIS','Guilhem, garde forestier','bard',
    'Tenez les chiens au pied dans la clairière.',"Les biches ont laissé leurs petits sous les branches. Si tu attends, elles reviendront."],
  [19,76,'verger','Maison du verger','LOGIS','Flore, arboricultrice','lys',
    'Les fruits tombés sont à qui les ramasse.',"Les branches du vieux poirier portent encore les initiales des enfants de la vallée."],
  [72,76,'ruches','Clos des ruches','HERBES','Orris, apiculteur','mira',
    'Récolte suspendue tant que fleurissent les pommiers.',"Mes abeilles traversent le petit pont avant moi. Elles connaissent chaque arbre du verger."],
].map(([x,y,slug,name,room,keeper,art,rule,story])=>({x,y,slug,name,room,keeper,art,rule,story}));

// Furniture added after the first public layout. Keep an exact footprint
// so that a previous save on a new prop can move to the nearest pavement.
export function furnish(a,kind,x,y,w,h) {
  for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++){
    if(a.blocked[j][i]) throw Error('Overlapping fixture: '+a.id+' '+kind+' '+i+','+j);
    a.blocked[j][i]=true;
    a.tiles[j][i]=kind==='fontaine'?'~':'#';
    a.colors[j][i]=kind==='fontaine'?'stone':'wood';
  }
  const piece={kind,x,y,w,h};
  (a.fixtures??=[]).push(piece);
  return piece;
}

export function besideFixture(a,p) {
  if(!a?.fixtures || !Number.isFinite(p.x)||!Number.isFinite(p.y)) return p;
  const x=Math.round(p.x),y=Math.round(p.y);
  if(!a.fixtures.some(f=>x>=f.x && x<f.x+f.w && y>=f.y && y<f.y+f.h)) return p;
  const others=[...a.entities,...(a.folk||[]),...(a.doors||[])];
  for(let d=1;d<=8;d++) for(const [i,j] of [[x,y+d],[x,y-d],[x-d,y],[x+d,y]])
    if(a.blocked[j]?.[i]===false&&!others.some(e=>e.x===i&&e.y===j)) return {...p,x:i,y:j};
  return p;
}

// Background traffic follows surveyed straight stretches, with a smooth
// stop and turn at each end. Never move a quest giver or a collision.
export const LANES=[
  ['porter',19,46,47,46,1.85,5],['porter',32,32,32,56,1.65,13],
  ['porter',48,44,76,44,1.72,1],['porter',23,81,49,81,1.5,8],
  ['dog',19,47,33,47,2.25,4],['dog',40,43,52,43,2.06,2],
  ['cat',13,40,22,40,1.15,4],['cat',69,40,77,40,1.1,1],
  ['horse',18,58,24,58,.89,1],['horse',45,40,51,40,1.05,3],
  ['hen',21,83,24,83,.54,.2],['hen',22,84,26,84,.59,4],['hen',25,82,28,82,.66,3],
].map(([kind,x,y,u,v,speed,offset])=>({kind,x,y,u,v,speed,offset}));

export function lanePose(lane,t){
  const {x,y,u,v,speed,offset}=lane,length=Math.hypot(u-x,v-y);
  const trip=length/speed+.7, stop=lane.kind==='porter'?1.6:3.4, half=trip+stop;
  const clock=(t+offset)%(half*2),back=clock>=half,s=clock%half;
  const edge=Math.min(s,trip-s),gait=Math.max(0,Math.min(1,edge/.7));
  const ramp=edge<.7?.35*gait*gait:edge-.35;
  const distance=s<trip/2?speed*ramp:length-speed*ramp;
  const k=back?1-distance/length:distance/length;
  const turn=Math.max(0,Math.min(1,(s-trip-stop*.5)/.75));
  return {x:x+.5+(u-x)*k,z:y+.5+(v-y)*k,gait,distance,
    yaw:Math.atan2(u-x,v-y)+Math.PI*((back?1:0)+turn*turn*(3-2*turn))};
}

export function extendClairval(a,{rect,tree,house}) {
  const width=140,height=100;
  Object.assign(a,{large:true,width,height});
  // Copy every historical tile including the bridge. Open only the former
  // south and east boundaries; no previously walkable tile becomes solid.
  for(const [key,ground] of [['tiles','.'],['colors','grass'],['blocked',false]]) {
    const old=a[key];
    a[key]=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>{
      if(x<64 && y<26) return old[y][x];
      if(!x||!y||x===width-1||y===height-1)
        return key==='blocked'?true:key==='colors'?'stone':!y||y===height-1?'-':'|';
      return ground;
    }));
  }
  const path=(x,y,w,h)=>rect(a,x,y,w,h,':','path');
  path(28,26,5,56); path(64,13,47,3); path(80,16,3,67);
  path(107,16,3,35); path(15,42,94,4); path(12,61,89,3);
  path(21,80,63,3); path(107,49,19,3);
  rect(a,21,39,18,12,':','cobble'); rect(a,77,40,12,10,':','cobble');
  rect(a,54,26,4,73,'~','water',true);
  for(const y of [42,80]) {
    rect(a,52,y,8,3,'=','wood');
    for(const edge of [y-1,y+3]) rect(a,53,edge,7,1,'-','wood',true);
  }
  // The mill lane follows the river instead of ending in the water.
  path(48,44,3,20);path(61,44,3,20);
  a.stalls=[[24,41],[35,42],[25,48],[35,49],[78,42],[86,43]].map(([x,z],i)=>{
    rect(a,x-1,z,3,1,'=','wood',true);
    return {x,z,dye:i%3};
  });
  for(const h of COURTS) {
    const y=h.y+3;
    const lane=y<35?42:y<=41?42:y<=48?49:y<=60?61:80;
    path(h.x+1,y,7,lane-y+2);
    house(a,h.x-2,h.y-3,h.slug.slice(0,8).toUpperCase());
    Object.assign(a.houseLabels.at(-1),{court:h,style:h.room==='LOGIS'?'HERBES':h.room==='ATELIER'?'FORGE':h.room});
  }
  // Keep clear sight lines at crossings and between the rows of fruit trees.
  for(const x of [6,14,36,44]) for(const y of [68,75,85,91]) tree(a,x,y);
  for(const [x,y] of [[3,33],[6,47],[23,52],[44,32],[60,30],[62,69],[68,85],[81,86],
    [68,5],[78,8],[92,4],[97,22],[112,6],[117,15],[125,23],[130,34],[131,49],[104,55],
    [110,61],[123,60],[130,68],[94,70],[117,76],[103,81],[126,86],[97,90],[112,91]]) tree(a,x,y);
  for(const [x,y] of [[10,40],[40,49],[69,47],[86,33],[64,78],[88,84],[101,28],[114,54]])
    for(let i=0;i<6;i++) {a.colors[y][x+i]='flower';a.tiles[y][x+i]='*';}
  furnish(a,'fontaine',29,43,3,3);
  for(const [x,y] of [[43,41],[14,59]]) furnish(a,'charrette',x,y,3,1);
  for(const [x,y] of [[39,45],[65,40],[83,39],[10,58],[20,59],[46,49],[18,42]])
    furnish(a,'futailles',x,y,2,1);
  for(const [x,y] of [[20,85],[33,64],[71,68]]) furnish(a,'potager',x,y,7,3);
  for(const [x,y] of [[20,56],[37,52],[68,50],[20,74],[72,74]]) furnish(a,'barriere',x,y,4,1);
}

export function marketFolk(a) {
  for(const [x,y,id,name,art,...text] of [
    [27,31,'guide','Lise, porteuse de pain','lys','Tu sens la croûte qui craque ?','Tout droit pour les halles. Au pont, prends à gauche pour les tisserands.',"Si tu vois ma mère, dis-lui que la fournée est sortie."],
    [24,43,'pomme','Aimée, marchande de pommes','mira','Les pommes du sud se gardent un hiver entier sous la paille.',"Celles qui ont pris le gel vont au fournil.","Nèle en fait des chaussons pour les veilleurs."],
    [35,44,'balance','Odon, portefaix','orren','Pousse le sac du pied. Il doit rouler sans faire un bruit de cailloux.',"Sinon le peseur nous le renvoie.","Je ne ferai pas trois voyages pour le même sac."],
    [51,46,'pont','Elme, batelier','bard','Deux ponts en aval du feu. Après le second, le courant est trop fort.',"Je tends ma corde entre les saules.","On traverse les jours de crue en se tirant à la main."],
    [86,45,'fil','Isée, fileuse','lys',"Mes bobines vont aux métiers à l'ouest de cette place.","Les bleues sont toutes réservées.","Les blanches attendent la prochaine noce."],
    [110,48,'garde','Nils, pisteur','orren','Les geais annoncent ton arrivée bien avant le bruit de tes pas.',"Arrête-toi dans la clairière au sud.","Tu verras les oreilles des lièvres dépasser des herbes."],
    [27,83,'greffe','Rose, jardinière','mira',"De ce côté les poires, de l'autre le miel.","Goûte les deux ensemble avant de partir.","Une abeille sur ta manche ? Elle réclame sa part."],
  ]) a.folk.push({x,y,id:'village.quai-'+id,name,art,type:'townsfolk',glyph:name[0],text});
}
