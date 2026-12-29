import {sculpt} from './hero-shape.mjs';
const cloth={auto:'#282630',pine:'#18352e',wine:'#3f1b25'};
const pants={auto:'#25232a',umber:'#342720',dark:'#1e1d22'};
const tone=(hex,weight)=>[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*weight)).concat(10);
// Each seam terminates inside the adjacent volume. Do not bridge shoulders
// with a solid tube: the upper cuff must move with the weapon-side arm.
export function tailoring(library,models,body,style,carry,mail){
  const slim=body==='feminine',color=cloth[style.shirt]||cloth.auto;
  const fabric=pants[style.pants]||pants.auto;
  function add(layer,variant,make,rig=library.rig){
    const id='hero-fit:'+layer+':'+body+':'+variant;
    if(!library.get(id)){
      const model=sculpt(rig,make,false,true);
      Object.assign(model.meta,{layer,body,painted:true});
      library.models.set(id,model);
    }
    models.push(id);
  }
  add('neck','joint',({point,tri})=>{
    const radius=slim?.127:.155;
    const base=slim?'#cb9070':'#ae7359';
    const bell=(v,r)=>Math.exp(-(v*v)/(r*r));
    // Blend from inside the shirt up to the underside of the skull.
    // The nape rises behind the ears; the throat sits further forward.
    let last;
    for(const [t,w,depth] of [[0,1.53,1.21],[.14,1.42,1.18],[.28,1.22,1.08],
        [.39,1.12,1.03],[.49,1.045,1.01],[.58,1,1],[.68,.98,1.015],
        [.76,1.04,1.06],[.84,1.085,1.085],[.93,1.03,1.01],[1,.95,.93]]){
      const row=Array.from({length:36},(_,i)=>{
        const a=i*Math.PI/18,s=Math.sin(a),c=Math.cos(a);
        const front=Math.max(0,c),back=Math.max(0,-c);
        const tendon=bell(Math.acos(c)-(.14+1.29*t),.19)*bell(t-.61,.31);
        const throat=front**12*bell(t-.585,.091);
        const x=radius*(w+.046*tendon)*s;
        const z=radius*depth*c+.011*tendon*c+(slim?.004:.012)*throat;
        const index=point('Head',[x,.245+.048*back-.028*front,z-.018+.04*front**3],
          ['Spine2',[x,.31-.036*front,z-.012],1-t]);
        const jaw=bell(t-.76-.08*back,.20)*(.18+.15*front);
        const light=.805+.038*front+.108*tendon+.045*throat-jaw-.1*back-.11*bell(t-.36,.095);
        return {index,rgb:tone(base,light)};
      });
      if(last){
        const face=(a,b,c)=>tri([a.rgb,b.rgb,c.rgb],a.index,b.index,c.index);
        for(let i=0;i<row.length;i++){
          const j=(i+1)%row.length;
          face(last[i],row[i],last[j]);
          face(last[j],row[i],row[j]);
        }
      }
      last=row;
    }
  });
  add('yoke',color+':'+(carry?.model||'plain')+':'+mail,({point,join,loft,oval})=>{
    const r=slim?.17:.208;
    for(const [s,side] of [[-1,'Right'],[1,'Left']]){
      let prev;
      // Raise the inner edge towards the neck. Keep the outer edge
      // inside the cap of the sleeve, even when the arm is raised.
      for(const t of [0,.12,.26,.41,.57,.7,.81,.92,1]){
        const ring=Array.from({length:24},(_,i)=>{
          const a=i*Math.PI/12,dy=Math.cos(a),z=Math.sin(a);
          const crown=Math.max(0,dy),ridge=Math.sin(t*Math.PI);
          const tuck=.047*ridge*Math.max(0,-dy);
          const h=.144+.296*dy+.051*ridge-.059*t*crown+tuck;
          const width=(slim?.193:.221)+.022*ridge;
          return point('Spine2',[s*(slim?.168:.207),h,width*z],
            [side+'Arm',[s*(.044+.008*dy),.058-(slim?.19:.206)*dy,(slim?.14:.164)*z],t]);
        });
        if(prev)join(tone(color,.91+.21*Math.sin(3.3*t)+.075*Math.cos(11*t)),prev,ring);
        prev=ring;
      }
    }
    // Turned, split stand collar. The root stays on the upper torso.
    const fold=([x,y,z])=>[x,y-.063*Math.min(1,Math.max(0,z/r))**4,z];
    loft('Spine2',tone(color,.94),[[.353,r+.167,r+.106],[.414,r+.105,r+.079],[.48,r+.048,r+.024],[.558,r+.03,r+.017]],24,fold);
    loft('Spine2','#81613b',[[.546,r+.041,r+.025],[.554,r+.04,r+.025],[.565,r+.021,r+.009]],24,fold);
    // Fold the lining back under the neck. The exterior trim alone left
    // an open ring when looking down onto the collar from the map.
    loft('Spine2',tone(color,.67),[[.565,r+.021,r+.009],[.552,r-.006,r-.019],[.49,r-.055,r-.058]],24,fold);
    if(!mail){
      const rows=slim?[[.394,.217],[.322,.24],[.215,.281],[.12,.311],[.015,.358],[-.109,.392],[-.21,.402],[-.32,.383]]:
        [[.394,.249],[.322,.282],[.215,.309],[.12,.333],[.015,.35],[-.109,.355],[-.21,.352],[-.32,.35]];
      for(const s of [-1,1])loft('Spine2','#715238',rows.map(([y,z])=>[y,.008,.009,z+.005,s*.038]),7);
      for(const i of [2,4,6]){
        const [y,z]=rows[i];
        oval('Spine2','#805433',0,y,z+.008,.027,.027,.021,10);
        oval('Spine2','#cca26b',0,y,z+.022,.016,.016,.011,8);
      }
    }
  },carry?.rig);
  add('waist',fabric+':'+style.shirtCut,({loft})=>{
    const w=slim?.422:.454,tuck=style.shirtCut==='tucked';
    loft('Hips',fabric,[[-.46,.31,.126],[-.284,w,.203],[-.086,w,tuck?.273:.217],[.068,w-.012,tuck?.28:.205],[.128,w-.03,.211]],24,
      ([x,y,z])=>[x,y+.094*Math.abs(z)*Math.cos(x*9),z]);
    if(style.shirtCut==='tucked'){
      loft('Hips',tone(fabric,1.28),[[.021,w+.012,.306],[.109,w+.003,.30]],24);
      loft('Hips',tone(fabric,1.65),[[.094,w+.008,.305],[.113,w+.009,.301]],24);
    }
  });
  add('boot-rim',style.boots==='low'?'low':'tall',({loft})=>{
    const low=style.boots==='low',y=low?.887:.34,r=(low?.169:.218)-(slim?.009:0);
    for(const b of ['RightLeg','LeftLeg']){
      const shape=([x,h,z])=>[x,h+.048*Math.cos(8*x),z];
      loft(b,'#482e23',[[y-.094,r+.009],[y-.063,r+.018],[y+.041,r+.02],[y+.066,r+.003]],18,shape);
      loft(b,'#815637',[[y-.09,r+.013],[y-.067,r+.022]],18,shape);
    }
  });
}
