// Glyph-space lighting only: neither the character nor its atlas is replaced.
export const AIR_GLSL = `
uniform vec4 uBank, uPhenomena;
uniform vec4 uCrossing;
uniform int uHorizon;
uniform int uSiteCount;
uniform vec4 uSite[8], uHue[8];

void regionalLight(Cell hit, vec2 anchor, inout vec3 ink, inout vec3 paper) {
  vec2 screen = (anchor+.5)*uWorldCell;
  vec3 eye = vec3(.0,-uRay.y,uRay.x);
  vec3 p = vec3(screen.x,screen.y*uRay.xy) - eye*(uRay.z+120.*(hit.depth-.5));
  vec2 floorAt = p.xz-eye.xz*(p.y/eye.y);
  float t = uTime;
  float safe = smoothstep(.78,2.74,length((gl_FragCoord.xy-uHero)*uWorldCell));
  float ground = 1.-smoothstep(.04,1.74,p.y);
  float low = ground * (hit.object==0 ? 1. : .47);
  float road = hit.kind==2 || hit.kind==17 || hit.kind==5 ? .58 : 1.;
  float guard = mix(.19,1.,safe)*road;
  vec3 light = vec3(0);
  if(uHorizon==3 && safe>.01) {
    // Read colour, not letter or depth. Refraction never displaces an
    // actor, and the heat haze can only borrow from another patch of sand.
    if(hit.kind==14 || (hit.kind==12 && hit.object==0 && uNight<.98)) {
      bool glass=hit.kind==14;
      float lens=sin(p.z*13.+1.7*sin(p.x*2.3+t*1.41)+t*2.61);
      vec2 shift=glass ? vec2(.37*cos(p.y*4.+p.x),-.36) : vec2(.084*lens,.019*lens);
      ivec2 size=textureSize(uColor,0);
      ivec2 sampleAt=clamp(ivec2((gl_FragCoord.xy+shift/uWorldCell)*float(S)),ivec2(0),size-1);
      vec4 through=texelFetch(uColor,sampleAt,0);
      int material=int(through.a*32.+.5);
      float blend=glass?.29:.34*(1.-uNight)*smoothstep(1.5,4.,length((gl_FragCoord.xy-uHero)*uWorldCell));
      if((glass||material==12) && all(lessThan(texelFetch(uId,sampleAt,0).rg,vec2(.001)))) {
        vec3 bent=through.rgb*(glass?vec3(.61,1.21,1.38):vec3(1.26,1.23,1.19));
        ink=mix(ink,bent,blend);
        paper=mix(paper,bent*.33,blend);
      }
      if(glass) light+=vec3(.27,.95,1.)*(.14+.49*pow(max(0.,sin(p.y*5.+p.x*2.-t*1.63)),12.));
    }
  }
  // Two crossing layers. A bank may lap the base of a wall but cannot
  // cover its cap or the face of an actor standing in front of it.
  vec2 drift = floorAt*vec2(.148,.47)-t*vec2(.058,.017);
  drift.y += .34*sin(drift.x*2.81+t*.13);
  float curl = noise(drift*2.63+vec2(.048*t,3.61));
  float sheet = smoothstep(.35,.79,noise(drift+.37*curl)*.71+curl*.29);
  float bank = uBank.w*uPhenomena.z*low*guard*(.14+.91*sheet);
  if (hit.kind==3) bank *= 1.21;
  if (hit.kind==13 || hit.kind==14) bank *= .12;
  vec3 tint = uBank.rgb * mix(.81,.62,uNight);
  // Pull the earth and the verge across the threshold on both sides.
  // Only pigment varies. No resampling of the letters or actor masks.
  if(uCrossing.w!=0.) {
    vec2 q=p.xz-uCrossing.xy;
    float span=length(q*vec2(.81,1.41));
    if(span<12.) {
      float fringe=noise(p.xz*1.7);
      float reach=1.-smoothstep(1.4,10.6,span+.98*(fringe-.5));
      float lane=1.-smoothstep(.61,2.4,abs(q.y)+.56*(fringe-.5));
      float border=smoothstep(.64,1.34,abs(q.y))*(1.-smoothstep(1.65,3.51,abs(q.y)));
      float needles=smoothstep(.51,.84,noise(p.xz*vec2(5.8,3.13)));
      bank*=1.-.61*reach;
      if(hit.object==0 && (hit.kind==1 || hit.kind==2 || hit.kind==5 || hit.kind==12 || hit.kind==16 || hit.kind==17)) {
        vec3 dust=mix(vec3(.55,.37,.2),vec3(.29,.24,.21),uNight)*(.6+.51*fringe);
        vec3 verge=mix(vec3(.38,.48,.17),uBank.rgb,.43)*(.53+.55*needles);
        float soil=reach*lane*(.31+.34*needles)*(hit.kind==5?.28:1.);
        ink=mix(ink,dust,soil);
        paper=mix(paper,dust*.36,soil);
        ink=mix(ink,verge,reach*border*.78*needles);
        paper=mix(paper,verge*.39,reach*border*.69*needles);
      }
      light+=vec3(.146,.087,.028)*reach*guard*(.21+.79*sheet);
    }
    if(uCrossing.w>0.) {
      // World-space depth relative to the tracking plane, not to the
      // viewport edge. A tall tree cannot turn into fog at its crown.
      float dz=p.z-uCrossing.z;
      float remote=smoothstep(1.65,8.25,-dz)*safe;
      float close=smoothstep(1.55,6.11,dz)*safe;
      vec3 skyDye=mix(vec3(.48,.59,.73),uBank.rgb,.35)*mix(.74,.36,uNight);
      float haze=remote*(.22+.16*sheet);
      float shade=close*(hit.kind==7||hit.kind==5?.26:.12);
      ink=mix(ink,skyDye,haze)*(1.-shade);
      paper=mix(paper,skyDye*.57,haze)*(1.-shade);
      float subject=(1.-smoothstep(.32,1.81,length((gl_FragCoord.xy-uHero)*uWorldCell)))*low;
      ink*=1.-.19*subject;
      paper*=1.-.23*subject;
    }
  }
  ink = mix(ink,tint,bank*.76);
  paper = mix(paper,tint,bank*.74);
  if(uHorizon==17) {
    float ribbon=smoothstep(.38,.83,noise(p.xz*vec2(.25,1.34)-t*vec2(.068,.013)));
    float mist=ribbon*safe*ground*(.06+.13*sheet);
    ink=mix(ink,vec3(.41,.75,.67),mist*.81);
    paper=mix(paper,vec3(.28,.56,.5),mist*.56);
    if(hit.kind==3) {
      float cap=sin(13.*p.z+2.8*noise(p.xz*.89)+t*1.77);
      light+=vec3(.12,.28,.21)*ribbon*smoothstep(.79,1.,cap);
    } else if(hit.kind==5 && p.y<.47) {
      float wet=smoothstep(.19,.71,noise(p.xz*vec2(.81,3.31)));
      float grain=.5+.5*cos(p.z*21.+3.8*noise(p.xz*3.));
      ink*=1.-wet*.18;
      paper*=1.-wet*.26;
      light+=vec3(.16,.31,.36)*wet*grain*guard;
    }
  }
  if(uHorizon==18 && hit.kind==16 && hit.object==0) {
    vec2 q=p.xz+.036*vec2(sin(2.7*p.z),cos(2.4*p.x));
    vec2 weave=.5+.5*cos(q*vec2(18.,14.));
    vec2 checkers=smoothstep(vec2(.08),vec2(.38),cos(q*1.91));
    float linen=.84+.13*weave.x+.14*weave.y+.074*(checkers.x+checkers.y);
    ink*=vec3(1.08,1.,.96)*linen;
    paper*=linen;
    light+=vec3(.095,.057,.031)*weave.x*weave.y;
  }
  if(uHorizon==13 && hit.kind==12 && hit.object==0) {
    // Old tide marks stay in the sand even when the sea is gone.
    vec2 q=p.xz*vec2(.52,.83);
    float grit=noise(q*3.1);
    float ripple=.5+.5*cos(12.*q.y+6.7*noise(q)+1.21*sin(q.x*2.)+1.49*grit);
    float ridge=smoothstep(.62,.97,ripple)*(.17+.67*grit);
    ink*=.94+.1*ripple;
    paper*=.93+.11*ripple;
    light+=vec3(.143,.105,.073)*ridge*(1.-.65*uNight);
  }
  if(uHorizon==14 && hit.object==0 && (hit.kind==17 || hit.kind==4 || hit.kind==2)) {
    float pool=smoothstep(.36,.71,noise(p.xz*vec2(.47,.79)));
    float streak=.5+.5*sin(p.z*16.+3.7*noise(p.xz*1.4));
    ink*=1.-pool*.21;
    paper*=1.-pool*.17;
    light+=vec3(.106,.154,.29)*pool*streak*guard;
  }
  if(uHorizon==15 && ((hit.kind==16 && hit.object==0) || (hit.kind==8 && hit.object<2000))) {
    // Cross grain in world coordinates: no screen-space grid swimming
    // above the ground, and no oscillation of the characters themselves.
    vec2 q=vec2(p.x+.33*p.y,p.z+.74*p.y);
    float warp=sin(22.*q.x+.61*sin(4.*q.y));
    float weft=sin(17.*q.y-.76*cos(5.*q.x));
    float fibre=.5+.5*warp*weft;
    float plush=.5+.5*cos(1.71*q.x+1.33*q.y-.78*t+.51*noise(q));
    float thread=pow(fibre,3.);
    ink*=.96+.34*thread+.12*plush;
    paper*=.88+.33*fibre+.16*plush;
    light+=vec3(.122,.093,.061)*thread*(1.-.68*uNight);
  }
  if(uHorizon==16 && hit.kind==3) {
    // Two sheared eddies and a thin iris along the boundary of the ink.
    vec2 q=p.xz*vec2(.51,.76);
    float eddy=noise(q+vec2(.21*t,.03*t));
    float curlInk=noise(q*1.72+vec2(-.17*t+.97*eddy,.3*t+.47*eddy));
    float swirl=sin(q.y*4.6+11.*eddy+8.*curlInk-t*1.38);
    float line=smoothstep(.89,.999,swirl)*smoothstep(.18,.76,curlInk);
    vec3 dye=mix(vec3(.038,.036,.102),vec3(.29,.18,.6),eddy*curlInk);
    dye+=mix(vec3(.3,.28,.68),vec3(.24,.71,.79),eddy)*line;
    ink=mix(ink,dye,.84);
    paper=mix(paper,dye*.71,.89);
  }
  if(uHorizon==16 && hit.kind==16 && hit.object==0) {
    float pulp=noise(p.xz*vec2(3.2,11.7));
    ink*=vec3(1.07,1.025,.93)*(.94+.12*pulp);
    paper*=vec3(1.1,1.05,.95)*(.91+.16*pulp);
  }
  if(uHorizon==9) {
    vec2 gust=floorAt*vec2(.18,1.08)-t*vec2(.68,.13);
    float ribbon=smoothstep(.4,.84,noise(gust+vec2(.0,.27*sin(gust.x*3.1))));
    float veil=ribbon*low*guard*(.24-.09*uNight);
    ink=mix(ink,vec3(.69,.71,.91),veil);
    paper=mix(paper,vec3(.51,.48,.72),veil*.75);
    if(hit.kind==1 || hit.kind==15) light+=vec3(.14,.12,.21)*ribbon*safe;
  } else if(uHorizon==10 && hit.kind==15 && hit.object>0 && hit.object<2000) {
    // Alternating bright and shaded fronts follow the same wind as the stems.
    float sweep=sin(1.74*t-dot(p.xz,vec2(.61,.38))+.52*noise(p.xz*1.3));
    float ears=smoothstep(.035,.24,ink.r-ink.b)*smoothstep(-.25,.64,ink.r-ink.g+.24);
    float crest=smoothstep(-.72,.96,sweep)*ears*safe*(1.-uNight);
    light+=vec3(.37,.205,.026)*crest;
    paper+=vec3(.14,.078,.007)*crest;
  } else if(uHorizon==11) {
    float dust=smoothstep(.42,.78,noise(floorAt*vec2(.31,.77)-vec2(t*.31,t*.079)+curl*.38));
    float pale=dust*low*guard;
    paper=mix(paper,vec3(.21,.44,.49),.22*pale);
    ink=mix(ink,vec3(.56,.73,.69),.24*pale);
  } else if(uHorizon==12) {
    if(hit.kind==7 && hit.object<2000) {
      float warm=smoothstep(.03,.39,ink.r-ink.g+.16);
      light+=vec3(.236,.067,.008)*warm*(1.-.72*uNight)*safe;
    }
    if(hit.object==0 && (hit.kind==1 || hit.kind==2 || hit.kind==16)) {
      vec2 leaf=floor(p.xz*vec2(12.,11.)+vec2(sin(p.z*9.),cos(p.x*8.)));
      float red=hash(leaf+3.5);
      float litter=smoothstep(.49,.75,noise(p.xz*.85))*step(.64,hash(leaf))*guard;
      vec3 ochre=mix(vec3(.65,.112,.018),vec3(.96,.56,.064),red)*(1.-.61*uNight);
      ink=mix(ink,ochre,litter*.87);
      paper=mix(paper,.59*ochre,litter*.69);
    }
  }
  if(uHorizon==6 && hit.kind==13) {
    // Two shear speeds carry dark basalt plates across the molten layer.
    // The existing lava ramp, occlusion and shore geometry stay intact.
    vec2 q=p.xz*vec2(.77,1.12)-t*vec2(.109,.073);
    float flow=noise(q*.73+t*.045);
    float pocket=noise(q*.91+vec2(.134*t,7.2));
    q+=vec2(.74*flow+.26*noise(q*2.6),.14*sin(q.x*3.4-.66*t)+.61*noise(q*1.7));
    float d0=9.,d1=9.;
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
      vec2 cell=floor(q)+vec2(i,j);
      vec2 v=cell+.18+.64*vec2(hash(cell),hash(cell+11.9))-q;
      float d=dot(v,v);
      d1=min(d1,max(d0,d));d0=min(d0,d);
    }
    float seam=d1-d0;
    float crack=noise(q*3.2+vec2(-.2*t,.12*t));
    float openRock=smoothstep(.19,.76,pocket*.71+crack*.29);
    float heat=(1.-smoothstep(.012,.31,seam+.15*(flow-.52)))*(.21+.79*openRock);
    float core=(1.-smoothstep(.014,.081,seam))*openRock;
    vec3 crust=mix(vec3(.12,.039,.053),vec3(.46,.091,.028),crack*.65+.35*pocket);
    vec3 flame=vec3(1.,.22+.37*crack,.031)+vec3(.21,.33,.14)*core;
    vec3 lava=mix(crust,flame,heat)*(.82+.31*flow);
    ink=mix(ink,lava, .83);
    paper=mix(paper,lava*.66,.85);
  }
  if(uHorizon==7) {
    // Three depths behind the foreground: water, banks, high vapour.
    // Disjoint drift speeds, a translucent middle layer and open roads.
    float farMist=noise(floorAt*vec2(.16,.51)+vec2(t*.107,-t*.036));
    float wisp=noise(floorAt*vec2(.29,1.15)-vec2(t*.16,t*.042)+.53*farMist);
    float mist=smoothstep(.26,.83,.57*farMist+.43*wisp);
    float v=(1.-smoothstep(.22,3.1,p.y))*(hit.kind==3?.74:.29)*guard*(.23+.83*mist);
    vec3 silver=mix(vec3(.48,.63,.81),vec3(.24,.29,.58),uNight);
    ink=mix(ink,silver,v);
    paper=mix(paper,silver,v*.72);
  }
  if(uHorizon==8 && hit.kind==14) {
    float ring=.5+.5*sin(4.1*p.y+.92*p.x+1.38*t);
    light+=mix(vec3(.31,.07,.58),vec3(.14,.84,.79),smoothstep(.4,.94,ink.g))*(.09+.29*ring);
  }

  if(uHorizon==20 && hit.object==0) {
    // A stable star field mirrored in the water. Only the ripples move.
    vec2 st=p.xz*vec2(1.29,1.67);
    if(hit.kind==3)st.x+=.14*sin(t*1.7+p.z*8.);
    float seed=noise(floor(st)*12.39);
    vec2 q=fract(st)-.5;
    float star=1.-smoothstep(.03,.17,length(q*vec2(1.,hit.kind==3?.57:1.)));
    float pulse=.68+.31*sin(17.*seed+t*1.37);
    light+=vec3(.51,.73,1.)*star*step(.77,seed)*pulse*safe*ground;
  }
  if(uHorizon==23 && hit.object==0) {
    // Brushed wool weave on the felted meadows and slow hushed rings on mossy ponds.
    if(hit.kind==16) {
      vec2 q=p.xz*vec2(11.5,10.5);
      float knit=.5+.5*sin(q.x+.35*sin(q.y*1.4))*cos(q.y-.35*cos(q.x*1.2));
      float tuft=smoothstep(.25,.78,noise(p.xz*1.45));
      float plush=.94+.07*knit+.04*tuft;
      ink*=plush;
      paper*=plush;
      light+=vec3(.055,.046,.068)*knit*tuft*(1.-.45*uNight)*safe;
    } else if(hit.kind==3) {
      vec2 r=fract(p.xz*.28)-.5;
      float ring=sin(length(r)*26.-t*1.15+noise(floor(p.xz*.28))*6.28);
      float soft=smoothstep(.68,.98,ring)*(1.-smoothstep(.15,.46,length(r)));
      light+=vec3(.34,.42,.62)*soft*(.35+.35*uNight)*safe;
    }
  }
  if(uHorizon==24 && hit.object==0) {
    // Subtle flour-dusted apron weave on cloth ground and inward-running reverse ripples on water.
    if(hit.kind==16) {
      vec2 q=p.xz*vec2(9.,9.);
      float weave=.5+.5*cos(q.x)*cos(q.y);
      float dust=smoothstep(.3,.82,noise(p.xz*.92));
      float tint=.96+.05*weave+.04*dust;
      ink*=tint;
      paper*=tint;
      light+=vec3(.06,.048,.034)*weave*dust*(1.-.55*uNight)*safe;
    } else if(hit.kind==3) {
      vec2 r=fract(p.xz*.31)-.5;
      float ring=sin(length(r)*24.+t*1.45+noise(floor(p.xz*.31))*6.28);
      float soft=smoothstep(.66,.98,ring)*(1.-smoothstep(.14,.46,length(r)));
      light+=vec3(.36,.62,.86)*soft*(.42+.28*(1.-uNight))*safe;
    }
  }
  if(uHorizon==25 && hit.object==0) {
    // Pressed-linen cross-weave on sheet-draped meadows and delicate daylight glints on water.
    if(hit.kind==16) {
      vec2 q=p.xz*vec2(12.,12.);
      float linen=.5+.5*cos(q.x)*cos(q.y);
      float fold=smoothstep(.28,.82,noise(p.xz*.88));
      float tint=.96+.045*linen+.035*fold;
      ink*=tint;
      paper*=tint;
      light+=vec3(.062,.054,.038)*linen*fold*(1.-.5*uNight)*safe;
    } else if(hit.kind==3) {
      float glint=pow(max(0.,sin(p.x*5.2+p.z*3.6+t*.85)*cos(p.z*6.4-t*.55)),8.);
      light+=vec3(.45,.58,.7)*glint*(.45+.3*(1.-uNight))*safe;
    }
  }
  if(uHorizon==26 && hit.object==0) {
    // Faint ruled-notebook grain on parchment meadows and calm concentric ripples on ponds.
    if(hit.kind==16) {
      float ruled=smoothstep(.88,.98,cos(p.z*9.2));
      float pulp=noise(p.xz*1.65);
      float tint=.97+.04*pulp;
      ink*=tint;
      paper*=tint;
      light+=vec3(.072,.058,.032)*ruled*(1.-.45*uNight)*safe;
    } else if(hit.kind==3) {
      vec2 r=fract(p.xz*.34)-.5;
      float ring=sin(length(r)*22.-t*1.1+noise(floor(p.xz*.34))*6.28);
      float soft=smoothstep(.72,.98,ring)*(1.-smoothstep(.12,.45,length(r)));
      light+=vec3(.42,.66,.86)*soft*(.35+.3*(1.-uNight))*safe;
    }
  }
  if(uHorizon==27 && hit.object==0) {
    // Fairground chalk lanes on grass/soil and warm festive glints on water.
    if(hit.kind==16) {
      float lane=smoothstep(.92,.99,cos(p.z*2.8));
      float dust=noise(p.xz*1.4);
      float tint=.97+.04*dust;
      ink*=tint;
      paper*=tint;
      light+=vec3(.11,.082,.042)*lane*(1.-.45*uNight)*safe;
    } else if(hit.kind==3) {
      float glint=pow(max(0.,sin(p.x*4.6-t*.9)*cos(p.z*5.8+t*.7)),7.);
      light+=vec3(.92,.72,.32)*glint*(.4+.3*(1.-uNight))*safe;
    }
  }
  if(uHorizon==28 && hit.object==0) {
    // Gentle east-leaning breeze combs across consensus meadows and calm pond ripples.
    if(hit.kind==16) {
      float comb=smoothstep(.76,.96,sin(p.z*6.5+.35*noise(p.xz*1.4)-t*.38));
      float soft=.97+.04*noise(p.xz*1.5);
      ink*=soft;
      paper*=soft;
      light+=vec3(.078,.082,.048)*comb*(1.-.45*uNight)*safe;
    } else if(hit.kind==3) {
      vec2 r=fract(p.xz*.3)-.5;
      float ring=sin(length(r)*20.-t*.95+noise(floor(p.xz*.3))*6.28);
      float soft=smoothstep(.72,.98,ring)*(1.-smoothstep(.12,.45,length(r)));
      light+=vec3(.48,.66,.58)*soft*(.35+.3*(1.-uNight))*safe;
    }
  }
  if(uHorizon==29 && hit.object==0) {
    // Soft quilted straw grain across meadows and delicate glassy glints on ponds.
    if(hit.kind==16) {
      vec2 q=p.xz*vec2(8.,8.);
      float quilt=.5+.5*cos(q.x)*cos(q.y);
      float straw=noise(p.xz*1.3);
      float tint=.96+.05*quilt+.035*straw;
      ink*=tint;
      paper*=tint;
      light+=vec3(.082,.068,.034)*quilt*(1.-.45*uNight)*safe;
    } else if(hit.kind==3) {
      float glint=pow(max(0.,sin(p.x*5.4-t*.7)*cos(p.z*4.8+t*.65)),9.);
      light+=vec3(.58,.78,.92)*glint*(.45+.3*(1.-uNight))*safe;
    }
  }
  if(uHorizon==30 && hit.object==0) {
    // Crisp open-air draft streaks sweeping east and sparkling wind-ruffled water.
    if(hit.kind==16) {
      float gust=smoothstep(.7,.96,sin(p.z*5.2+.4*noise(p.xz*1.1)-t*.85));
      float tint=.98+.04*noise(p.xz*1.3);
      ink*=tint;
      paper*=tint;
      light+=vec3(.092,.1,.108)*gust*(1.-.4*uNight)*safe;
    } else if(hit.kind==3) {
      float glint=pow(max(0.,sin(p.x*6.4-t*1.6)*cos(p.z*5.2+t*1.1)),6.);
      light+=vec3(.7,.86,.98)*glint*(.5+.3*(1.-uNight))*safe;
    }
  }
  if(uHorizon==31 && hit.object==0) {
    // Faint unerasable schoolbook lines and chalk dust across soil; lingering rings on water.
    if(hit.kind==16) {
      float rule=smoothstep(.92,.98,sin(p.z*6.8+.15*noise(p.xz*1.4)));
      float speck=.98+.035*noise(p.xz*2.1);
      ink*=speck;
      paper*=speck;
      light+=vec3(.08,.082,.088)*rule*(1.-.38*uNight)*safe;
    } else if(hit.kind==3) {
      float ring=pow(max(0.,cos(length(p.xz-floor(p.xz*0.33+.5)/0.33)*7.5-t*.35)),8.);
      light+=vec3(.68,.76,.88)*ring*(.4+.25*(1.-uNight))*safe;
    }
  }
  if(uHorizon==32 && hit.object==0) {
    // Unclouded candid daylight sheen on ground and crisp mirror-like sparkles on water.
    if(hit.kind==16) {
      float clear=smoothstep(.88,.97,sin((p.x+p.z)*3.1+.1*noise(p.xz*1.2)));
      light+=vec3(.065,.075,.085)*clear*(1.-.35*uNight)*safe;
    } else if(hit.kind==3) {
      float glint=pow(max(0.,sin(p.x*5.8+t*.9)*cos(p.z*5.4-t*.8)),10.);
      light+=vec3(.78,.9,1.)*glint*(.55+.3*(1.-uNight))*safe;
    }
  }
  if(uHorizon==33 && hit.object==0) {
    // Faint unlabelled stationery lines on soil and hushed lilac-gold ripples on water.
    if(hit.kind==16) {
      float ruled=smoothstep(.92,.98,sin(p.z*5.8+.12*noise(p.xz*1.1)));
      light+=vec3(.078,.072,.09)*ruled*(1.-.36*uNight)*safe;
    } else if(hit.kind==3) {
      float hush=pow(max(0.,sin(p.x*4.6-t*.55)*cos(p.z*4.8+t*.5)),9.);
      light+=vec3(.74,.7,.94)*hush*(.48+.28*(1.-uNight))*safe;
    }
  }
  // Site positions are in the level, not pixels. Near a coloured source a
  // little of the receiving material survives even at maximum intensity.
  for(int i=0;i<uSiteCount;i++) {
    vec4 s=uSite[i];
    vec3 hue=uHue[i].rgb*uHue[i].w;
    vec2 delta=p.xz-s.xz;
    float r2=dot(delta,delta)/(s.w*s.w);
    if(uHorizon==5 && s.w>5.) {
      vec2 start=s.xz-eye.xz*s.y/eye.y;
      vec2 axis=vec2(2.74,3.29)+eye.xz*s.y/eye.y;
      float u=dot(floorAt-start,axis)/dot(axis,axis);
      float v=dot(floorAt-start,normalize(vec2(-axis.y,axis.x)));
      float band=1.-smoothstep(.12,.86,abs(v)/(.82+.29*max(u,0.)));
      float gaps=.25+.75*noise(vec2(v*6.+.17*sin(.77*t),u*.5+s.z));
      float reach=smoothstep(-.12,.18,u)*(1.-smoothstep(.78,1.22,u));
      float visible=smoothstep(-.21,.32,s.y*(1.-u)-p.y+.39);
      light+=hue*uPhenomena.w*visible*reach*band*gaps*(.38+.62*sheet);
    } else if(uHorizon==2 && s.w>12.) {
      // Intersect the revolving beam with the first visible surface.
      // A wider glow in sea spray surrounds a narrow, warm core.
      float a=t*.89+s.x*.19;
      vec2 axis=vec2(cos(a),sin(a));
      vec2 start=s.xz-eye.xz*s.y/eye.y;
      vec2 ray=axis*13.+eye.xz*s.y/eye.y;
      vec2 d=floorAt-start;
      float u=dot(d,ray)/dot(ray,ray);
      float v=abs(dot(d,normalize(vec2(-ray.y,ray.x))))/(.17+1.72*max(0.,u));
      float clear=smoothstep(-.22,.4,s.y*(1.-u)-p.y);
      float cone=(1.-smoothstep(.18,1.19,v))*(1.-smoothstep(.45,1.1,u))*smoothstep(-.03,.07,u);
      float streak=.45+.52*sheet+.23*(1.-smoothstep(.05,.23,v));
      light+=hue*cone*clear*streak*(.43+.79*uNight);
    } else if(r2<1. && s.w>0.) {
      float pool=(1.-r2)*(1.-r2);
      float face=1.-smoothstep(.0,3.25,abs(s.y-p.y));
      float breathe=.88+.12*sin(t*1.52+s.x*.79+s.z);
      float scatter=(.12+.27*low+.14*sheet)*pool*breathe*face;
      if(uHorizon==19) {
        scatter*=.84+.19*sin(1.79*t+s.z);
        if(abs(s.w-4.6)<.01) {
          vec2 bloom=floorAt-(s.xz-eye.xz*s.y/eye.y);
          light+=hue*safe*(.86*exp(-2.9*dot(bloom,bloom))+.32*pool*ground);
        }
      }
      if(uHorizon==20) {
        vec2 spread=delta*vec2(1.04,.39);
        float wave=sin(p.z*16.+.97*t+noise(p.xz*2.)*5.);
        light+=hue*exp(-dot(spread,spread)*.58)*pool*safe*ground*
          (hit.kind==3?.77+.47*wave:.39+.12*wave);
        if(abs(s.w-4.5)<.01 && hit.object==0) {
          float sway=.86+.14*sin(t*1.1+s.x*.7);
          light+=hue*exp(-dot(delta,delta)*.22)*pool*sway*safe*ground*.36;
        }
      }
      if(uHorizon==21 && hit.object==0) {
        float den=exp(-abs(delta.x)*.98-abs(delta.y-.84)*.56);
        light+=hue*den*pool*safe*ground*(.73+.1*sin(t*2.+s.x));
        if(abs(s.w-5.2)<.01) {
          float cone=exp(-dot(delta,delta)*.17);
          light+=hue*cone*pool*safe*ground*(.29+.26*uNight);
        }
      }
      if(uHorizon==22 && abs(s.w-4.24)<.01 && hit.object==0) {
        float panes=smoothstep(.03,.36,cos((delta.x+.51*delta.y)*4.95));
        light+=hue*panes*pool*safe*ground*smoothstep(-.2,.62,delta.y)*(.17+.56*uNight);
      }
      if(uHorizon==23) {
        float lull=.87+.13*sin(t*.92+s.x*.55+s.z*.31);
        scatter*=lull;
        if(hit.object==0 && (abs(s.w-3.85)<.01 || abs(s.w-5.15)<.01)) {
          float warmPool=exp(-dot(delta,delta)*(abs(s.w-5.15)<.01?.19:.34));
          light+=hue*warmPool*lull*safe*ground*(.26+.42*uNight);
        }
      }
      if(uHorizon==24) {
        float ovenFlick=.9+.1*sin(t*3.1+s.x*.8)+.06*cos(t*5.4+s.z);
        scatter*=ovenFlick;
        if(hit.object==0 && (abs(s.w-5.45)<.01 || abs(s.w-4.35)<.01)) {
          float warmPool=exp(-dot(delta,delta)*(abs(s.w-5.45)<.01?.17:.28));
          light+=hue*warmPool*ovenFlick*safe*ground*(.3+.44*uNight);
        } else if(hit.object==0 && abs(s.w-4.15)<.01) {
          float mist=exp(-dot(delta,delta)*.24);
          light+=hue*mist*safe*ground*(.22+.18*(1.-uNight));
        }
      }
      if(uHorizon==25) {
        float hush=.92+.08*sin(t*1.1+s.x*.42+s.z*.31);
        scatter*=hush;
        if(hit.object==0 && (abs(s.w-3.85)<.01 || abs(s.w-3.55)<.01)) {
          float poolK=exp(-dot(delta,delta)*(abs(s.w-3.85)<.01?.22:.26));
          light+=hue*poolK*hush*safe*ground*(.22+.24*(1.-uNight));
        }
      }
      if(uHorizon==26) {
        float calm=.93+.07*sin(t*.9+s.x*.37+s.z*.29);
        scatter*=calm;
        if(hit.object==0 && (abs(s.w-4.65)<.01 || abs(s.w-3.75)<.01 || abs(s.w-3.6)<.01)) {
          float poolS=exp(-dot(delta,delta)*(abs(s.w-4.65)<.01?.18:.28));
          light+=hue*poolS*calm*safe*ground*(.2+.24*(1.-uNight));
        }
      }
      if(uHorizon==27) {
        float fest=.9+.1*sin(t*2.4+s.x*.52+s.z*.41);
        scatter*=fest;
        if(hit.object==0 && (abs(s.w-4.65)<.01 || abs(s.w-3.9)<.01)) {
          float poolB=exp(-dot(delta,delta)*(abs(s.w-4.65)<.01?.17:.25));
          light+=hue*poolB*fest*safe*ground*(.24+.28*(1.-uNight));
        }
      }
      if(uHorizon==28) {
        float hush=.92+.08*sin(t*1.15+s.x*.4+s.z*.31);
        scatter*=hush;
        if(hit.object==0 && (abs(s.w-4.45)<.01 || abs(s.w-3.65)<.01)) {
          float poolA=exp(-dot(delta,delta)*(abs(s.w-4.45)<.01?.18:.28));
          light+=hue*poolA*hush*safe*ground*(.22+.32*uNight);
        }
      }
      if(uHorizon==29) {
        float steady=.94+.06*sin(t*1.6+s.x*.35+s.z*.29);
        scatter*=steady;
        if(hit.object==0 && (abs(s.w-4.75)<.01 || abs(s.w-3.65)<.01)) {
          float poolC=exp(-dot(delta,delta)*(abs(s.w-4.75)<.01?.16:.26));
          light+=hue*poolC*steady*safe*ground*(.24+.28*(1.-uNight));
        }
      }
      if(uHorizon==30) {
        float draft=.9+.1*sin(t*2.1+s.x*.42+s.z*.31);
        scatter*=draft;
        if(hit.object==0 && (abs(s.w-4.55)<.01 || abs(s.w-4.15)<.01)) {
          float poolT=exp(-dot(delta,delta)*(abs(s.w-4.55)<.01?.17:.2));
          light+=hue*poolT*draft*safe*ground*(.28+.32*(1.-uNight));
        }
      }
      if(uHorizon==31) {
        float still=.94+.06*sin(t*.9+s.x*.35+s.z*.27);
        scatter*=still;
        if(hit.object==0 && (abs(s.w-4.35)<.01 || abs(s.w-3.6)<.01)) {
          float poolK=exp(-dot(delta,delta)*(abs(s.w-4.35)<.01?.18:.24));
          light+=hue*poolK*still*safe*ground*(.24+.28*(1.-uNight));
        }
      }
      if(uHorizon==32) {
        float crisp=.95+.05*sin(t*1.4+s.x*.4+s.z*.3);
        scatter*=crisp;
        if(hit.object==0 && (abs(s.w-4.1)<.01 || abs(s.w-3.8)<.01)) {
          float poolF=exp(-dot(delta,delta)*(abs(s.w-4.1)<.01?.2:.24));
          light+=hue*poolF*crisp*safe*ground*(.26+.3*(1.-uNight));
        }
      }
      if(uHorizon==33) {
        float hush=.92+.08*sin(t*1.05+s.x*.37+s.z*.29);
        scatter*=hush;
        if(hit.object==0 && (abs(s.w-4.1)<.01 || abs(s.w-3.9)<.01)) {
          float poolU=exp(-dot(delta,delta)*(abs(s.w-4.1)<.01?.19:.22));
          light+=hue*poolU*hush*safe*ground*(.25+.3*(1.-uNight));
        }
      }
      if(uHorizon==13) scatter*=.68+.27*sin(t*1.33+s.x);
      if(uHorizon==14) {
        scatter*=.69/breathe;
        vec2 lampCast=(p.xz-s.xz)*vec2(1.51,.57);
        float gleam=smoothstep(.31,.81,noise(p.xz*vec2(2.6,5.9)));
        if(hit.object==0)light+=hue*exp(-.54*dot(lampCast,lampCast))*(.18+.57*gleam)*safe;
      }
      if(uHorizon==16) scatter*=.86+.42*sin(t*2.36+s.x);
      if(uHorizon==17 && (hit.kind==3||hit.kind==5)) {
        vec2 poolAt=(p.xz-s.xz)*vec2(1.36,.51);
        float glint=.51+.49*sin(16.*p.z+.9*t+3.8*noise(p.xz*3.));
        light+=hue*exp(-dot(poolAt,poolAt))*(.28+.89*glint)*pool;
      }
      if(uHorizon==18) {
        float wick=.94+.1*sin(t*6.82+s.x)+.11*cos(t*4.13+s.z);
        light+=hue*wick*pool*(.17+.38*ground)*(.49+.63*uNight);
        scatter*=wick;
      }
      if(uHorizon==9) scatter*=.37+.43*uNight;
      if(uHorizon==12) scatter*=.57*(1.-.71*uNight);
      if(uHorizon==11 && s.w>3.) {
        float flame=1.+.21*sin(5.3*t+s.x)+.11*sin(t*9.7+s.z);
        vec2 spark=delta-vec2(.16*sin(4.2*t+p.y*3.5),.0);
        float plume=exp(-5.9*dot(spark,spark)-1.08*abs(p.y-s.y));
        light+=hue*plume*flame*safe;
        scatter*=flame*1.29;
      }
      if(uHorizon==6 && hit.kind==13) scatter*=.18;
      if(uHorizon==8) scatter*=.79+.49*pow(.5+.5*sin(s.x+s.z+t*1.4),2.);
      if(uHorizon==7 && hit.kind==3) {
        vec2 d=(p.xz-s.xz-vec2(0.,1.92))*vec2(.82,1.13);
        float r=length(d),splash=1.-smoothstep(.42,1.37,r);
        float arc=.5+.5*cos(r*21.-t*6.1);
        light+=vec3(.43,.79,1.)*splash*(.32+.56*arc+.27*sheet)*uHue[i].w;
      }
      if(hit.kind==13 || hit.kind==14) scatter *= .21;
      light += hue*scatter*(.66+ink*.77);
    }
    if(uHorizon==22 && abs(s.w-5.87)<.01) {
      vec2 d=floorAt-(s.xz-eye.xz*s.y/eye.y);
      float h=-d.y;
      if(h>0. && h<3.6 && p.y<s.y+h+.1) {
        float billow=noise(vec2(d.x*2.4+.28*t,h*1.91-t*1.55));
        float driftX=d.x+.23*h*h+.23*sin(3.2*h-2.6*t);
        float steam=exp(-driftX*driftX/(.09+.18*h))*(.19+.84*billow);
        light+=hue*steam*safe*smoothstep(.0,.32,h)*(1.-smoothstep(1.1,3.6,h));
      }
    }
    if(uHorizon==18 && abs(s.w-2.64)<.01) {
      // Project two curls of steam from the tea, not from the screen.
      vec2 d=floorAt-(s.xz-eye.xz*s.y/eye.y);
      float h=-d.y;
      if(h>0. && h<2.7 && p.y<s.y+h+.16) {
        float coil=.22*sin(4.1*h-t*2.28+s.x)+.09*sin(6.3*h-t*2.92);
        vec2 dist=vec2(d.x-.51-coil,d.x+.54+coil*.68);
        vec2 curls=exp(-dist*dist/(.027+.065*h));
        float cover=smoothstep(.01,.29,h)*(1.-smoothstep(.91,2.7,h));
        light+=vec3(.86,.82,.73)*dot(curls,vec2(.47,.32))*cover*safe*uHue[i].w;
      }
    }
    if(s.w<0.) {
      // Project the aperture and its footprint onto the same plane.
      // Truncate the shaft at the first opaque surface along the eye ray.
      vec2 start=s.xz-eye.xz*s.y/eye.y;
      vec2 axis=vec2(2.75,4.55)+eye.xz*s.y/eye.y;
      vec2 d=floorAt-start;
      float along=dot(d,axis)/dot(axis,axis);
      float side=dot(d,normalize(vec2(-axis.y,axis.x)));
      float width=.48+.9*clamp(along,.0,1.);
      float span=abs(side)/width;
      if(span<1.2 && along>-.06 && along<1.18) {
        float visibility=smoothstep(-.15,.29,s.y*(1.-along)-p.y+.16);
        float edge=(1.-smoothstep(.45,1.12,span))*smoothstep(-.05,.15,along);
        float threads=.68+.32*cos(13.*side/width+.47*sin(.61*t));
        vec3 glass=mix(hue,vec3(1.,.62,.24)*uHue[i].w,smoothstep(.22,.52,span)*.76);
        light += glass*edge*threads*visibility*(.19+.23*sheet)*(1.-smoothstep(.72,1.,along));
      }
      vec2 footprint=(p.xz-s.xz-vec2(2.75,4.55))*vec2(.71,.49);
      float r=length(footprint);
      if(r<1. && low>.01) {
        float panes=.56+.44*cos(10.*atan(footprint.y,footprint.x+.0001));
        light += mix(hue,vec3(.94,.48,.13)*uHue[i].w,panes)*low*
          (.22+.25*panes)*(1.-smoothstep(.61,1.,r));
      }
    }
  }
  // Polar light on ice and snow: rippled curtains with a narrow green
  // leading edge and a wider violet fringe, not a sky pasted onto the map.
  if(uPhenomena.x>0.) {
    float x=floorAt.x;
    float phase=.47*x+t*.38;
    float z=floorAt.y+.23*x+1.32*sin(phase)+.63*sin(.94*x-t*.22);
    float band=mod(z+.55*sin(t*.46)+5.5,11.)-5.5;
    float pleat=.48+.52*noise(vec2(x*3.1+.37*t,band*.19));
    float ribbon=exp(-1.36*abs(band))+.57*exp(-4.8*abs(band+.32));
    float fringe=exp(-.86*abs(band-1.69));
    vec3 polar=vec3(.045,.94,.66)*ribbon+vec3(.39,.18,.88)*fringe;
    light+=polar*(.24+.76*pleat)*(.14+.61*low)*uPhenomena.x;
  }
  if(uPhenomena.y>0.) {
    // Wind scours the ground in long fronts. Keep the road darker and
    // the upper storeys clearer than the sand moving at ankle height.
    vec2 q=floorAt-vec2(5.3,-.85)*t;
    q.y+=.16*q.x+.26*sin(.44*q.x+.37*t);
    float plume=noise(q*vec2(.12,.47))*.73+noise(q*vec2(.28,1.65))*.27;
    float line=noise(q*vec2(.57,7.4));
    float gust=smoothstep(.19,.77,plume+.082*line);
    float amount=uPhenomena.y*guard*(.15+.85*ground)*(.14+.65*gust);
    if(hit.kind==3) amount*=.28;
    vec3 gold=mix(vec3(.57,.25,.075),vec3(.96,.68,.32),line)*mix(1.,.58,uNight);
    ink=mix(ink,gold,amount*.88);
    paper=mix(paper,gold,amount*.62);
  }
  if(uHorizon==4 && uSquall>0.) {
    vec2 q=floorAt-vec2(6.2,-1.3)*t;
    q.y+=.21*q.x+.36*sin(q.x*.57+t);
    float wisp=smoothstep(.39,.82,noise(q*vec2(.14,1.64))*.73+noise(q*vec2(.37,7.1))*.27);
    light+=vec3(.53,.77,1.)*uSquall*wisp*(.09+.43*low)*(.61+.39*sheet);
  }
  light *= mix(.32,1.,safe);
  light /= 1.+.78*max(light.r,max(light.g,light.b));
  ink+=(1.-ink)*light;
  paper+=(1.-paper)*light*.62;
}
`;
