(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))t(i);new MutationObserver(i=>{for(const a of i)if(a.type==="childList")for(const s of a.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&t(s)}).observe(document,{childList:!0,subtree:!0});function o(i){const a={};return i.integrity&&(a.integrity=i.integrity),i.referrerPolicy&&(a.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?a.credentials="include":i.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function t(i){if(i.ep)return;i.ep=!0;const a=o(i);fetch(i.href,a)}})();const Nt=999999999;function bt(e){if(typeof e=="string"){const o=e.trim();if(/^-?\d+$/.test(o))return bt(Number.parseInt(o,10));let t=2166136261;for(let i=0;i<o.length;i++)t^=o.charCodeAt(i),t=Math.imul(t,16777619)>>>0;return t%(Nt+1)}return Number.isFinite(e)?Math.abs(Math.floor(e))%(Nt+1):1024}function Ut(e,n){let o=(e>>>0)+Math.imul(n>>>0,2654435769)>>>0;return o=Math.imul(o^o>>>16,2246822507)>>>0,o=Math.imul(o^o>>>13,3266489909)>>>0,(o^o>>>16)>>>0}function te(e){const n=bt(e);return{sceneSeed:n,formSeed:Ut(n,101)%(Nt+1),substrateSeed:Ut(n,211)%(Nt+1),detailSeed:Ut(n,307)%(Nt+1)}}class rt{state;constructor(n,o=0){this.state=Ut(bt(n),o^1367130551)||439041101}next(){this.state=this.state+1831565813>>>0;let n=this.state;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}range(n,o){return n+(o-n)*this.next()}signed(){return this.next()*2-1}int(n,o){return Math.floor(this.range(n,o+1))}gaussian(){const n=Math.max(1e-7,this.next()),o=this.next(),t=Math.sqrt(-2*Math.log(n))*Math.cos(2*Math.PI*o);return Math.max(-3,Math.min(3,t))}fork(n){return new rt(Ut(this.state,n),n)}}function xt(e,n,o,t){let i=Math.imul(e,374761393)+Math.imul(n,668265263)+Math.imul(o,2147483647)+Math.imul(t,1274126177)|0;return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967296}function G(e,n,o){return e<n?n:e>o?o:e}function _t(e,n,o){return e+(n-e)*o}function ht(e,n,o){const t=G((o-e)/(n-e),0,1);return t*t*(3-2*t)}function Ct(e,n,o){if(o<=1e-6)return Math.min(e,n);const t=G(.5+.5*(n-e)/o,0,1);return _t(n,e,t)-o*t*(1-t)}function ut(e,n){return[e[0]+n[0],e[1]+n[1],e[2]+n[2]]}function Jt(e,n){return[e[0]-n[0],e[1]-n[1],e[2]-n[2]]}function dt(e,n){return[e[0]*n,e[1]*n,e[2]*n]}function Pt(e,n){return e[0]*n[0]+e[1]*n[1]+e[2]*n[2]}function yt(e,n){return[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]]}function Ee(e){return Math.hypot(e[0],e[1],e[2])}function Pe(e,n){return Math.hypot(e[0]-n[0],e[1]-n[1],e[2]-n[2])}function et(e){const n=Math.hypot(e[0],e[1],e[2]);return n<1e-8?[0,1,0]:[e[0]/n,e[1]/n,e[2]/n]}function Ae(e,n,o,t,i,a,s,c,l,m,d){const w=e-t,C=n-i,P=o-a,E=s-t,A=c-i,F=l-a,M=E*E+A*A+F*F,L=M>1e-8?G((w*E+C*A+P*F)/M,0,1):0,U=w-E*L,u=C-A*L,g=P-F*L,v=m+(d-m)*L;return{dist:Math.hypot(U,u,g)-v,t:L}}function ft(e,n,o,t){const i=Math.floor(e),a=Math.floor(n),s=Math.floor(o),c=e-i,l=n-a,m=o-s,d=c*c*c*(c*(c*6-15)+10),w=l*l*l*(l*(l*6-15)+10),C=m*m*m*(m*(m*6-15)+10),P=xt(i,a,s,t),E=xt(i+1,a,s,t),A=xt(i,a+1,s,t),F=xt(i+1,a+1,s,t),M=xt(i,a,s+1,t),L=xt(i+1,a,s+1,t),U=xt(i,a+1,s+1,t),u=xt(i+1,a+1,s+1,t),g=P+(E-P)*d,v=A+(F-A)*d,I=M+(L-M)*d,S=U+(u-U)*d,p=g+(v-g)*w,r=I+(S-I)*w;return(p+(r-p)*C)*2-1}function it(e,n,o,t,i=4,a=2.05,s=.5){let c=0,l=.5,m=0,d=e,w=n,C=o;for(let P=0;P<i;P++)c+=l*ft(d,w,C,t+P*7919),m+=l,d*=a,w*=a,C*=a,l*=s;return m>0?c/m:0}function Rt(e,n,o,t,i=3){let a=0,s=.5,c=0,l=e,m=n,d=o;for(let w=0;w<i;w++){const C=1-Math.abs(ft(l,m,d,t+w*3571));a+=s*C*C,c+=s,l*=2.1,m*=2.1,d*=2.1,s*=.52}return c>0?a/c:0}function _e(e,n,o,t){const i=Math.floor(e),a=Math.floor(n),s=Math.floor(o);let c=1e9,l=1e9;for(let m=-1;m<=1;m++)for(let d=-1;d<=1;d++)for(let w=-1;w<=1;w++){const C=i+w,P=a+d,E=s+m,A=C+xt(C,P,E,t+17),F=P+xt(C,P,E,t+53),M=E+xt(C,P,E,t+97),L=A-e,U=F-n,u=M-o,g=Math.hypot(L,U,u);g<c?(l=c,c=g):g<l&&(l=g)}return{f1:c,edge:l-c}}function ee(e,n,o,t,i=.04){const a=t+11,s=t+131,c=t+257,l=.5/i,m=(ft(e,n+i,o,c)-ft(e,n-i,o,c))*l,d=(ft(e,n,o+i,s)-ft(e,n,o-i,s))*l,w=(ft(e,n,o+i,a)-ft(e,n,o-i,a))*l,C=(ft(e+i,n,o,c)-ft(e-i,n,o,c))*l,P=(ft(e+i,n,o,s)-ft(e-i,n,o,s))*l,E=(ft(e,n+i,o,a)-ft(e,n-i,o,a))*l;return[m-d,w-C,P-E]}function Re(){const e=new Float32Array(16);return e[0]=1,e[5]=1,e[10]=1,e[15]=1,e}function ce(e,n){const o=new Float32Array(16);for(let t=0;t<4;t++){const i=n[t*4],a=n[t*4+1],s=n[t*4+2],c=n[t*4+3];o[t*4]=e[0]*i+e[4]*a+e[8]*s+e[12]*c,o[t*4+1]=e[1]*i+e[5]*a+e[9]*s+e[13]*c,o[t*4+2]=e[2]*i+e[6]*a+e[10]*s+e[14]*c,o[t*4+3]=e[3]*i+e[7]*a+e[11]*s+e[15]*c}return o}function Le(e,n,o,t){const i=1/Math.tan(e*.5),a=1/(o-t),s=new Float32Array(16);return s[0]=i/Math.max(.01,n),s[5]=i,s[10]=(t+o)*a,s[11]=-1,s[14]=2*t*o*a,s}function Fe(e,n,o,t,i,a){const s=1/(e-n),c=1/(o-t),l=1/(i-a),m=new Float32Array(16);return m[0]=-2*s,m[5]=-2*c,m[10]=2*l,m[12]=(e+n)*s,m[13]=(t+o)*c,m[14]=(a+i)*l,m[15]=1,m}function le(e,n,o){const t=et(Jt(e,n));let i=yt(o,t);Ee(i)<1e-6?i=[1,0,0]:i=et(i);const a=yt(t,i),s=new Float32Array(16);return s[0]=i[0],s[1]=a[0],s[2]=t[0],s[3]=0,s[4]=i[1],s[5]=a[1],s[6]=t[1],s[7]=0,s[8]=i[2],s[9]=a[2],s[10]=t[2],s[11]=0,s[12]=-Pt(i,e),s[13]=-Pt(a,e),s[14]=-Pt(t,e),s[15]=1,s}function De(e){const n=new Float32Array(16),o=e[0],t=e[1],i=e[2],a=e[3],s=e[4],c=e[5],l=e[6],m=e[7],d=e[8],w=e[9],C=e[10],P=e[11],E=e[12],A=e[13],F=e[14],M=e[15],L=o*c-t*s,U=o*l-i*s,u=o*m-a*s,g=t*l-i*c,v=t*m-a*c,I=i*m-a*l,S=d*A-w*E,p=d*F-C*E,r=d*M-P*E,h=w*F-C*A,f=w*M-P*A,_=C*M-P*F;let x=L*_-U*f+u*h+g*r-v*p+I*S;return Math.abs(x)<1e-12?Re():(x=1/x,n[0]=(c*_-l*f+m*h)*x,n[1]=(i*f-t*_-a*h)*x,n[2]=(A*I-F*v+M*g)*x,n[3]=(C*v-w*I-P*g)*x,n[4]=(l*r-s*_-m*p)*x,n[5]=(o*_-i*r+a*p)*x,n[6]=(F*u-E*I-M*U)*x,n[7]=(d*I-C*u+P*U)*x,n[8]=(s*f-c*r+m*S)*x,n[9]=(t*r-o*f-a*S)*x,n[10]=(E*v-A*u+M*L)*x,n[11]=(w*u-d*v-P*L)*x,n[12]=(c*p-s*h-l*S)*x,n[13]=(o*h-t*p+i*S)*x,n[14]=(A*U-E*g-F*L)*x,n[15]=(d*g-w*U+C*L)*x,n)}const Bt=20;var N=(e=>(e[e.InkSlateRock=0]="InkSlateRock",e[e.OchreLimestone=1]="OchreLimestone",e[e.VolcanicBasalt=2]="VolcanicBasalt",e[e.WetGorgeStone=3]="WetGorgeStone",e[e.JadeCrystal=4]="JadeCrystal",e[e.AmethystCrystal=5]="AmethystCrystal",e[e.MineralVein=6]="MineralVein",e[e.AncientBark=7]="AncientBark",e[e.Heartwood=8]="Heartwood",e[e.RootWood=9]="RootWood",e[e.PineFoliage=10]="PineFoliage",e[e.MountainMoss=11]="MountainMoss",e[e.AlpineLichen=12]="AlpineLichen",e[e.MythicLotus=13]="MythicLotus",e[e.CeladonCoral=14]="CeladonCoral",e[e.SporeBud=15]="SporeBud",e[e.SpringWater=16]="SpringWater",e[e.WaterfallFoam=17]="WaterfallFoam",e[e.SpiritQiRime=18]="SpiritQiRime",e[e.HumusSoil=19]="HumusSoil",e))(N||{});function V(e){const n=Number.parseInt(e.replace("#",""),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}const Ve=[{id:0,nameVi:"Thạch Mặc Trầm Tích",family:"Địa chất",densityKgM3:2680,hardness:.82,ramp:[V("#121c29"),V("#233548"),V("#455b6e"),V("#7b919d"),V("#cad4cb")],clusterScale:[7.5,22,7.5],pattern:"strata",stepSharpness:.72,specular:.16,subsurface:0,emissive:0,clusterContrast:.22,debugColor:V("#4f7cac")},{id:1,nameVi:"Hoàng Nhai Đá Vôi",family:"Địa chất",densityKgM3:2520,hardness:.72,ramp:[V("#25201e"),V("#51443a"),V("#87745e"),V("#bda484"),V("#e8d8bc")],clusterScale:[6.5,19,6.5],pattern:"strata",stepSharpness:.68,specular:.12,subsurface:.02,emissive:0,clusterContrast:.24,debugColor:V("#d4a373")},{id:2,nameVi:"Huyền Nham Núi Lửa",family:"Địa chất",densityKgM3:2950,hardness:.92,ramp:[V("#0a0d13"),V("#141b25"),V("#242d3a"),V("#3d4a5a"),V("#687785")],clusterScale:[9,14,9],pattern:"strata",stepSharpness:.78,specular:.24,subsurface:0,emissive:0,clusterContrast:.2,debugColor:V("#3d405b")},{id:3,nameVi:"Thạch Thấp Khê",family:"Địa chất",densityKgM3:2740,hardness:.85,ramp:[V("#09131a"),V("#152832"),V("#284552"),V("#4b7380"),V("#a8d0d6")],clusterScale:[8,18,8],pattern:"strata",stepSharpness:.74,specular:.62,subsurface:0,emissive:0,clusterContrast:.18,debugColor:V("#2a6f97")},{id:4,nameVi:"Bích Ngọc Tinh Thể",family:"Khoáng vật",densityKgM3:3320,hardness:.95,ramp:[V("#072b2a"),V("#10615a"),V("#27a38d"),V("#6ed9b9"),V("#defff2")],clusterScale:[12,26,12],pattern:"crystalline",stepSharpness:.86,specular:.88,subsurface:.65,emissive:.08,clusterContrast:.16,debugColor:V("#2ec4b6")},{id:5,nameVi:"Tử Tinh Huyền Khoáng",family:"Khoáng vật",densityKgM3:2650,hardness:.9,ramp:[V("#191030"),V("#3d2569"),V("#754aab"),V("#b685e3"),V("#f2deff")],clusterScale:[11,24,11],pattern:"crystalline",stepSharpness:.86,specular:.85,subsurface:.58,emissive:.07,clusterContrast:.16,debugColor:V("#9d4edd")},{id:6,nameVi:"Kim Mạch Khoáng Thạch",family:"Khoáng vật",densityKgM3:4100,hardness:.88,ramp:[V("#2b1d0c"),V("#5e3f17"),V("#a3742b"),V("#dbb050"),V("#fcf0b8")],clusterScale:[14,14,14],pattern:"crystalline",stepSharpness:.82,specular:.78,subsurface:.1,emissive:.06,clusterContrast:.22,debugColor:V("#e9c46a")},{id:7,nameVi:"Cổ Tùng Bì Mộc",family:"Thực vật",densityKgM3:740,hardness:.58,ramp:[V("#191210"),V("#36241d"),V("#5b3e30"),V("#85604a"),V("#b89477")],clusterScale:[24,6,24],pattern:"fibrous",stepSharpness:.62,specular:.08,subsurface:0,emissive:0,clusterContrast:.28,debugColor:V("#8d5b4c")},{id:8,nameVi:"Tâm Mộc Cổ Thụ",family:"Thực vật",densityKgM3:820,hardness:.64,ramp:[V("#2d1810"),V("#5c3422"),V("#91593a"),V("#c2855c"),V("#e6c298")],clusterScale:[18,18,18],pattern:"organic",stepSharpness:.66,specular:.12,subsurface:.05,emissive:0,clusterContrast:.24,debugColor:V("#c97d60")},{id:9,nameVi:"Bàn Căn Thổ Mộc",family:"Thực vật",densityKgM3:790,hardness:.62,ramp:[V("#161411"),V("#302922"),V("#524638"),V("#7a6953"),V("#a8967d")],clusterScale:[20,7,20],pattern:"fibrous",stepSharpness:.62,specular:.09,subsurface:0,emissive:0,clusterContrast:.26,debugColor:V("#7f6a52")},{id:10,nameVi:"Tùng Châm Bích Tán",family:"Thực vật",densityKgM3:320,hardness:.22,ramp:[V("#0a2422"),V("#14453d"),V("#26735b"),V("#50a173"),V("#a8d993")],clusterScale:[16,16,16],pattern:"foliage",stepSharpness:.56,specular:.1,subsurface:.52,emissive:0,clusterContrast:.25,debugColor:V("#2d936c")},{id:11,nameVi:"Sơn Đài Rêu Mềm",family:"Sinh thái phủ",densityKgM3:240,hardness:.15,ramp:[V("#0e2418"),V("#1f4d2b"),V("#3e7d3c"),V("#71ab50"),V("#bddc7e")],clusterScale:[20,20,20],pattern:"foliage",stepSharpness:.52,specular:.06,subsurface:.25,emissive:0,clusterContrast:.26,debugColor:V("#70e000")},{id:12,nameVi:"Thạch Y Địa Y",family:"Sinh thái phủ",densityKgM3:260,hardness:.2,ramp:[V("#222e28"),V("#425c50"),V("#6e8f7a"),V("#a2ba9c"),V("#d8e3c8")],clusterScale:[18,18,18],pattern:"foliage",stepSharpness:.58,specular:.08,subsurface:.15,emissive:0,clusterContrast:.22,debugColor:V("#b5e48c")},{id:13,nameVi:"Quỳnh Liên Linh Phiến",family:"Sinh cơ huyền ảo",densityKgM3:480,hardness:.36,ramp:[V("#291229"),V("#63274a"),V("#b04d6c"),V("#e69194"),V("#ffe7d1")],clusterScale:[14,10,14],pattern:"organic",stepSharpness:.56,specular:.26,subsurface:.72,emissive:.09,clusterContrast:.18,debugColor:V("#f28482")},{id:14,nameVi:"San Hô Bích Cốt",family:"Sinh cơ huyền ảo",densityKgM3:1180,hardness:.68,ramp:[V("#0b242c"),V("#1a4f5a"),V("#368a91"),V("#77c4c4"),V("#d1f5ee")],clusterScale:[18,9,18],pattern:"fibrous",stepSharpness:.64,specular:.34,subsurface:.42,emissive:.06,clusterContrast:.2,debugColor:V("#48cae4")},{id:15,nameVi:"Linh Bào Huỳnh Quang",family:"Sinh cơ huyền ảo",densityKgM3:290,hardness:.25,ramp:[V("#283818"),V("#5f8c2a"),V("#aad448"),V("#e4f781"),V("#ffffd1")],clusterScale:[16,16,16],pattern:"organic",stepSharpness:.5,specular:.25,subsurface:.85,emissive:.34,clusterContrast:.14,debugColor:V("#e9ff70")},{id:16,nameVi:"Thanh Tuyền Lưu Thủy",family:"Chất lỏng",densityKgM3:1e3,hardness:.02,ramp:[V("#07222c"),V("#0e4959"),V("#1d7d8a"),V("#58bac0"),V("#d1f2f4")],clusterScale:[10,10,10],pattern:"fluid",stepSharpness:.42,specular:.92,subsurface:.6,emissive:0,clusterContrast:.14,debugColor:V("#00b4d8")},{id:17,nameVi:"Bộc Bố Bạch Ba",family:"Chất lỏng",densityKgM3:420,hardness:.01,ramp:[V("#496c7a"),V("#7fa5b0"),V("#b7d4db"),V("#e3f3f5"),V("#ffffff")],clusterScale:[14,14,14],pattern:"fluid",stepSharpness:.58,specular:.35,subsurface:.75,emissive:.04,clusterContrast:.18,debugColor:V("#caf0f8")},{id:18,nameVi:"Ngưng Linh Huyền Băng",family:"Linh khí & Nguyên tố",densityKgM3:1850,hardness:.76,ramp:[V("#0d2638"),V("#1c5678"),V("#4297ba"),V("#8fdbf0"),V("#edfcff")],clusterScale:[14,22,14],pattern:"crystalline",stepSharpness:.76,specular:.82,subsurface:.72,emissive:.24,clusterContrast:.18,debugColor:V("#90e0ef")},{id:19,nameVi:"Thổ Nhưỡng Tầng Phủ",family:"Địa chất",densityKgM3:1450,hardness:.3,ramp:[V("#1a1511"),V("#362920"),V("#594536"),V("#7e654f"),V("#ab9175")],clusterScale:[15,15,15],pattern:"foliage",stepSharpness:.56,specular:.05,subsurface:0,emissive:0,clusterContrast:.24,debugColor:V("#6f4e37")}];function Ie(e){switch(e){case"strata":return 0;case"crystalline":return 1;case"fibrous":return 2;case"foliage":return 3;case"organic":return 4;case"fluid":return 5}}function ze(){const e=Bt,n=8,o=new Uint8Array(e*n*4),t=(i,a,s,c,l,m)=>{const d=(a*e+i)*4;o[d]=Math.max(0,Math.min(255,Math.round(s*255))),o[d+1]=Math.max(0,Math.min(255,Math.round(c*255))),o[d+2]=Math.max(0,Math.min(255,Math.round(l*255))),o[d+3]=Math.max(0,Math.min(255,Math.round(m*255)))};for(let i=0;i<Bt;i++){const a=Ve[i];for(let s=0;s<5;s++){const c=a.ramp[s];t(i,s,c[0],c[1],c[2],1)}t(i,5,a.stepSharpness,a.specular,a.subsurface,a.emissive),t(i,6,a.clusterScale[0]/32,a.clusterScale[1]/32,a.clusterScale[2]/32,Ie(a.pattern)/7),t(i,7,a.debugColor[0],a.debugColor[1],a.debugColor[2],a.clusterContrast)}return{width:e,height:n,data:o}}class vt{nx;ny;nz;boundsMin;boundsMax;cellSize;sdf;material;stratum;aux;flow;constructor(n,o,t,i,a){this.nx=n,this.ny=o,this.nz=t,this.boundsMin=[i[0],i[1],i[2]],this.boundsMax=[a[0],a[1],a[2]],this.cellSize=[(a[0]-i[0])/Math.max(1,n-1),(a[1]-i[1])/Math.max(1,o-1),(a[2]-i[2])/Math.max(1,t-1)];const s=n*o*t;this.sdf=new Float32Array(s),this.sdf.fill(10),this.material=new Uint8Array(s),this.stratum=new Float32Array(s),this.aux=new Float32Array(s),this.flow=new Float32Array(s*3);for(let c=0;c<s;c++)this.flow[c*3]=1}index(n,o,t){return n+this.nx*(o+this.ny*t)}worldPos(n,o,t){return[this.boundsMin[0]+n*this.cellSize[0],this.boundsMin[1]+o*this.cellSize[1],this.boundsMin[2]+t*this.cellSize[2]]}setCell(n,o,t,i,a,s,c,l=1,m=0,d=0){const w=this.index(n,o,t);this.sdf[w]=i,this.material[w]=a,this.stratum[w]=s,this.aux[w]=c;const C=w*3;this.flow[C]=l,this.flow[C+1]=m,this.flow[C+2]=d}sampleSdf(n,o,t){const i=G((n-this.boundsMin[0])/this.cellSize[0],0,this.nx-1.0001),a=G((o-this.boundsMin[1])/this.cellSize[1],0,this.ny-1.0001),s=G((t-this.boundsMin[2])/this.cellSize[2],0,this.nz-1.0001),c=Math.floor(i),l=Math.floor(a),m=Math.floor(s),d=i-c,w=a-l,C=s-m,P=Math.min(this.nx-1,c+1),E=Math.min(this.ny-1,l+1),A=Math.min(this.nz-1,m+1),F=this.sdf,M=F[this.index(c,l,m)],L=F[this.index(P,l,m)],U=F[this.index(c,E,m)],u=F[this.index(P,E,m)],g=F[this.index(c,l,A)],v=F[this.index(P,l,A)],I=F[this.index(c,E,A)],S=F[this.index(P,E,A)],p=M+(L-M)*d,r=U+(u-U)*d,h=g+(v-g)*d,f=I+(S-I)*d,_=p+(r-p)*w,x=h+(f-h)*w;return _+(x-_)*C}sampleGradientNormal(n,o,t){const i=this.cellSize[0]*.85,a=this.cellSize[1]*.85,s=this.cellSize[2]*.85,c=this.sampleSdf(n+i,o,t)-this.sampleSdf(n-i,o,t),l=this.sampleSdf(n,o+a,t)-this.sampleSdf(n,o-a,t),m=this.sampleSdf(n,o,t+s)-this.sampleSdf(n,o,t-s),d=Math.hypot(c,l,m);return d<1e-6?[0,1,0]:[c/d,l/d,m/d]}sampleVolumetricAO(n,o,t,i,a,s){const c=Math.min(this.cellSize[0],this.cellSize[1],this.cellSize[2]);let l=0,m=0;const d=[1.4,3,5.4,8.2];for(let A=0;A<d.length;A++){const F=d[A]*c,M=this.sampleSdf(n+i*F,o+a*F,t+s*F),L=F,U=G((L-M)/Math.max(.05,L),0,1),u=1/(A+1);l+=U*u,m+=u}const w=4.5*c,C=this.sampleSdf(n+i*c,o+w,t+s*c),P=G((w-C)/w,0,1)*.45,E=G(l/Math.max(1e-5,m)*.85+P,0,.92);return G(1-E*.82,.16,1)}computeStats(){const n=this.nx*this.ny*this.nz;let o=0;const t=new Set;for(let a=0;a<n;a++)this.sdf[a]<=0&&(o++,t.add(this.material[a]));const i=this.cellSize[0]*this.cellSize[1]*this.cellSize[2];return{cellCount:n,solidCells:o,volumeUnits:o*i,uniqueMaterials:Array.from(t).sort((a,s)=>a-s)}}packForSliceTexture(){const{nx:n,ny:o,nz:t}=this,i=new Uint8Array(n*o*t*4),a=Math.hypot(this.boundsMax[0]-this.boundsMin[0],this.boundsMax[1]-this.boundsMin[1],this.boundsMax[2]-this.boundsMin[2]),s=1/Math.max(.25,a*.18);for(let c=0;c<n*o*t;c++){const l=this.sdf[c],m=G(.5-l*s*.5,0,1),d=c*4;i[d]=Math.round(m*255),i[d+1]=Math.round(G(this.material[c],0,Bt-1)/(Bt-1)*255),i[d+2]=Math.round(G(this.stratum[c],0,1)*255),i[d+3]=Math.round(G(this.aux[c],0,1)*255)}return{width:n,height:o,depth:t,boundsMin:[...this.boundsMin],boundsMax:[...this.boundsMax],data:i,kind:"solid_slice"}}}const Qt=14,he=12;class qt{verts=[];inds=[];minX=1/0;minY=1/0;minZ=1/0;maxX=-1/0;maxY=-1/0;maxZ=-1/0;addVertex(n,o,t,i,a,s,c,l,m,d,w,C,P,E=.5){const A=this.verts.length/Qt;return this.verts.push(n,o,t,i,a,s,c,l,m,d,w,C,P,E),n<this.minX&&(this.minX=n),o<this.minY&&(this.minY=o),t<this.minZ&&(this.minZ=t),n>this.maxX&&(this.maxX=n),o>this.maxY&&(this.maxY=o),t>this.maxZ&&(this.maxZ=t),A}addTriangle(n,o,t){this.inds.push(n,o,t)}addQuad(n,o,t,i){this.inds.push(n,o,t,n,t,i)}get vertexCount(){return this.verts.length/Qt}get triangleCount(){return this.inds.length/3}build(n,o,t){const i=this.verts.length===0;return{name:n,layer:o,vertices:new Float32Array(this.verts),indices:new Uint32Array(this.inds),boundsMin:i?[0,0,0]:[this.minX,this.minY,this.minZ],boundsMax:i?[0,0,0]:[this.maxX,this.maxY,this.maxZ],doubleSided:t?.doubleSided,translucent:t?.translucent}}}class lt{data=[];add(n,o,t,i,a,s,c,l,m,d,w,C){const P=et([a,s,c]);this.data.push(n,o,t,i,P[0],P[1],P[2],l,m,d,w,C)}get count(){return this.data.length/he}build(n,o,t,i=0,a=1,s=0){return{name:n,layer:o,shape:t,instances:new Float32Array(this.data),count:this.count,swayAmplitude:i,swaySpeed:a,orbitSpeed:s}}}class Lt{verts=[];addSegment(n,o,t,i,a,s=.9){this.verts.push(n[0],n[1],n[2],t,i,a,s,o[0],o[1],o[2],t,i,a,s)}build(n){return{name:n,vertices:new Float32Array(this.verts),vertexCount:this.verts.length/7}}}function Ne(e){const n=[],o=[],t=(a,s,c,l,m,d,w,C,P)=>{const E=s[0]-a[0],A=s[1]-a[1],F=s[2]-a[2],M=c[0]-a[0],L=c[1]-a[1],U=c[2]-a[2],u=et([A*U-F*L,F*M-E*U,E*L-A*M]),g=n.length/8;n.push(a[0],a[1],a[2],u[0],u[1],u[2],l,w,s[0],s[1],s[2],u[0],u[1],u[2],m,C,c[0],c[1],c[2],u[0],u[1],u[2],d,P),o.push(g,g+1,g+2)},i=(a,s,c,l,m,d,w=0,C=0,P=.5)=>{const E=[a+w,s+m,c+C],A=[a-w*.4,s-m*.65,c-C*.4],F=[],M=4;for(let L=0;L<M;L++){const U=L/M*Math.PI*2+.35,u=.88+.22*Math.sin(L*2.1);F.push([a+Math.cos(U)*l*u,s+m*.08*Math.cos(L*1.7),c+Math.sin(U)*d*u])}for(let L=0;L<M;L++){const U=F[L],u=F[(L+1)%M];t(U,u,E,P,P,1,.55,.55,1),t(u,U,A,P,P,.15,.55,.55,0)}};if(e==="pine_frond_cluster")i(0,.18,0,.96,.36,.88,.08,.04,.72),i(.46,-.02,.28,.64,.26,.58,.16,.1,.54),i(-.44,.02,-.26,.62,.26,.56,-.14,-.1,.52);else if(e==="moss_tuft")i(0,.08,0,.76,.4,.72,0,0,.72),i(.36,.02,.22,.5,.28,.46,.06,.04,.56);else if(e==="crystal_needle"){const d=[],w=[];for(let E=0;E<6;E++){const A=E/6*Math.PI*2,F=.26*(E%2===0?1.05:.92);d.push([Math.cos(A)*F,-.18,Math.sin(A)*F]),w.push([Math.cos(A)*F*.86,.72,Math.sin(A)*F*.86])}const C=[.02,1.15,-.01],P=[0,-.18-.12,0];for(let E=0;E<6;E++){const A=(E+1)%6;t(d[E],d[A],w[A],.25,.25,.78,.1,.1,.75),t(d[E],w[A],w[E],.25,.78,.78,.1,.75,.75),t(w[E],w[A],C,.78,.78,1,.75,.75,1),t(d[A],d[E],P,.25,.25,.08,.1,.1,0)}}else if(e==="rock_chip"||e==="qi_shard"){const a=e==="qi_shard"?1.45:.72;i(0,0,0,.65,.55*a,.48,.18,-.1,.62),i(.24,-.1*a,.16,.36,.34*a,.32,.12,.08,.45)}else e==="lotus_spore_bud"?(i(0,.18,0,.44,.52,.44,.03,0,.82),i(0,-.22,0,.56,.22,.56,0,0,.42)):(i(0,.05,0,.48,.58,.48,.04,.02,.85),i(.26,-.14,.18,.32,.32,.32,0,0,.72));return{vertices:new Float32Array(n),indices:new Uint16Array(o)}}const Xt=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],Ue=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];function St(e,n,o,t={}){const{nx:i,ny:a,nz:s}=e,c=i-1,l=a-1,m=s-1,d=new Int32Array(c*l*m);d.fill(-1);const w=(r,h,f)=>r+c*(h+l*f),C=[],P=new Float32Array(8),E=new Uint8Array(8),A=t.materialFilter,F=G(t.edgeSharpness??.25,0,.9);for(let r=0;r<m;r++)for(let h=0;h<l;h++)for(let f=0;f<c;f++){let _=0,x=1e9,T=0;for(let q=0;q<8;q++){const[$,J,Q]=Xt[q],tt=e.index(f+$,h+J,r+Q),nt=e.sdf[tt],ot=e.material[tt],st=nt<0&&(!A||A(ot));P[q]=A&&nt<0&&!A(ot)?Math.abs(nt)+.05:nt,E[q]=ot,st&&(_|=1<<q,nt<x&&(x=nt,T=q))}if(_===0||_===255)continue;let y=0,D=0,b=0,R=0;for(let q=0;q<12;q++){const[$,J]=Ue[q],Q=(_&1<<$)!==0,tt=(_&1<<J)!==0;if(Q===tt)continue;const nt=P[$],ot=P[J],st=nt-ot,at=Math.abs(st)>1e-6?G(nt/st,.02,.98):.5,ct=Xt[$],mt=Xt[J];y+=f+ct[0]+(mt[0]-ct[0])*at,D+=h+ct[1]+(mt[1]-ct[1])*at,b+=r+ct[2]+(mt[2]-ct[2])*at,R++}if(R===0)continue;let k=y/R,Y=D/R,X=b/R,j=e.boundsMin[0]+k*e.cellSize[0],W=e.boundsMin[1]+Y*e.cellSize[1],O=e.boundsMin[2]+X*e.cellSize[2];if(!A){const q=e.sampleSdf(j,W,O),$=e.sampleGradientNormal(j,W,O),J=Math.min(e.cellSize[0],e.cellSize[1],e.cellSize[2])*.45,Q=G(q,-J,J)*(1-F*.45);j-=$[0]*Q,W-=$[1]*Q,O-=$[2]*Q}const[B,K,z]=Xt[T],H=e.index(f+B,h+K,r+z),Z=H*3;d[w(f,h,r)]=C.length,C.push({x:j,y:W,z:O,matId:E[T],stratum:e.stratum[H],aux:e.aux[H],fx:e.flow[Z],fy:e.flow[Z+1],fz:e.flow[Z+2]})}if(C.length===0)return new qt().build(n,o);const M=[],L=(r,h,f)=>{const _=e.index(r,h,f);return e.sdf[_]>=0?!1:!A||A(e.material[_])};for(let r=1;r<m;r++)for(let h=1;h<l;h++)for(let f=1;f<c;f++){const _=L(f,h,r);if(f<c){const x=L(f+1,h,r);if(_!==x){const T=d[w(f,h-1,r-1)],y=d[w(f,h,r-1)],D=d[w(f,h,r)],b=d[w(f,h-1,r)];T>=0&&y>=0&&D>=0&&b>=0&&(_?M.push(T,y,D,b):M.push(T,b,D,y))}}if(h<l){const x=L(f,h+1,r);if(_!==x){const T=d[w(f-1,h,r-1)],y=d[w(f-1,h,r)],D=d[w(f,h,r)],b=d[w(f,h,r-1)];T>=0&&y>=0&&D>=0&&b>=0&&(_?M.push(T,y,D,b):M.push(T,b,D,y))}}if(r<m){const x=L(f,h,r+1);if(_!==x){const T=d[w(f-1,h-1,r)],y=d[w(f,h-1,r)],D=d[w(f,h,r)],b=d[w(f-1,h,r)];T>=0&&y>=0&&D>=0&&b>=0&&(_?M.push(T,y,D,b):M.push(T,b,D,y))}}}const U=t.smoothPasses??1;if(U>0&&M.length>0){const r=C.length,h=new Float32Array(r),f=new Float32Array(r),_=new Float32Array(r),x=new Uint16Array(r),T=D=>{h.fill(0),f.fill(0),_.fill(0),x.fill(0);for(let b=0;b<M.length;b+=4){const R=M[b],k=M[b+1],Y=M[b+2],X=M[b+3],j=[[R,k],[k,Y],[Y,X],[X,R]];for(const[W,O]of j)h[W]+=C[O].x,f[W]+=C[O].y,_[W]+=C[O].z,x[W]++,h[O]+=C[W].x,f[O]+=C[W].y,_[O]+=C[W].z,x[O]++}for(let b=0;b<r;b++){const R=x[b];R>0&&(C[b].x+=(h[b]/R-C[b].x)*D,C[b].y+=(f[b]/R-C[b].y)*D,C[b].z+=(_[b]/R-C[b].z)*D)}},y=.28*(1-F*.6);for(let D=0;D<U;D++)T(y),T(-y*.96)}const u=C.length,g=new Float32Array(u),v=new Float32Array(u),I=new Float32Array(u),S=(r,h,f)=>{const _=C[r],x=C[h],T=C[f],y=x.x-_.x,D=x.y-_.y,b=x.z-_.z,R=T.x-_.x,k=T.y-_.y,Y=T.z-_.z,X=D*Y-b*k,j=b*R-y*Y,W=y*k-D*R;g[r]+=X,v[r]+=j,I[r]+=W,g[h]+=X,v[h]+=j,I[h]+=W,g[f]+=X,v[f]+=j,I[f]+=W};for(let r=0;r<M.length;r+=4){const h=M[r],f=M[r+1],_=M[r+2],x=M[r+3];S(h,f,_),S(h,_,x)}const p=new qt;for(let r=0;r<u;r++){const h=C[r],f=et([g[r],v[r],I[r]]);let _=f;if(!A){const y=e.sampleGradientNormal(h.x,h.y,h.z),D=.55-F*.3;_=et([f[0]*(1-D)+y[0]*D,f[1]*(1-D)+y[1]*D,f[2]*(1-D)+y[2]*D])}const x=e.sampleVolumetricAO(h.x,h.y,h.z,_[0],_[1],_[2]),T=t.scaleZoneFn?t.scaleZoneFn(h.x,h.y,h.z,_[0],_[1],_[2],h.matId):.45;p.addVertex(h.x,h.y,h.z,_[0],_[1],_[2],h.matId,h.stratum,h.aux,x,h.fx,h.fy,h.fz,T)}for(let r=0;r<M.length;r+=4)p.addQuad(M[r],M[r+1],M[r+2],M[r+3]);return p.build(n,o)}const ue={id:"geology",code:"A-01",familyVi:"Địa chất & Nền",titleVi:"Thanh Vân Đoạn Nhai",subtitleVi:"Vách núi trầm tích phân tầng, mái hẫng kiến tạo & thảm rêu sơn thủy",methodTitle:"Trường mật độ thể tích phân tầng 3D + Dual Surface Nets (bảo toàn địa tầng)",methodSummary:"Điêu khắc toàn khối vách đá và mái hẫng trong trường 3D với địa tầng uốn nếp, khe đứt gãy kiến tạo và bóc tách xói mòn; trích xuất bề mặt liên tục có Volumetric AO thực.",formSynthesisNote:"Trường thể tích 64×68×64, trích xuất Dual Surface Nets + Newton iso-projection.",visualApproxNote:"Cụm vi hình đá phiến xếp tầng khóa theo không gian địa tầng 3D; bóng tiếp xúc Volumetric AO.",verifiedSimNote:"Tổng hợp địa chất theo quy luật kiến tạo (chưa mô phỏng xói mòn thời gian thực — thuộc Giai đoạn D).",defaultSeeds:{sceneSeed:10824,formSeed:41082,substrateSeed:7319,detailSeed:90421},cameraPresets:[{id:"hero",label:"Toàn cảnh Nhai",target:[.1,2,0],yaw:.62,pitch:.24,distance:10.6},{id:"overhang",label:"Mái hẫng & Khe nứt",target:[.3,1.8,.6],yaw:1.25,pitch:-.05,distance:5.4},{id:"micro",label:"Cận cảnh Địa tầng",target:[-.4,2.8,.5],yaw:.22,pitch:.14,distance:4.1},{id:"top",label:"Đỉnh & Bố cục",target:[0,1.9,0],yaw:2.35,pitch:.72,distance:11.2}],lighting:{sunDir:et([.68,.5,.54]),sunColor:[1,.92,.76],skyTop:[.13,.25,.4],skyHorizon:[.66,.73,.72],fogColor:[.5,.6,.65],fogDensity:.022,ambientStrength:.68}};function ke(e){const n=performance.now(),o=new rt(e.formSeed,11),t=new rt(e.substrateSeed,23),i=new rt(e.detailSeed,37),a=o.range(0,Math.PI*2),s=Math.cos(a)*o.range(.55,1.05),c=Math.sin(a)*o.range(.55,1.05),l=o.range(4.2,4.9),m=a+o.range(1.9,2.8),d=Math.cos(m)*o.range(1.65,2.15),w=Math.sin(m)*o.range(1.65,2.15),C=o.range(2.3,3),P=o.range(-.24,.24),E=o.range(-.24,.24),A=o.range(0,Math.PI),F=Math.cos(A),M=Math.sin(A),L=54,U=58,u=54,g=new vt(L,U,u,[-4.1,-.4,-4.1],[4.1,5.4,4.1]);for(let O=0;O<u;O++){const B=g.boundsMin[2]+O*g.cellSize[2];for(let K=0;K<U;K++){const z=g.boundsMin[1]+K*g.cellSize[1],H=G(z/l,0,1.2),Z=Math.sin(G(H,0,1)*Math.PI*.92),q=s*Z*1.15,$=c*Z*1.15;for(let J=0;J<L;J++){const Q=g.boundsMin[0]+J*g.cellSize[0],tt=Q-q,nt=B-$,ot=Math.atan2(nt,tt),st=1+.22*Math.cos(ot*3+.5)+.12*Math.sin(ot*5-z*.45),at=1-.26*Math.exp(-Math.pow((z-1.35)/.72,2)),ct=1+.28*Math.exp(-Math.pow((z-3.05)/.85,2)),mt=(1.68*(1-G(H,0,1)*.62)+.26)*at*ct*st,pt=Math.hypot(tt*.88,nt*1.12)-mt,Vt=z-(l+.35),Ft=-.05-z,Et=Math.max(pt,Math.max(Vt,Ft)),At=Q-d,Ot=B-w,Yt=G(z/C,0,1.2),Gt=(1.12*(1-G(Yt,0,1)*.58)+.22)*(1+.18*Math.cos(Math.atan2(Ot,At)*4)),Zt=Math.max(Math.hypot(At,Ot)-Gt,Math.max(z-C,-.05-z));let gt=Ct(Et,Zt,.55);const jt=Math.sin(Q*.55+B*.42)*.28,wt=z+Q*P+B*E+jt,Dt=Math.sin(wt*5.2)*.14+Math.sin(wt*11.5)*.055;if(gt<.72&&gt>-.85){const Ht=it(Q*.55,z*.42,B*.55,e.formSeed+19,2)*.42,Wt=(Rt(Q*1.15,z*.62,B*1.15,e.formSeed+73,2)-.5)*.34,Te=Math.abs(tt*F+nt*M-.22+Math.sin(z*1.4)*.18),Ce=(1-ht(.02,.22,Te))*.24*ht(.4,1.6,z);gt=gt+Ht+Wt-Dt+Ce}const It=Math.max(Math.abs(Q)-3.65,Math.max(Math.abs(B)-3.65,Math.max(z-5.05,-.22-z)));It>0&&(gt=Math.max(gt,It));let zt=N.InkSlateRock,Kt=.25;if(gt<.25){const Ht=Math.sin(wt*2.8)+it(Q*.9,wt*1.4,B*.9,e.formSeed+109,1)*.5;if(zt=Ht>.22?N.OchreLimestone:N.InkSlateRock,z>.45&&gt>-.22){const Wt=it(Q*1.6,z*1.6,B*1.6,e.detailSeed+41,1);z>l*.65&&Wt>.18?(zt=N.AlpineLichen,Kt=.5):Wt>.32&&Dt>.05&&(zt=N.MountainMoss,Kt=.78)}z<.45&&Ht<-.15&&(zt=N.VolcanicBasalt)}const be=G((wt+.5)/6,0,1),ye=Math.cos(P),Se=-P*.6,we=Math.sin(E);g.setCell(J,K,O,gt,zt,be,Kt,ye,Se,we)}}}const v=new vt(44,22,44,[-5.6,-1.6,-5.6],[5.6,1.35,5.6]),I=t.range(-.08,.08),S=t.range(-.08,.08);for(let O=0;O<v.nz;O++){const B=v.boundsMin[2]+O*v.cellSize[2];for(let K=0;K<v.ny;K++){const z=v.boundsMin[1]+K*v.cellSize[1];for(let H=0;H<v.nx;H++){const Z=v.boundsMin[0]+H*v.cellSize[0],q=Math.hypot(Z*.96,B*1.04);if(q>5.3)continue;const $=Math.atan2(B,Z),J=4.65+.55*Math.cos($*3)+it(Z*.45,0,B*.45,e.substrateSeed+7,1)*.85,Q=.42*Math.exp(-q*q*.14)+it(Z*.55,0,B*.55,e.substrateSeed+31,2)*.46+Z*I+B*S,tt=Math.floor((Q+1)*3.2)/3.2-1,nt=Q*.65+tt*.35,ot=-1.25+q/Math.max(1,J)*1.05,st=Math.max(z-nt,Math.max(ot-z,q-J));let at=N.InkSlateRock;if(st<.25&&z>nt-.22){const ct=it(Z*1.2,.5,B*1.2,e.substrateSeed+101,1);at=ct>.14?N.MountainMoss:ct<-.22?N.HumusSoil:N.OchreLimestone}else z<-.45&&(at=N.VolcanicBasalt);v.setCell(H,K,O,st,at,G((z+1.5)/3,0,1),.3,1,0,0)}}}const p=performance.now(),r=St(g,"cliff_primary","primary",{edgeSharpness:.45,smoothPasses:1,scaleZoneFn:(O,B,K,z,H,Z,q)=>q===N.MountainMoss||q===N.AlpineLichen?.9:Math.abs(H)>.68||B>l*.72?.58:.22}),h=St(v,"cliff_substrate","substrate",{edgeSharpness:.38,smoothPasses:1,scaleZoneFn:(O,B,K,z,H)=>H>.65?.55:.2}),f=performance.now(),_=new lt,x=new lt,T=new lt,y=r.vertices,D=y.length/14;for(let O=0;O<420;O++){const B=i.int(0,Math.max(0,D-1))*14,K=y[B],z=y[B+1],H=y[B+2],Z=y[B+3],q=y[B+4],$=y[B+5],J=y[B+9];q>.58&&z>.35?i.next()<.7?x.add(K,z+.02,H,i.range(.14,.34),Z*.3,1,$*.3,i.range(0,Math.PI*2),i.next()>.3?N.MountainMoss:N.AlpineLichen,J,.5,i.next()):z>1.2&&T.add(K+Z*.06,z+.12,H+$*.06,i.range(.22,.44),Z*.35,.95,$*.35,i.range(0,Math.PI*2),N.PineFoliage,J,.6,i.next()):Math.abs(q)<.45&&z<1.5&&i.next()<.35&&_.add(K+Z*.04,z,H+$*.04,i.range(.12,.28),Z,q+.3,$,i.range(0,Math.PI*2),i.next()>.5?N.InkSlateRock:N.OchreLimestone,J,.3,i.next())}const b=h.vertices,R=b.length/14;for(let O=0;O<260;O++){const B=i.int(0,Math.max(0,R-1))*14,K=b[B],z=b[B+1],H=b[B+2],Z=b[B+3],q=b[B+4],$=b[B+5],J=b[B+9];if(q<.55||z<-.4)continue;const Q=Math.hypot(K,H);Q<1.2||Q>4.4||(i.next()<.58?_.add(K,z+.03,H,i.range(.14,.42),Z*.4+i.signed()*.3,.9,$*.4+i.signed()*.3,i.range(0,Math.PI*2),i.next()>.45?N.InkSlateRock:N.OchreLimestone,J,.3,i.next()):x.add(K,z+.02,H,i.range(.16,.38),Z*.2,1,$*.2,i.range(0,Math.PI*2),N.MountainMoss,J,.55,i.next()))}const k=new Lt;for(let O=.5;O<=l;O+=.75){const B=[-2.6,O- -2.6*P,-.4],K=[2.6,O-2.6*P,-.4];k.addSegment(B,K,.94,.74,.32,.85)}for(let O=.2;O<=l;O+=.65){const B=[-M,0,F],K=[B[0]*-2.2+F*.22,O,B[2]*-2.2+M*.22],z=[B[0]*2.2+F*.22,O,B[2]*2.2+M*.22];k.addSegment(K,z,.95,.35,.35,.9)}const Y=g.packForSliceTexture(),X=g.computeStats(),j=performance.now(),W=[_.build("cliff_talus_chips","companion","rock_chip",0,1),x.build("cliff_moss_cushions","companion","moss_tuft",.015,1.2),T.build("cliff_alpine_shrubs","companion","pine_frond_cluster",.06,1.5)];return{meta:ue,seeds:e,meshes:[r,h],clusters:W,researchLines:[k.build("geology_strata_faults")],sliceVolume:Y,gasVolume:null,fluidRuntime:null,timings:{fieldSynthesisMs:Number((p-n).toFixed(1)),surfaceExtractionMs:Number((f-p).toFixed(1)),microClusterMs:Number((j-f).toFixed(1)),totalMs:Number((j-n).toFixed(1))},matterMetrics:{volumeCellCount:X.cellCount,solidVoxelCount:X.solidCells,estimatedVolumeUnits:Number(X.volumeUnits.toFixed(2)),primaryTriangles:r.indices.length/3,substrateTriangles:h.indices.length/3,companionTriangles:0,microClusterCount:W.reduce((O,B)=>O+B.count,0),uniqueMaterialIds:X.uniqueMaterials,methodSignature:"stratified-3d-density-surface-nets"}}}function Be(e){const n=e.axis,o=Math.abs(n[1])<.9?[0,1,0]:[1,0,0],t=et(yt(o,n)),i=yt(n,t),a=new Float32Array(e.sides),s=new Float32Array(e.sides);for(let A=0;A<e.sides;A++){const F=A/e.sides*Math.PI*2+e.seedOffset;a[A]=Math.cos(F),s[A]=Math.sin(F)}const c=e.length+e.tipHeight,l=e.origin[0]+n[0]*c,m=e.origin[1]+n[1]*c,d=e.origin[2]+n[2]*c,w=e.origin[0]-n[0]*.3,C=e.origin[1]-n[1]*.3,P=e.origin[2]-n[2]*.3,E=e.radius+.35;return{spec:e,u:t,v:i,cosPlanes:a,sinPlanes:s,minX:Math.min(w,l)-E,maxX:Math.max(w,l)+E,minY:Math.min(C,m)-E,maxY:Math.max(C,m)+E,minZ:Math.min(P,d)-E,maxZ:Math.max(P,d)+E}}function Oe(e,n,o,t){if(e<t.minX||e>t.maxX||n<t.minY||n>t.maxY||o<t.minZ||o>t.maxZ)return 10;const i=t.spec,a=e-i.origin[0],s=n-i.origin[1],c=o-i.origin[2],l=i.axis,m=a*l[0]+s*l[1]+c*l[2],d=a-l[0]*m,w=s-l[1]*m,C=c-l[2]*m,P=d*t.u[0]+w*t.u[1]+C*t.u[2],E=d*t.v[0]+w*t.v[1]+C*t.v[2],A=G(m/Math.max(.05,i.length),0,1),F=Math.floor(A*i.stepCount)/Math.max(1,i.stepCount),M=i.radius*(1-i.taper*A-F*.08),L=Math.max(0,m-i.length),U=m>i.length?M*G(1-L/Math.max(.05,i.tipHeight),0,1):M;let u=-1e9;for(let I=0;I<i.sides;I++){const S=P*t.cosPlanes[I]+E*t.sinPlanes[I]-U;S>u&&(u=S)}const g=-m-.25,v=m-(i.length+i.tipHeight);return Math.max(u,Math.max(g,v))}function de(e,n,o,t){const i=new qt;for(const a of e){const s=et(a.axis),c=Math.abs(s[1])<.9?[0,1,0]:[1,0,0],l=et(yt(c,s)),m=yt(s,l),d=a.sides,w=[];for(let v=0;v<d;v++)w.push(a.radius*n.range(.84,1.14));const C=Math.max(3,a.stepCount+2),P=[],E=[];for(let v=0;v<C;v++){const I=v/(C-1),S=v>0&&v<C-1&&v%2===1?.93:1,p=-.22+I*(a.length+.22),r=(1-a.taper*I)*S,h=[];for(let f=0;f<d;f++){const _=f/d*Math.PI*2+a.seedOffset,x=w[f]*r,T=ut(ut(a.origin,dt(s,p)),ut(dt(l,Math.cos(_)*x),dt(m,Math.sin(_)*x)));h.push(T)}P.push(h),E.push(I)}const A=ut(dt(l,n.signed()*a.radius*.14),dt(m,n.signed()*a.radius*.14)),F=ut(ut(a.origin,dt(s,a.length+a.tipHeight)),A),M=ut(a.origin,dt(s,-.3)),L=(v,I,S,p,r,h,f,_)=>{const x=[I[0]-v[0],I[1]-v[1],I[2]-v[2]],T=[S[0]-v[0],S[1]-v[1],S[2]-v[2]];let y=et(yt(x,T));const D=[(v[0]+I[0]+S[0]+p[0])*.25-a.origin[0],(v[1]+I[1]+S[1]+p[1])*.25-a.origin[1],(v[2]+I[2]+S[2]+p[2])*.25-a.origin[2]],b=[D[0]-s[0]*Pt(D,s),D[1]-s[1]*Pt(D,s),D[2]-s[2]*Pt(D,s)];if(Pt(y,b)<0){y=[-y[0],-y[1],-y[2]];const R=i.addVertex(v[0],v[1],v[2],y[0],y[1],y[2],a.matId,r,r,f,s[0],s[1],s[2],.5),k=i.addVertex(p[0],p[1],p[2],y[0],y[1],y[2],a.matId,h,h,_,s[0],s[1],s[2],.5),Y=i.addVertex(S[0],S[1],S[2],y[0],y[1],y[2],a.matId,h,h,_,s[0],s[1],s[2],.5),X=i.addVertex(I[0],I[1],I[2],y[0],y[1],y[2],a.matId,r,r,f,s[0],s[1],s[2],.5);i.addQuad(R,k,Y,X)}else{const R=i.addVertex(v[0],v[1],v[2],y[0],y[1],y[2],a.matId,r,r,f,s[0],s[1],s[2],.5),k=i.addVertex(I[0],I[1],I[2],y[0],y[1],y[2],a.matId,r,r,f,s[0],s[1],s[2],.5),Y=i.addVertex(S[0],S[1],S[2],y[0],y[1],y[2],a.matId,h,h,_,s[0],s[1],s[2],.5),X=i.addVertex(p[0],p[1],p[2],y[0],y[1],y[2],a.matId,h,h,_,s[0],s[1],s[2],.5);i.addQuad(R,k,Y,X)}};for(let v=0;v<C-1;v++){const I=G(.32+E[v]*.68,.28,1),S=G(.32+E[v+1]*.68,.28,1);for(let p=0;p<d;p++){const r=(p+1)%d;L(P[v][p],P[v][r],P[v+1][r],P[v+1][p],E[v],E[v+1],I,S)}}const U=P[C-1];for(let v=0;v<d;v++){const I=(v+1)%d,S=U[v],p=U[I],r=[p[0]-S[0],p[1]-S[1],p[2]-S[2]],h=[F[0]-S[0],F[1]-S[1],F[2]-S[2]];let f=et(yt(r,h));if(Pt(f,s)<0){f=[-f[0],-f[1],-f[2]];const _=i.addVertex(S[0],S[1],S[2],f[0],f[1],f[2],a.matId,.92,.9,.94,s[0],s[1],s[2],.72),x=i.addVertex(F[0],F[1],F[2],f[0],f[1],f[2],a.matId,1,1,1,s[0],s[1],s[2],.9),T=i.addVertex(p[0],p[1],p[2],f[0],f[1],f[2],a.matId,.92,.9,.94,s[0],s[1],s[2],.72);i.addTriangle(_,x,T)}else{const _=i.addVertex(S[0],S[1],S[2],f[0],f[1],f[2],a.matId,.92,.9,.94,s[0],s[1],s[2],.72),x=i.addVertex(p[0],p[1],p[2],f[0],f[1],f[2],a.matId,.92,.9,.94,s[0],s[1],s[2],.72),T=i.addVertex(F[0],F[1],F[2],f[0],f[1],f[2],a.matId,1,1,1,s[0],s[1],s[2],.9);i.addTriangle(_,x,T)}}const u=P[0],g=[-s[0],-s[1],-s[2]];for(let v=0;v<d;v++){const I=(v+1)%d,S=u[v],p=u[I],r=i.addVertex(S[0],S[1],S[2],g[0],g[1],g[2],N.MineralVein,.05,.2,.3,s[0],s[1],s[2],.35),h=i.addVertex(M[0],M[1],M[2],g[0],g[1],g[2],N.MineralVein,0,.1,.25,s[0],s[1],s[2],.25),f=i.addVertex(p[0],p[1],p[2],g[0],g[1],g[2],N.MineralVein,.05,.2,.3,s[0],s[1],s[2],.35);i.addTriangle(r,h,f)}}return i.build(o,t)}const me={id:"mineral",code:"A-02",familyVi:"Khoáng vật & Tinh thể",titleVi:"Huyền Ngọc Tinh Quặng",subtitleVi:"Cụm tinh thể Bích Ngọc – Tử Tinh kết tinh theo mặt cát khai trên nền huyền nham",methodTitle:"Trường SDF mặt cát khai tinh thể dị hướng + Trích xuất cạnh sắc kết hợp địa chất nền",methodSummary:"Tách biệt bản chất rắn kết tinh với đá nền: tinh thể được kiến tạo từ các mặt cát khai lục giác/tinh hệ sắc nét có bậc sinh trưởng, liên kết hữu cơ với hốc huyền nham qua kim mạch.",formSynthesisNote:"Cắt mặt phẳng cát khai giải tích (Analytical Cleavage SDF) + trường thể tích hốc đá mẹ 48³.",visualApproxNote:"Cụm vi hình tinh thể bậc thang, phản xạ đặc trưng góc mặt cắt và truyền sáng ngọc nội khối.",verifiedSimNote:"Tổng hợp kết tinh hướng trục theo quy luật địa chất (chưa mô phỏng tăng trưởng nhiệt dịch thời gian thực).",defaultSeeds:{sceneSeed:22419,formSeed:58201,substrateSeed:14920,detailSeed:66712},cameraPresets:[{id:"hero",label:"Toàn cảnh Tinh Quặng",target:[0,1.75,0],yaw:.78,pitch:.3,distance:8.8},{id:"facets",label:"Mặt Cát Khai Cận cảnh",target:[.1,2.2,.2],yaw:.15,pitch:.16,distance:4.2},{id:"vein",label:"Mạch Liên Kết Đá Mẹ",target:[0,.9,.3],yaw:1.85,pitch:.12,distance:4.8},{id:"top",label:"Đối Xứng Cụm Ngọc",target:[0,1.5,0],yaw:2.8,pitch:.85,distance:9.2}],lighting:{sunDir:et([.56,.62,.55]),sunColor:[1,.95,.86],skyTop:[.09,.15,.26],skyHorizon:[.36,.47,.56],fogColor:[.24,.34,.42],fogDensity:.018,ambientStrength:.66}};function He(e){const n=performance.now(),o=new rt(e.formSeed,19),t=new rt(e.substrateSeed,43),i=new rt(e.detailSeed,71),a=[],s=o.range(0,Math.PI*2),c=o.next()>.68,l=c?N.AmethystCrystal:N.JadeCrystal,m=c?N.JadeCrystal:N.AmethystCrystal,d=o.range(.14,.3);a.push({origin:[0,.55,0],axis:et([Math.cos(s)*d,1,Math.sin(s)*d]),length:o.range(2.6,3.25),radius:o.range(.56,.68),sides:6,taper:.14,tipHeight:o.range(.75,1.05),stepCount:4,matId:l,seedOffset:o.range(0,Math.PI)});const w=o.int(6,8);for(let x=0;x<w;x++){const T=s+x/w*Math.PI*2+o.range(-.24,.24),y=o.range(.32,.72),D=o.range(.35,.92),b=x%3===1;a.push({origin:[Math.cos(T)*D,o.range(.42,.82),Math.sin(T)*D],axis:et([Math.cos(T)*y,1,Math.sin(T)*y]),length:o.range(1.35,2.35),radius:o.range(.28,.44),sides:b?5:6,taper:o.range(.1,.22),tipHeight:o.range(.45,.72),stepCount:o.int(2,4),matId:b?m:l,seedOffset:o.range(0,Math.PI)})}const C=o.int(10,14);for(let x=0;x<C;x++){const T=o.range(0,Math.PI*2),y=o.range(.55,1.15),D=o.range(.85,1.65);a.push({origin:[Math.cos(T)*D,o.range(.28,.76),Math.sin(T)*D],axis:et([Math.cos(T)*y,.85,Math.sin(T)*y]),length:o.range(.55,1.25),radius:o.range(.14,.26),sides:6,taper:.18,tipHeight:o.range(.24,.44),stepCount:2,matId:x%4===0?N.MineralVein:x%2===0?l:m,seedOffset:o.range(0,Math.PI)})}const P=a.map(Be),E=new vt(46,48,46,[-3.6,-1.2,-3.6],[3.6,4.6,3.6]),A=t.range(-.12,.12),F=t.range(-.12,.12),M=new vt(48,30,48,[-4.2,-1.35,-4.2],[4.2,2.15,4.2]),L=(x,T,y)=>{const D=Math.hypot(x*.94,y*1.06);if(D>3.9||T>2.25)return{d:Math.max(D-3.3,T-1.5),mat:N.VolcanicBasalt,vein:0};const b=Math.atan2(y,x),R=2.65+.55*Math.cos(b*3+.7)+.25*Math.sin(b*5),Y=.22+(.72*Math.exp(-Math.pow((D-1.85)/.82,2))+.48*Math.exp(-D*D*.35))+x*A+y*F,X=-1.05+D/Math.max(1,R)*.95,j=Math.max(T-Y,Math.max(X-T,D-R));if(j>.75)return{d:j,mat:N.VolcanicBasalt,vein:0};const W=(Rt(x*.95,T*.95,y*.95,e.substrateSeed+17,2)-.45)*.54,O=Y+W,B=X+it(x*.7,T*.7,y*.7,e.substrateSeed+59,1)*.22,K=Math.max(T-O,Math.max(B-T,D-R));let z=N.VolcanicBasalt,H=0;if(K<.25){const Z=Math.abs(Math.sin(b*3+it(x*1.1,T*1.1,y*1.1,e.formSeed+83,1)*2.2));H=(1-G(Z*4.5,0,1))*G(1-D/2.8,0,1),H>.32&&T>-.1?z=N.MineralVein:T>O-.16&&D>1.7&&it(x*1.8,T,y*1.8,e.detailSeed+13,1)>.28&&(z=N.AlpineLichen)}return{d:K,mat:z,vein:H}};for(let x=0;x<M.nz;x++){const T=M.boundsMin[2]+x*M.cellSize[2];for(let y=0;y<M.ny;y++){const D=M.boundsMin[1]+y*M.cellSize[1];for(let b=0;b<M.nx;b++){const R=M.boundsMin[0]+b*M.cellSize[0],k=L(R,D,T);M.setCell(b,y,x,k.d,k.mat,G((D+1.2)/3,0,1),k.vein,1,0,0)}}}for(let x=0;x<E.nz;x++){const T=E.boundsMin[2]+x*E.cellSize[2];for(let y=0;y<E.ny;y++){const D=E.boundsMin[1]+y*E.cellSize[1];for(let b=0;b<E.nx;b++){const R=E.boundsMin[0]+b*E.cellSize[0];let k=10,Y=l;for(let j=0;j<P.length;j++){const W=Oe(R,D,T,P[j]);W<k&&(k=W,Y=P[j].spec.matId)}const X=L(R,D,T);k<X.d?E.setCell(b,y,x,k,Y,G(D/4.2,0,1),.72,0,1,0):E.setCell(b,y,x,X.d,X.mat,G((D+1.2)/3,0,1),X.vein,1,0,0)}}}const U=performance.now(),u=de(a,o,"mineral_crystal_cluster","primary"),g=St(M,"mineral_basalt_host","substrate",{edgeSharpness:.52,smoothPasses:1,scaleZoneFn:(x,T,y,D,b,R,k)=>k===N.MineralVein?.82:k===N.AlpineLichen?.92:.25}),v=performance.now(),I=new lt,S=new lt;for(let x=0;x<165;x++){const T=i.range(0,Math.PI*2),y=i.range(.45,2.25),D=Math.cos(T)*y,b=Math.sin(T)*y;let R=1.6;for(;R>-.2&&M.sampleSdf(D,R,b)>0;)R-=.08;if(R<=-.15)continue;const k=i.range(.25,.95);I.add(D,R+.02,b,i.range(.14,.36),Math.cos(T)*k,1,Math.sin(T)*k,i.range(0,Math.PI*2),i.next()<.62?l:i.next()<.65?m:N.MineralVein,.85,.75,i.next())}for(let x=0;x<85;x++){const T=i.range(0,Math.PI*2),y=i.range(1.6,3),D=Math.cos(T)*y,b=Math.sin(T)*y;let R=1.5;for(;R>-.3&&M.sampleSdf(D,R,b)>0;)R-=.08;R<=-.25||S.add(D,R+.02,b,i.range(.12,.3),i.signed()*.5,1,i.signed()*.5,i.range(0,Math.PI*2),N.VolcanicBasalt,.72,.2,i.next())}const p=new Lt;for(const x of a){const T=ut(x.origin,dt(x.axis,x.length+x.tipHeight+.35)),y=x.matId===N.JadeCrystal;p.addSegment(x.origin,T,y?.25:.82,y?.96:.52,y?.8:.98,.95)}const r=E.packForSliceTexture(),h=E.computeStats(),f=performance.now(),_=[I.build("mineral_druzy_needles","primary","crystal_needle",0,1),S.build("mineral_host_shards","companion","rock_chip",0,1)];return{meta:me,seeds:e,meshes:[u,g],clusters:_,researchLines:[p.build("crystal_cleavage_axes")],sliceVolume:r,gasVolume:null,fluidRuntime:null,timings:{fieldSynthesisMs:Number((U-n).toFixed(1)),surfaceExtractionMs:Number((v-U).toFixed(1)),microClusterMs:Number((f-v).toFixed(1)),totalMs:Number((f-n).toFixed(1))},matterMetrics:{volumeCellCount:h.cellCount,solidVoxelCount:h.solidCells,estimatedVolumeUnits:Number(h.volumeUnits.toFixed(2)),primaryTriangles:u.indices.length/3,substrateTriangles:g.indices.length/3,companionTriangles:0,microClusterCount:_.reduce((x,T)=>x+T.count,0),uniqueMaterialIds:h.uniqueMaterials,methodSignature:"anisotropic-cleavage-sdf-faceted-crystal"}}}function We(e,n){const o=[],t=[],i=e.range(0,Math.PI*2),a=[Math.cos(i),0,Math.sin(i)],s=[-a[2],0,a[0]],c=n(0,0)-.08,l=[0,c,0],m=e.int(5,7);for(let p=0;p<m;p++){const r=p/m*Math.PI*2+e.range(-.24,.24),h=Math.cos(r),f=Math.sin(r),_=6;let x=[h*.24,c+.42,f*.24],T=e.range(.28,.38);for(let y=0;y<_;y++){const D=(y+1)/_,b=e.range(.38,.56),R=Math.sin(y*1.4+p*2.1)*.16,k=x[0]+h*b-f*R,Y=x[2]+f*b+h*R,W=n(k,Y)+(y===0?.18:y===1?.06:-.06),O=[k,W,Y],B=T*e.range(.72,.8);if(o.push({a:x,b:O,ra:T,rb:B,order:-1,growthParam:.15*(1-D)}),y===2&&e.next()>.32){const K=e.next()>.5?1:-1,z=O[0]+(h*.65-f*.72*K)*.65,H=O[2]+(f*.65+h*.72*K)*.65,Z=n(z,H)-.08;o.push({a:O,b:[z,Z,H],ra:B*.82,rb:B*.34,order:-1,growthParam:.05})}x=O,T=B}}const d=11,w=e.range(3.8,4.5);let C=[0,c+.08,0],P=e.range(.56,.66);const E=[];for(let p=0;p<d;p++){const r=(p+1)/d,h=w/d*(1.08-.16*r),f=Math.sin(r*Math.PI*1.15)*.34+r*.24,_=Math.sin(r*Math.PI*2+e.range(-.15,.15))*.18,x=[C[0]+a[0]*f*.45+s[0]*_*.42,C[1]+h,C[2]+a[2]*f*.45+s[2]*_*.42],T=P*(p<2?.88:.91),y=et(Jt(x,C));o.push({a:C,b:x,ra:P,rb:T,order:0,growthParam:.18+r*.45}),E.push({pos:x,rad:T,t:r,dir:y}),C=x,P=T}const A=[4,6,7,8,9,10];let F=i+e.range(-.4,.4);for(let p=0;p<A.length;p++){const r=E[Math.min(E.length-1,A[p])],h=p>=A.length-2,f=h?2:1;for(let _=0;_<f;_++){F+=2.25+e.range(-.35,.35);const x=Math.cos(F)*.76+a[0]*.35,T=Math.sin(F)*.76+a[2]*.35,y=et([x,0,T]),D=h?e.range(1.45,2.05):e.range(1.9,2.75),b=5;let R=[...r.pos],k=r.rad*e.range(.58,.72);const Y=h?.48:p===0?.08:.24;for(let X=0;X<b;X++){const j=(X+1)/b,W=D/b,O=Y-.26*Math.sin(j*Math.PI)+.38*j*j,B=Math.sin(j*3.8+p)*.16,K=et([y[0]-y[2]*B,O,y[2]+y[0]*B]),z=ut(R,dt(K,W)),H=k*.76;if(o.push({a:R,b:z,ra:k,rb:H,order:1,growthParam:.55+j*.28}),X>=1&&X<=3){const Z=(X+p+_)%2===0?1:-1,q=et([y[0]*.65-y[2]*.75*Z,.34+e.range(0,.22),y[2]*.65+y[0]*.75*Z]),$=ut(z,dt(q,e.range(.42,.68))),J=ut($,dt(et([q[0],q[1]+.28,q[2]]),e.range(.32,.55))),Q=H*.78,tt=Q*.64,nt=tt*.58;o.push({a:z,b:$,ra:Q,rb:tt,order:2,growthParam:.76}),o.push({a:$,b:J,ra:tt,rb:nt,order:3,growthParam:.94}),t.push({pos:[J[0],J[1]+.08,J[2]],normal:et([q[0]*.22,1,q[2]*.22]),radius:e.range(.68,1.02),tier:p})}R=z,k=H}t.push({pos:[R[0],R[1]+.1,R[2]],normal:et([y[0]*.18,1,y[2]*.18]),radius:h?e.range(.95,1.32):e.range(.82,1.18),tier:p})}}const M=E[E.length-1],L=ut(M.pos,[a[0]*.35,.62,a[2]*.35]);o.push({a:M.pos,b:L,ra:M.rad,rb:M.rad*.42,order:1,growthParam:.96}),t.push({pos:[L[0],L[1]+.14,L[2]],normal:[0,1,0],radius:e.range(1.08,1.38),tier:A.length});let U=1/0,u=1/0,g=1/0,v=-1/0,I=-1/0,S=-1/0;for(const p of o){const r=Math.max(p.ra,p.rb)+.35;for(const h of[p.a,p.b])h[0]-r<U&&(U=h[0]-r),h[1]-r<u&&(u=h[1]-r),h[2]-r<g&&(g=h[2]-r),h[0]+r>v&&(v=h[0]+r),h[1]+r>I&&(I=h[1]+r),h[2]+r>S&&(S=h[2]+r)}return{segments:o,canopyPads:t,trunkBase:l,boundsMin:[U,u,g],boundsMax:[v,I,S]}}function Xe(e,n,o=64,t=72,i=64){const a=new vt(o,t,i,e.boundsMin,e.boundsMax),s=Math.max(a.cellSize[0],a.cellSize[1],a.cellSize[2])*1.26,c=e.segments.map(m=>{const d=et(Jt(m.b,m.a)),w=Math.max(.01,Pe(m.a,m.b)),C=Math.max(m.ra,s),P=Math.max(m.rb,s),E=Math.max(C,P)+.48;return{s:m,ra:C,rb:P,dir:d,len:w,minX:Math.min(m.a[0],m.b[0])-E,maxX:Math.max(m.a[0],m.b[0])+E,minY:Math.min(m.a[1],m.b[1])-E,maxY:Math.max(m.a[1],m.b[1])+E,minZ:Math.min(m.a[2],m.b[2])-E,maxZ:Math.max(m.a[2],m.b[2])+E}}),l=[e.trunkBase[0]+.28,e.trunkBase[1]+1.05,e.trunkBase[2]+.22];for(let m=0;m<i;m++){const d=a.boundsMin[2]+m*a.cellSize[2];for(let w=0;w<t;w++){const C=a.boundsMin[1]+w*a.cellSize[1];for(let P=0;P<o;P++){const E=a.boundsMin[0]+P*a.cellSize[0];let A=10,F=10,M=0,L=0,U=0,u=1,g=0;for(let p=0;p<c.length;p++){const r=c[p];if(E<r.minX||E>r.maxX||C<r.minY||C>r.maxY||d<r.minZ||d>r.maxZ)continue;const h=r.s,f=Ae(E,C,d,h.a[0],h.a[1],h.a[2],h.b[0],h.b[1],h.b[2],r.ra,r.rb),_=G(Math.max(r.ra,r.rb)*.58,.12,.36);A=Ct(A,f.dist,_),f.dist<F&&(F=f.dist,M=h.order,L=h.growthParam,U=r.dir[0],u=r.dir[1],g=r.dir[2])}if(A<.38){const r=Math.atan2(d-e.trunkBase[2],E-e.trunkBase[0])*6+C*2.2,h=Math.sin(r+it(E*2.2,C*1.1,d*2.2,n+41,2)*2.2)*.032,f=it(E*3.1,C*2.4,d*3.1,n+97,2)*.038,_=M>=2?.35:1;A+=(h+f)*_;const x=Math.hypot((E-l[0])*1.2,(C-l[1])*.65,(d-l[2])*1.2)-.24;x<.08&&(A=Math.max(A,-x*.55))}let v=N.AncientBark,I=L,S=.25;if(A<-.14)v=N.Heartwood,I=G(Math.abs(A)*3.2,0,1);else if(M===-1)v=N.RootWood,S=.55;else{const p=it(E*2.6,C*2.6,d*2.6,n+313,2);C<e.trunkBase[1]+2.3&&p>.26?(v=N.MountainMoss,S=.8):p<-.34&&M<=1&&(v=N.AlpineLichen,S=.4)}a.setCell(P,w,m,A,v,I,S,U,u,g)}}}return a}const fe={id:"flora",code:"A-03",familyVi:"Thực vật sinh trưởng",titleVi:"Cổ Tùng Bàn Căn",subtitleVi:"Cổ thụ vách đá sinh trưởng thể tích liên tục: rễ ôm đá, chạc hòa khối, tán tầng xuyên sáng",methodTitle:"Mạng tăng trưởng mạch dẫn (Tropism Vascular Graph) → Trường tích chập Smooth-Min → Tán cụm vi mô",methodSummary:"Rễ bám thực vào địa thế đá, thân xoắn và mọi điểm phân nhánh hòa nhập liên tục qua hàm tích chập Smooth-Min trong trường 3D (tuyệt đối không cắm hình trụ); tán xếp tầng có khoảng rỗng xuyên nắng.",formSynthesisNote:"Mạng mạch dẫn 4 cấp → Trường thể tích 64×72×64 (có lõi tâm mộc khi cắt lớp) + 1.400+ cụm lá 3D.",visualApproxNote:"Vân vỏ xoắn khóa theo tiếp tuyến cành, tán cụm kim tùng xuyên sáng ngược nắng, gió thổi lệch pha.",verifiedSimNote:"Sinh trưởng hình thái xác định theo seed (chưa mô phỏng tổn thương & sinh trưởng theo thời gian — Giai đoạn D).",defaultSeeds:{sceneSeed:30917,formSeed:77104,substrateSeed:28512,detailSeed:44890},cameraPresets:[{id:"hero",label:"Dáng Cổ Tùng",target:[.2,2.7,0],yaw:.72,pitch:.18,distance:11.4},{id:"roots",label:"Rễ Bàn Căn Ôm Đá",target:[0,.85,.2],yaw:1.32,pitch:.22,distance:5},{id:"fork",label:"Chạc Cành Liên Tục",target:[.35,3,.1],yaw:2.1,pitch:.08,distance:4.4},{id:"canopy",label:"Dưới Tán Xuyên Sáng",target:[.2,3.5,.2],yaw:-.45,pitch:-.22,distance:5.8}],lighting:{sunDir:et([.62,.56,.55]),sunColor:[1,.93,.76],skyTop:[.13,.28,.43],skyHorizon:[.68,.76,.72],fogColor:[.52,.63,.63],fogDensity:.018,ambientStrength:.7}};function qe(e){const n=performance.now(),o=new rt(e.formSeed,29),t=new rt(e.substrateSeed,53),i=new rt(e.detailSeed,89),a=t.range(-.14,.14),s=t.range(-.14,.14),c=t.range(.75,1.05),l=(S,p)=>{const r=Math.hypot(S*.95,p*1.05),h=c*Math.exp(-r*r*.22),f=(Rt(S*.65,.3,p*.65,e.substrateSeed+19,2)-.45)*.45,_=it(S*1.1,.5,p*1.1,e.substrateSeed+71,2)*.2;return-.15+h+f+_+S*a+p*s},m=We(o,l),d=Xe(m,e.formSeed,56,62,56),w=new vt(44,24,44,[-4.8,-1.6,-4.8],[4.8,1.65,4.8]);for(let S=0;S<w.nz;S++){const p=w.boundsMin[2]+S*w.cellSize[2];for(let r=0;r<w.ny;r++){const h=w.boundsMin[1]+r*w.cellSize[1];for(let f=0;f<w.nx;f++){const _=w.boundsMin[0]+f*w.cellSize[0],x=Math.hypot(_,p);if(x>4.6)continue;const T=Math.atan2(p,_),y=3.9+.48*Math.cos(T*3+.5)+it(_*.5,0,p*.5,e.substrateSeed+11,1)*.65,D=l(_,p),b=-1.35+x/Math.max(1,y)*1.15,R=Math.max(h-D,Math.max(Ye(b)-h,x-y));let k=N.InkSlateRock;if(R<.25&&h>D-.2){const Y=it(_*1.3,.2,p*1.3,e.substrateSeed+127,1);k=Y>.05?N.MountainMoss:Y<-.25?N.HumusSoil:N.OchreLimestone}w.setCell(f,r,S,R,k,G((h+1.5)/3,0,1),.35,1,0,0)}}}const C=performance.now(),P=St(d,"ancient_pine_vascular","primary",{edgeSharpness:.24,smoothPasses:1,scaleZoneFn:(S,p,r,h,f,_,x)=>x===N.MountainMoss||x===N.AlpineLichen?.92:p<m.trunkBase[1]+2.4?.22:.56}),E=St(w,"pine_promontory_rock","substrate",{edgeSharpness:.4,smoothPasses:1,scaleZoneFn:(S,p,r,h,f)=>f>.65?.58:.22}),A=performance.now(),F=new lt;for(const S of m.canopyPads)for(let r=0;r<2;r++){const h=r/2*Math.PI*2+i.range(0,1.2),f=r===0?0:S.radius*i.range(.38,.62),_=S.pos[0]+Math.cos(h)*f,x=S.pos[1]+(r===0?.14:i.range(-.08,.1)),T=S.pos[2]+Math.sin(h)*f,y=S.radius*(r===0?.88:i.range(.58,.74)),D=Math.round(12+y*12);for(let b=0;b<D;b++){const R=b*2.3999632+i.range(-.18,.18),k=Math.pow(i.range(.18,1),.62),Y=Math.cos(R)*y*k,X=Math.sin(R)*y*k,j=Math.sqrt(Math.max(0,1-k*k*.82)),W=(j*.46-.1+i.range(-.1,.1))*y,O=_+Y,B=x+W,K=T+X,z=et([Y*.38,.96+j*.35,X*.38]),H=G(W/Math.max(.2,y*.5)*.5+.56,.28,1),Z=G(.48+k*.52,.38,1),q=G(H*Z*i.range(.9,1.06),.28,1),$=i.range(.34,.54)*(.78+.32*(1-k*.35));F.add(O,B,K,$,z[0],z[1],z[2],i.range(0,Math.PI*2),N.PineFoliage,q,H,i.next())}}const M=new lt,L=new lt;for(let S=0;S<160;S++){const p=i.range(0,Math.PI*2),r=i.range(.5,3.3),h=Math.cos(p)*r,f=Math.sin(p)*r,_=l(h,f);i.next()<.72?M.add(h,_+.03,f,i.range(.16,.36),i.signed()*.2,1,i.signed()*.2,i.range(0,Math.PI*2),i.next()>.25?N.MountainMoss:N.AlpineLichen,G(.65+r/3.5*.3,.45,.96),.5,i.next()):L.add(h,_+.02,f,i.range(.14,.34),i.signed()*.4,.95,i.signed()*.4,i.range(0,Math.PI*2),N.InkSlateRock,.78,.3,i.next())}const U=new Lt;for(const S of m.segments)S.order===-1?U.addSegment(S.a,S.b,.96,.56,.22,.95):S.order===0?U.addSegment(S.a,S.b,.98,.88,.34,.98):S.order===1?U.addSegment(S.a,S.b,.45,.95,.52,.95):U.addSegment(S.a,S.b,.28,.92,.86,.9);const u=d.packForSliceTexture(),g=d.computeStats(),v=performance.now(),I=[F.build("pine_canopy_fronds","primary","pine_frond_cluster",.08,1.35),M.build("promontory_moss","companion","moss_tuft",.015,1.1),L.build("promontory_scree","companion","rock_chip",0,1)];return{meta:fe,seeds:e,meshes:[P,E],clusters:I,researchLines:[U.build("vascular_growth_skeleton")],sliceVolume:u,gasVolume:null,fluidRuntime:null,timings:{fieldSynthesisMs:Number((C-n).toFixed(1)),surfaceExtractionMs:Number((A-C).toFixed(1)),microClusterMs:Number((v-A).toFixed(1)),totalMs:Number((v-n).toFixed(1))},matterMetrics:{volumeCellCount:g.cellCount,solidVoxelCount:g.solidCells,estimatedVolumeUnits:Number(g.volumeUnits.toFixed(2)),primaryTriangles:P.indices.length/3,substrateTriangles:E.indices.length/3,companionTriangles:0,microClusterCount:I.reduce((S,p)=>S+p.count,0),uniqueMaterialIds:g.uniqueMaterials,methodSignature:"vascular-tropism-smin-convolution-canopy"}}}function Ye(e){return Math.max(-1.45,e)}function Ge(e,n,o=64,t=68,i=64){const a={tiers:e.int(4,5),petalHarmonics:e.int(5,7),spiralTwist:e.range(.55,1.05)*(e.next()>.5?1:-1),height:e.range(4.2,4.9),maxRadius:e.range(2.3,2.75),braidCount:e.int(3,4)},s=.05,c=[-3.4,-.35,-3.4],l=[3.4,a.height+.9,3.4],m=new vt(o,t,i,c,l),d=[];for(let F=0;F<a.tiers;F++){const M=F/Math.max(1,a.tiers-1),L=s+.72+M*(a.height-1.25),U=Math.sin(M*Math.PI*.78+.35),u=a.maxRadius*(.48+.56*U)*(1-M*.22);d.push({yCenter:L,radius:u,phase:F*1.18+e.range(0,.45),cupSlope:.24+M*.22,rippleAmp:.14+(1-M)*.08,tiltX:e.range(-.14,.14),tiltZ:e.range(-.14,.14)})}const w=e.range(-.35,.35),C=e.range(-.35,.35),P=F=>{const M=G((F-s)/a.height,0,1),L=Math.sin(M*Math.PI);return[w*L+Math.sin(M*4.2)*.12,F,C*L+Math.cos(M*3.8)*.1]};for(let F=0;F<i;F++){const M=m.boundsMin[2]+F*m.cellSize[2];for(let L=0;L<t;L++){const U=m.boundsMin[1]+L*m.cellSize[1],u=P(U),g=G((U-s)/a.height,0,1);for(let v=0;v<o;v++){const I=m.boundsMin[0]+v*m.cellSize[0],S=I-u[0],p=M-u[2],r=Math.hypot(S,p),h=Math.atan2(p,S);let f=10;const _=.46*(1-g*.62)+.12;if(U>=s-.28&&U<=s+a.height+.15){for(let $=0;$<a.braidCount;$++){const J=$/a.braidCount*Math.PI*2+U*a.spiralTwist*1.45,Q=_*(.58+.28*(1-g)),tt=Math.cos(J)*Q,nt=Math.sin(J)*Q,ot=.19*(1-g*.45)+.06,st=Math.hypot(S-tt,p-nt)-ot;f=Ct(f,st,.14)}const q=Math.hypot(S,p)-(.95*Math.exp(-Math.max(0,U-s)*1.65)+.25);f=Ct(f,Math.max(q,s-.28-U),.18),f=Math.max(f,s-.28-U),f=Math.max(f,U-(s+a.height+.05))}let x=10,T=0;for(let q=0;q<d.length;q++){const $=d[q];if(Math.abs(U-$.yCenter)>1.35||r>$.radius+.65)continue;const J=Math.cos(h*a.petalHarmonics+$.phase)*.16+Math.sin(h*(a.petalHarmonics*2-1)-$.phase*1.3)*.07,Q=$.radius*(1+J),tt=G(r/Math.max(.2,Q),0,1.5),nt=Math.sin(h*a.petalHarmonics+$.phase+tt*2.4)*$.rippleAmp*tt*tt,ot=S*$.tiltX+p*$.tiltZ,st=$.yCenter+$.cupSlope*tt*tt*$.radius*.55+nt+ot,at=.085+.095*(1-G(tt,0,1))+.025*Math.cos(h*a.petalHarmonics*2),ct=Math.abs(U-st)-at,mt=r-Q,pt=Math.hypot(Math.max(0,ct),Math.max(0,mt))+Math.min(0,Math.max(ct,mt));pt<x&&(T=G(tt,0,1)),x=Ct(x,pt,.14)}const y=P(s+a.height),D=U-(y[1]-.05),b=I-y[0],R=M-y[2],k=G(D/.88,0,1.2),Y=1+.16*Math.cos(Math.atan2(R,b)*a.petalHarmonics),X=Math.sin(G(k,0,1)*Math.PI*.88)*.34*(1-k*.42)*Y,j=Math.max(Math.hypot(b,R)-X,Math.max(D-.86,-.15-D));let W=Ct(f,x,.22);if(W=Ct(W,j,.16),W<.35){const q=Math.sin(h*a.petalHarmonics*3+r*3.6)*.022,$=it(I*2.8,U*2.8,M*2.8,n+61,2)*.028;W+=q+$}let O=N.MythicLotus,B=T,K=.35;if(j<f+.08&&j<x+.08)O=N.SporeBud,K=.92;else if(f<x+.05)O=N.CeladonCoral,B=g,K=.5;else{const q=Math.sin(h*a.petalHarmonics*2+r*2);T<.32||q>.72&&T<.72?(O=N.CeladonCoral,K=.45):T>.88?(O=N.SporeBud,K=.78):(O=N.MythicLotus,K=.55+.35*T)}const z=O===N.CeladonCoral?-Math.sin(h)*.5:Math.cos(h),H=O===N.CeladonCoral?.86:.25,Z=O===N.CeladonCoral?Math.cos(h)*.5:Math.sin(h);m.setCell(v,L,F,W,O,B,K,z,H,Z)}}}const E=[],A=[];for(let F=0;F<d.length;F++){const M=d[F],L=P(M.yCenter),U=a.petalHarmonics*2;for(let u=0;u<U;u++){const g=u/U*Math.PI*2+M.phase*.5,v=1+Math.cos(g*a.petalHarmonics+M.phase)*.15,I=M.radius*v*.92,S=L[0]+Math.cos(g)*I,p=L[2]+Math.sin(g)*I,r=M.yCenter+M.cupSlope*M.radius*.48+(S-L[0])*M.tiltX+(p-L[2])*M.tiltZ;A.push([L,[S,r,p]]),u%2===0&&E.push({pos:[S,r-.08,p],dir:et([Math.cos(g)*.25,-1,Math.sin(g)*.25]),tier:F})}}return{field:m,config:a,sporeAnchors:E,morphogenRibs:A}}const pe={id:"mythic_bio",code:"A-04",familyVi:"Sinh cơ huyền ảo",titleVi:"Linh San Hô Quỳnh Liên",subtitleVi:"Cấu trúc sinh trưởng phân tầng cộng sinh khoáng vật – phiến liên bán trong suốt & bào tử treo",methodTitle:"Biến thái vi phân 3D (Differential Morphogenesis) + Trụ xoắn sợi cộng sinh",methodSummary:"Hình thái ngoài Trái Đất phát sinh từ trường giao thoa sóng sinh trưởng (gợn mép vi phân) và các mạch dẫn san hô xoắn bện liên tục trong thể tích 3D, cộng sinh cùng tinh thể mầm và linh bào.",formSynthesisNote:"Trường biến thái vi phân 64×68×64 trích xuất bề mặt liên tục + cụm mầm tinh thể/bào tử.",visualApproxNote:"Tán xạ xuyên phiến Quỳnh Liên, cụm vi hình gân tỏa đồng tâm, dao động nhẹ của linh bào treo.",verifiedSimNote:"Tổng hợp biến thái hình thái xác định (chưa mô phỏng phân hóa/thích nghi sinh thái — Giai đoạn D).",defaultSeeds:{sceneSeed:41802,formSeed:63914,substrateSeed:50128,detailSeed:88219},cameraPresets:[{id:"hero",label:"Toàn cảnh Quỳnh Liên",target:[0,2.35,0],yaw:.55,pitch:.24,distance:9.8},{id:"lamella",label:"Viền Phiến & Bào Tử",target:[.4,2.5,.5],yaw:1.15,pitch:.05,distance:4.5},{id:"under",label:"Gân San Hô Mặt Dưới",target:[0,1.9,0],yaw:-.65,pitch:-.26,distance:5.2},{id:"crown",label:"Đỉnh Liên & Xoắn Ốc",target:[0,2.6,0],yaw:2.2,pitch:.84,distance:8.6}],lighting:{sunDir:et([.48,.64,.6]),sunColor:[1,.9,.82],skyTop:[.11,.16,.28],skyHorizon:[.42,.5,.58],fogColor:[.26,.34,.42],fogDensity:.022,ambientStrength:.9}};function Ze(e){const n=performance.now(),o=new rt(e.formSeed,41),t=new rt(e.substrateSeed,67),i=new rt(e.detailSeed,97),a=Ge(o,e.formSeed,54,58,54),s=new vt(42,22,42,[-4.4,-1.45,-4.4],[4.4,1.25,4.4]),c=t.range(.15,.35);for(let u=0;u<s.nz;u++){const g=s.boundsMin[2]+u*s.cellSize[2];for(let v=0;v<s.ny;v++){const I=s.boundsMin[1]+v*s.cellSize[1];for(let S=0;S<s.nx;S++){const p=s.boundsMin[0]+S*s.cellSize[0],r=Math.hypot(p,g);if(r>4.2)continue;const h=Math.atan2(g,p),f=3.65+.42*Math.sin(h*4+.6)+it(p*.55,0,g*.55,e.substrateSeed+13,1)*.55,_=c*Math.exp(-Math.pow((r-2.2)/.9,2)),x=(Rt(p*.85,.4,g*.85,e.substrateSeed+41,2)-.48)*.36,T=.08+_+x,y=-1.2+r/Math.max(1,f)*.95,D=Math.max(I-T,Math.max(y-I,r-f));let b=N.WetGorgeStone;D<.25&&r<1.65&&I>T-.16?b=it(p*2,I,g*2,e.detailSeed+19,1)>.12?N.CeladonCoral:N.VolcanicBasalt:I<-.35&&(b=N.VolcanicBasalt),s.setCell(S,v,u,D,b,G((I+1.4)/2.6,0,1),.5,1,0,0)}}}const l=performance.now(),m=St(a.field,"mythic_lotus_coral","primary",{edgeSharpness:.2,smoothPasses:1,scaleZoneFn:(u,g,v,I,S,p,r)=>r===N.SporeBud?.95:r===N.MythicLotus?.6:.25}),d=St(s,"mythic_shale_basin","substrate",{edgeSharpness:.42,smoothPasses:1,scaleZoneFn:()=>.25}),w=performance.now(),C=new lt,P=new lt,E=new lt;for(const u of a.sporeAnchors){const g=i.int(2,3);for(let v=0;v<g;v++){const I=.12+v*i.range(.18,.28);C.add(u.pos[0]+i.signed()*.05,u.pos[1]-I,u.pos[2]+i.signed()*.05,i.range(.08,.16)*(1-v*.18),0,-1,0,i.range(0,Math.PI*2),v===g-1?N.SporeBud:N.MythicLotus,.92,.95,i.next())}}for(let u=0;u<64;u++){const g=i.range(0,Math.PI*2),v=i.range(.45,1.35),I=Math.cos(g)*v,S=Math.sin(g)*v,p=i.range(.12,.95);P.add(I,p,S,i.range(.12,.28),Math.cos(g)*.55,1,Math.sin(g)*.55,i.range(0,Math.PI*2),i.next()<.6?N.JadeCrystal:N.SporeBud,.86,.85,i.next())}for(let u=0;u<120;u++){const g=i.range(0,Math.PI*2),v=i.range(1.15,3.15),I=Math.cos(g)*v,S=Math.sin(g)*v;let p=1;for(;p>-.4&&s.sampleSdf(I,p,S)>0;)p-=.07;p<=-.35||E.add(I,p+.02,S,i.range(.14,.34),i.signed()*.25,1,i.signed()*.25,i.range(0,Math.PI*2),i.next()<.55?N.MountainMoss:N.CeladonCoral,.78,.65,i.next())}const A=new Lt;for(const[u,g]of a.morphogenRibs)A.addSegment(u,g,.96,.54,.68,.9);const F=a.field.packForSliceTexture(),M=a.field.computeStats(),L=performance.now(),U=[C.build("mythic_hanging_spores","primary","lotus_spore_bud",.14,1.6),P.build("mythic_symbiotic_crystals","primary","crystal_needle",0,1),E.build("mythic_basin_ecology","companion","moss_tuft",.02,1.2)];return{meta:pe,seeds:e,meshes:[m,d],clusters:U,researchLines:[A.build("morphogenesis_ribs")],sliceVolume:F,gasVolume:null,fluidRuntime:null,timings:{fieldSynthesisMs:Number((l-n).toFixed(1)),surfaceExtractionMs:Number((w-l).toFixed(1)),microClusterMs:Number((L-w).toFixed(1)),totalMs:Number((L-n).toFixed(1))},matterMetrics:{volumeCellCount:M.cellCount,solidVoxelCount:M.solidCells,estimatedVolumeUnits:Number(M.volumeUnits.toFixed(2)),primaryTriangles:m.indices.length/3,substrateTriangles:d.indices.length/3,companionTriangles:0,microClusterCount:U.reduce((u,g)=>u+g.count,0),uniqueMaterialIds:M.uniqueMaterials,methodSignature:"3d-differential-morphogenesis-helical-lamella"}}}function je(e){const i=-e.poolRadiusX,a=e.poolRadiusX,s=e.poolCenterZ-e.poolRadiusZ,c=e.poolCenterZ+e.poolRadiusZ,l=(a-i)/39,m=(c-s)/39,d=new Float32Array(1600),w=new Float32Array(1600),C=new Float32Array(1600),P=new Float32Array(1600),E=new Uint8Array(1600),A=(b,R)=>b+R*40;for(let b=0;b<40;b++){const R=s+b*m;for(let k=0;k<40;k++){const Y=i+k*l,X=Y/(e.poolRadiusX*.96),j=(R-e.poolCenterZ)/(e.poolRadiusZ*.96);let W=X*X+j*j>1?1:0;for(const O of e.boulders)if(Math.hypot(Y-O.x,R-O.z)<O.r*.82){W=1;break}E[A(k,b)]=W}}const F=Math.max(.5,e.lipY-e.poolY),M=1.65,L=8.4,U=Math.sqrt(2*F/L),u=e.lipZ+M*U,g=new rt(e.formSeed,901),v=150,I=[];for(let b=0;b<v;b++){const R=b>=85;I.push({phase:g.next(),laneX:g.range(-e.channelHalfWidth*.92,e.channelHalfWidth*.92),speedMul:g.range(.8,1.25),scale:R?g.range(.08,.18):g.range(.06,.14),kind:R?"splash":"fall",angle:g.range(0,Math.PI*2)})}let S=0,p=0,r=0,h=0,f=0;const _=b=>{p+=b;for(let W=1;W<39;W++){const O=s+W*m;for(let B=1;B<39;B++){const K=A(B,W);if(E[K])continue;const z=i+B*l,H=Math.hypot(z*.72,O-u);if(H<.72){const Z=Math.sin(p*7.5+z*4.5)*.55+Math.cos(p*11.2-z*6)*.45,q=1-H/.72;w[K]+=Z*q*3.8*b}}}const R=1.85,k=Math.exp(-.92*b);let Y=0,X=0,j=0;for(let W=1;W<39;W++)for(let O=1;O<39;O++){const B=A(O,W);if(E[B]){d[B]=0,w[B]=0,C[B]=0,P[B]=0;continue}j++;const K=d[B],z=E[B-1]?K:d[B-1],H=E[B+1]?K:d[B+1],Z=E[B-40]?K:d[B-40],q=E[B+40]?K:d[B+40],$=(z+H-2*K)/(l*l)+(Z+q-2*K)/(m*m);w[B]=(w[B]+R*$*b)*k;const J=i+O*l,Q=s+W*m,tt=J,nt=Q-u,ot=Math.max(.25,Math.hypot(tt,nt)),st=Math.exp(-ot*.55)*1.15;C[B]=tt/ot*st-(H-z)/(2*l)*.45,P[B]=nt/ot*st+.32-(q-Z)/(2*m)*.45;const at=Math.hypot(C[B],P[B]);at>X&&(X=at)}for(let W=0;W<1600;W++)E[W]||(d[W]=G(d[W]+w[W]*b,-.22,.22),Y+=d[W]*d[W]+w[W]*w[W]*.08);r=Y,h=X,f=j};for(let b=0;b<150;b++)_(1/60);const x=(b,R)=>{S=Math.min(S+b,.08);const k=1/60;for(;S>=k;)_(k),S-=k},T=()=>{const b=new qt,R=new Int32Array(1600);R.fill(-1);for(let z=0;z<40;z++){const H=s+z*m;for(let Z=0;Z<40;Z++){const q=A(Z,z),$=i+Z*l,J=$/(e.poolRadiusX*.95),Q=(H-e.poolCenterZ)/(e.poolRadiusZ*.94);if(J*J+Q*Q>.96)continue;const tt=e.poolY+d[q]*.85,nt=Z>0?d[q-1]:d[q],ot=Z<39?d[q+1]:d[q],st=z>0?d[q-40]:d[q],at=z<39?d[q+40]:d[q],ct=et([-(ot-nt)/(2*l),1,-(at-st)/(2*m)]),mt=Math.hypot(C[q],P[q]),pt=Math.hypot($*.72,H-u),Vt=Math.exp(-pt*1.65)*.95,Ft=G(mt*.65+Vt,0,1.4),Et=et([C[q],0,P[q]+.05]);R[q]=b.addVertex($,tt,H,ct[0],ct[1],ct[2],N.SpringWater,Ft,0,.95,Et[0],Et[1],Et[2],.5)}}for(let z=0;z<39;z++)for(let H=0;H<39;H++){const Z=R[A(H,z)],q=R[A(H+1,z)],$=R[A(H+1,z+1)],J=R[A(H,z+1)];Z>=0&&q>=0&&$>=0&&J>=0&&b.addQuad(Z,J,$,q)}const k=12,Y=14,X=e.lipZ-2.45,j=[];for(let z=0;z<k;z++){const H=z/(k-1),Z=X+(e.lipZ-X)*H,q=e.channelHalfWidth*(.94+.14*Math.sin(H*Math.PI)),$=[];for(let J=0;J<Y;J++){const tt=(J/(Y-1)-.5)*2*q,nt=H*H*H*.16,ot=Math.sin(Z*5.5-p*5.2+tt*4)*.024,st=e.lipY+.08*(1-H)-nt+ot,at=et([Math.cos(tt*4)*.06,1,.18*H]);$.push(b.addVertex(tt,st,Z,at[0],at[1],at[2],N.SpringWater,.35+H*.55,H*.35,.96,0,-.12*H,1,.5))}j.push($)}for(let z=0;z<k-1;z++)for(let H=0;H<Y-1;H++)b.addQuad(j[z][H],j[z+1][H],j[z+1][H+1],j[z][H+1]);const W=22,O=16,B=[],K=[];for(let z=0;z<W;z++){const H=z/(W-1),Z=H*U*1.06,q=e.lipY-.08-.5*L*Z*Z,$=e.lipZ+M*Z,J=-L*Z,Q=M,tt=et([0,Q,-J]),nt=et([0,J,Q]),ot=e.channelHalfWidth*(.98+H*.24),st=.22*(1-H*.32),at=[],ct=[];for(let mt=0;mt<O;mt++){const pt=mt/(O-1)-.5,Vt=Math.cos(pt*Math.PI),Ft=pt*2*ot,Et=Math.sin(pt*Math.PI*5+Math.sin(H*4.5-p*4)*.5)*.085*H+Math.cos(H*14-p*9.5+pt*9)*.04,At=st*(.3+.7*Vt),Ot=Ft,Yt=q+tt[1]*(At*.5+Et),Gt=$+tt[2]*(At*.5+Et),Zt=Ft,gt=q-tt[1]*(At*.5),jt=$-tt[2]*(At*.5),wt=et([Math.sin(pt*Math.PI*5)*.22,tt[1],tt[2]]),Dt=et([Math.sin(pt*Math.PI*5)*.22,-tt[1],-tt[2]]),It=G(.45+H*.95,0,1.4);at.push(b.addVertex(Ot,Yt,Gt,wt[0],wt[1],wt[2],N.SpringWater,It,.45+.55*H,.96,nt[0],nt[1],nt[2],.55)),ct.push(b.addVertex(Zt,gt,jt,Dt[0],Dt[1],Dt[2],N.SpringWater,It*.8,.45+.55*H,.72,nt[0],nt[1],nt[2],.55))}B.push(at),K.push(ct)}for(let z=0;z<W-1;z++){for(let Z=0;Z<O-1;Z++)b.addQuad(B[z][Z],B[z+1][Z],B[z+1][Z+1],B[z][Z+1]),b.addQuad(K[z][Z],K[z][Z+1],K[z+1][Z+1],K[z+1][Z]);b.addQuad(K[z][0],K[z+1][0],B[z+1][0],B[z][0]);const H=O-1;b.addQuad(B[z][H],B[z+1][H],K[z+1][H],K[z][H])}return b.build("living_fluid_volume","primary",{translucent:!0,doubleSided:!0})},y=()=>{const b=new lt;for(const R of I){const k=(R.phase+p*.75*R.speedMul)%1;if(R.kind==="fall"){const Y=k*U*1.04,X=R.laneX*(1+k*.25)+Math.sin(k*9+R.angle)*.08,j=e.lipY-.08-.5*L*Y*Y,W=e.lipZ+M*Y+.14+Math.sin(R.angle)*.08,O=et([0,-L*Y-.4,M]);b.add(X,j,W,R.scale*(.7+k*.65),O[0],O[1],O[2],R.angle,N.WaterfallFoam,.96,.85,R.phase)}else{const Y=.22+k*1.25,X=Math.cos(R.angle)*Y*1.15,j=u+Math.sin(R.angle)*Y*.85,W=e.poolY+.05+Math.sin(k*Math.PI)*(.55*R.speedMul),O=R.scale*Math.sin(k*Math.PI)*1.45;O>.015&&b.add(X,W,j,O,Math.cos(R.angle)*.3,1,Math.sin(R.angle)*.3,R.angle+p,N.WaterfallFoam,.95,.9,R.phase)}}return b.build("fluid_droplets_foam","primary","foam_droplet",0,1)},D=()=>{const b=new Lt;for(let R=2;R<38;R+=3){const k=s+R*m;for(let Y=2;Y<38;Y+=3){const X=A(Y,R);if(E[X])continue;const j=i+Y*l,W=e.poolY+d[X]+.06,O=j+C[X]*.38,B=k+P[X]*.38;b.addSegment([j,W,k],[O,W+.02,B],.28,.88,.96,.92)}}for(let R=-2;R<=2;R++){const k=R*e.channelHalfWidth*.4;for(let Y=0;Y<10;Y++){const X=Y/10*U,j=(Y+1)/10*U,W=[k,e.lipY-.5*L*X*X,e.lipZ+M*X+.08],O=[k,e.lipY-.5*L*j*j,e.lipZ+M*j+.08];b.addSegment(W,O,.98,.86,.38,.95)}}return b.build("fluid_velocity_field")};return{gridW:40,gridH:40,boundsMin:[i,e.poolY-.5,e.lipZ-2.45],boundsMax:[a,e.lipY+.5,c],update:x,getDynamicMesh:T,getDynamicDroplets:y,getVelocityLines:D,getStats:()=>({waveEnergy:r,maxVelocity:h,activeCells:f})}}const ge={id:"fluid",code:"A-05",familyVi:"Chất lỏng & Thủy văn",titleVi:"Phi Bộc Lưu Tuyền",subtitleVi:"Lòng dẫn khe đá → mép đổ thác gia tốc trọng trường → hồ tiếp nhận sóng thực & khúc xạ chiều sâu",methodTitle:"Mô phỏng nước nông 2D thời gian thực + Ống dòng thác parabol trọng lực + Hấp thụ quang học độ sâu",methodSummary:"Chất lỏng không dùng khối vuông hay họa tiết phẳng: lưới nước nông 2D giải lan truyền sóng & vận tốc quanh tảng đá theo bước thời gian cố định, nối liền mạch với dải thác thể tích rơi theo gia tốc trọng trường và khúc xạ qua bộ đệm độ sâu.",formSynthesisNote:"Lòng khe & hố hồ điêu khắc thể tích 64×52×64 + dải thác parabol 2 mặt có độ dày thực + lưới nước 40×40.",visualApproxNote:"Hấp thụ quang học Beer-Lambert theo độ sâu đáy thực, khúc xạ đá ngầm, vân caustic & bọt vi cụm Organic Pixel.",verifiedSimNote:"ĐÃ KIỂM CHỨNG: Mô phỏng phương trình sóng/vận tốc nước nông 2D (60 Hz fixed-timestep) phản xạ qua vật cản đá & xung lực chân thác.",defaultSeeds:{sceneSeed:51728,formSeed:84210,substrateSeed:39104,detailSeed:71522},cameraPresets:[{id:"hero",label:"Toàn cảnh Thác & Hồ",target:[0,1.35,.7],yaw:.62,pitch:.28,distance:10.6},{id:"lip",label:"Mép Đổ & Lòng Dẫn",target:[0,2.75,-1.1],yaw:.95,pitch:.22,distance:5.2},{id:"plunge",label:"Chân Thác & Bọt Sóng",target:[0,.55,1.2],yaw:.42,pitch:.14,distance:4.8},{id:"pool",label:"Khúc Xạ Đáy Hồ",target:[.2,.35,1.85],yaw:-.35,pitch:.58,distance:6}],lighting:{sunDir:et([.54,.68,.49]),sunColor:[1,.95,.82],skyTop:[.13,.3,.45],skyHorizon:[.65,.77,.78],fogColor:[.48,.62,.66],fogDensity:.016,ambientStrength:.72}};function Ke(e){const n=performance.now(),o=new rt(e.formSeed,61),t=new rt(e.substrateSeed,79),i=new rt(e.detailSeed,103),a=o.range(-1.35,-1),s=o.range(2.65,3.15),c=.25,l=a+2.75,m=3.05,d=2.45,w=o.range(.62,.86),C=[{x:o.range(-1.55,-.78),z:l+o.range(.25,1.05),r:o.range(.45,.68),h:o.range(.32,.62)},{x:o.range(.75,1.65),z:l+o.range(-.15,.85),r:o.range(.42,.66),h:o.range(.22,.54)},{x:o.range(-.45,.55),z:l+o.range(1.15,1.65),r:o.range(.38,.55),h:o.range(-.08,.14)}],P=new vt(54,44,54,[-4.5,-1.5,-4.3],[4.5,4.1,4.8]),E=t.range(-.35,.35);for(let x=0;x<P.nz;x++){const T=P.boundsMin[2]+x*P.cellSize[2],y=1-ht(a-.35,a+.42,T);for(let D=0;D<P.ny;D++){const b=P.boundsMin[1]+D*P.cellSize[1];for(let R=0;R<P.nx;R++){const k=P.boundsMin[0]+R*P.cellSize[0],Y=Math.hypot(k*.92,(T-.25)*.88);if(Y>4.4)continue;const X=ht(w*.95,w*2.55,Math.abs(k+E*.25))*1.15,j=s-.15+X*(.75+.4*y),W=Math.hypot(k/m,(T-l)/d),O=ht(.68,1.05,W)*.95,B=c-1.18*(1-G(W*W,0,1))+O;let K=j*y+B*(1-y);if(T<=a+.28){const Q=1-ht(w*.55,w*1.25,Math.abs(k)),tt=.42*Q*ht(a-3.6,a-2.2,T);K=Math.min(K,s-.34)*Q+K*(1-Q)-tt*.2}const z=-1.25+Y/3.8*.82,H=Math.max(b-K,Math.max(z-b,Y-3.9));let Z=H;if(H<.72&&H>-.75){const tt=3.72+it(k*.45,b*.35,T*.45,e.substrateSeed+17,1)*.58,nt=(Rt(k*.88,b*.72,T*.88,e.substrateSeed+43,2)-.45)*.4,ot=Math.sin(b*4.8)*.08,st=Math.exp(-Math.pow((T-(a-.08))/.52,2))*Math.exp(-Math.pow((b-(c+(s-c)*.42))/.85,2))*ht(w*1.6,.2,Math.abs(k))*.42,at=-1.25+Y/Math.max(1,tt)*.82;Z=Math.max(b-(K+nt+ot),Math.max(at-b,Y-tt))+st}for(const Q of C){const tt=k-Q.x,nt=b-(c-.35+Q.h*.5),ot=T-Q.z,st=Math.hypot(tt,nt*1.15,ot)-Q.r;if(st<.55){const at=it(k*2.2,b*2.2,T*2.2,e.formSeed+19,1)*.14;Z=Ct(Z,st+at,.18)}}const q=b<c+.42||Math.abs(k)<w*1.38&&T<a+1.35&&b<s+.35;let $=q?N.WetGorgeStone:N.InkSlateRock,J=q?.85:.25;if(Z<.25&&!q&&b>K-.22&&b>c+.55){const Q=it(k*1.4,b,T*1.4,e.detailSeed+31,1);Q>.08?($=N.MountainMoss,J=.72):Q<-.22&&($=N.OchreLimestone)}else b<c-.35&&W<.9&&($=N.WetGorgeStone,J=.95);P.setCell(R,D,x,Z,$,G((b+1.4)/5.4,0,1),J,1,0,0)}}}const A=performance.now(),F=St(P,"fluid_stone_gorge","substrate",{edgeSharpness:.46,smoothPasses:1,scaleZoneFn:(x,T,y,D,b,R,k)=>k===N.MountainMoss?.9:b>.6?.55:T<c?.35:.22}),M=performance.now(),L=je({lipZ:a,lipY:s,poolY:c,poolCenterZ:l,poolRadiusX:m,poolRadiusZ:d,channelHalfWidth:w,boulders:C,formSeed:e.formSeed}),U=new lt,u=new lt,g=new lt,v=F.vertices,I=v.length/14;for(let x=0;x<320;x++){const T=i.int(0,Math.max(0,I-1))*14,y=v[T],D=v[T+1],b=v[T+2],R=v[T+3],k=v[T+4],Y=v[T+5],X=v[T+9];if(D>c+.38&&k>.58){if(b<a+.4&&Math.abs(y)<w*1.15)continue;i.next()<.72?U.add(y,D+.02,b,i.range(.14,.34),R*.25,1,Y*.25,i.range(0,Math.PI*2),N.MountainMoss,X,.65,i.next()):u.add(y,D+.12,b,i.range(.24,.46),R*.25,1,Y*.25,i.range(0,Math.PI*2),N.PineFoliage,X,.55,i.next())}else D<=c+.18&&D>=c-.9&&k>.45&&i.next()<.45&&g.add(y,D+.02,b,i.range(.1,.24),R*.3,1,Y*.3,i.range(0,Math.PI*2),N.WetGorgeStone,X,.9,i.next())}const S=P.packForSliceTexture(),p=P.computeStats(),r=L.getDynamicMesh(),h=L.getDynamicDroplets(),f=performance.now(),_=[U.build("gorge_moss","companion","moss_tuft",.015,1.3),u.build("gorge_cliff_foliage","companion","pine_frond_cluster",.07,1.6),g.build("gorge_river_cobbles","companion","rock_chip",0,1)];return{meta:ge,seeds:e,meshes:[F],clusters:_,researchLines:[],sliceVolume:S,gasVolume:null,fluidRuntime:L,timings:{fieldSynthesisMs:Number((A-n).toFixed(1)),surfaceExtractionMs:Number((M-A).toFixed(1)),microClusterMs:Number((f-M).toFixed(1)),totalMs:Number((f-n).toFixed(1))},matterMetrics:{volumeCellCount:p.cellCount+L.gridW*L.gridH,solidVoxelCount:p.solidCells,estimatedVolumeUnits:Number(p.volumeUnits.toFixed(2)),primaryTriangles:r.indices.length/3,substrateTriangles:F.indices.length/3,companionTriangles:0,microClusterCount:_.reduce((x,T)=>x+T.count,0)+h.count,uniqueMaterialIds:Array.from(new Set([...p.uniqueMaterials,N.SpringWater,N.WaterfallFoam])).sort((x,T)=>x-T),methodSignature:"shallow-water-2d-sim-ballistic-waterfall-refraction"}}}function $e(e,n,o){const s=[-5.4,.1,-5.4],c=[5.4,5.2,5.4],l=new Uint8Array(1320*44*4),m=e.range(.85,1.35),d=m+e.range(2.2,2.75),w=e.range(-.6,.6),C=e.range(-.6,.6);let P=0;for(let A=0;A<44;A++){const F=s[2]+(c[2]-s[2])*(A/43);for(let M=0;M<30;M++){const L=s[1]+(c[1]-s[1])*(M/29),U=L>=m-.7&&L<=d+1.4;for(let u=0;u<44;u++){const g=s[0]+(c[0]-s[0])*(u/43),v=(u+44*(M+30*A))*4,I=Math.hypot((g-w)*.88,(F-C)*.94),S=1-ht(2.4,5,I);if(!U||S<.01){l[v+2]=160;continue}const p=o(g,L,F);if(p<-.12){l[v+2]=160;continue}const r=Math.exp(-Math.max(0,p)*1.15),h=r*.95,f=ee(g*.34,L*.38,F*.34,n+23),_=g+f[0]*.55,x=L-h+f[1]*.32,T=F+f[2]*.55,y=ht(m-.42,m+.18,x)*(1-ht(m+.78,m+1.38,x)),D=ht(m+1.45,d-.38,x)*(1-ht(d-.05,d+.58,x)),b=Math.max(y,D*.88);if(b<.01&&r<.1){l[v+2]=160;continue}const R=_e(_*.58,x*.78,T*.58,n+107),k=G(1-R.f1*1.02,0,1),Y=it(_*.72,x*.72,T*.72,n+211,2)*.5+.5,X=it(g*1.45,L*1.65,F*1.45,n+409,2)*.5+.5,j=ht(-.04,.42,p);let W=(k*.68+Y*.44-.38)*b*S*j;W+=r*j*k*.24*ht(.7,2,L)*(1-ht(3,4.2,L)),W=G(W*2.45,0,1),W>.08&&P++,l[v]=Math.round(W*255),l[v+1]=Math.round(G(r,0,1)*255),l[v+2]=Math.round(G(X,0,1)*255),l[v+3]=Math.round(G(k,0,1)*255)}}}const E=new Lt;for(let A=-2;A<=2;A++)for(let F=0;F<2;F++){let M=[-4.4,m+.4+F*1.15,A*1.45];for(let L=0;L<18;L++){const U=o(M[0],M[1],M[2]),u=ee(M[0]*.36,M[1]*.36,M[2]*.36,n+23),g=Math.exp(-Math.max(0,U)*1.2)*.85,v=U<1.2?(M[2]>=0?.55:-.55)*Math.exp(-Math.max(0,U)):0,I=et([1+u[0]*.28,g+u[1]*.22,v+u[2]*.28]),S=ut(M,dt(I,.48));E.addSegment(M,S,.72,.9,.98,.85),M=S}}return{volume:{width:44,height:30,depth:44,boundsMin:s,boundsMax:c,data:l,kind:"cloud_volume"},streamlines:E.build("orographic_airflow_field"),solidCells:P,totalCells:1320*44}}function Qe(e,n){const a=[-3.6,.15,-3.6],s=[3.6,5.65,3.6],c=new Uint8Array(2016*42*4),l=e.int(3,4),m=e.range(1.25,1.85),d=e.range(2.2,2.8);let w=0,C=0;for(let M=0;M<42;M++){const L=a[2]+(s[2]-a[2])*(M/41);for(let U=0;U<48;U++){const u=U/47,g=a[1]+(s[1]-a[1])*u,v=ht(.02,.16,u)*(1-ht(.84,.99,u)),I=(g-d)*.46,S=.62+I*I*1.15;for(let p=0;p<42;p++){const r=a[0]+(s[0]-a[0])*(p/41),h=Math.hypot(r,L);if(h>S+1.45||v<.01)continue;const f=Math.atan2(L,r),_=Math.exp(-Math.pow((h-S)/.58,2)),x=Math.exp(-Math.pow(h/.42,2))*ht(.08,.35,u)*(1-ht(.75,.98,u)),T=Math.cos(f*l-g*m)*.5+.5,y=Math.sin(f*(l+2)+g*m*1.4)*.5+.5,D=it(r*.9,g*.9,L*.9,n+55,2)*.5+.5,b=(_*(.28+.72*Math.pow(T,1.5))+x*.72)*(.65+.55*D)*v,R=G(b*1.4,0,1);R>.08&&w++,C+=R;const k=G(T*.7+(1-u)*.3,0,1),Y=G(y*_*1.2,0,1),X=(p+42*(U+48*M))*4;c[X]=Math.round(R*255),c[X+1]=Math.round(k*255),c[X+2]=Math.round(Y*255),c[X+3]=Math.round(G(D,0,1)*255)}}}const P=[],E=58;for(let M=0;M<E;M++){const U=.75+M/E*4.2+e.range(-.18,.18),u=(U-d)*.46,g=.72+u*u*1.18+e.range(-.24,.32),I=M%l/l*Math.PI*2+U*m/l+e.range(-.35,.35),S=[Math.cos(I)*g,U,Math.sin(I)*g],p=et([-Math.sin(I)*.75,.62,Math.cos(I)*.75]),r=M%3===0||U>d+.6;P.push({pos:S,axis:p,scale:r?e.range(.14,.34):e.range(.16,.42),phase:e.next(),isCrystal:r})}const A=new Lt;for(let M=0;M<l;M++){const L=M/l*Math.PI*2;let U=null;for(let u=0;u<=26;u++){const v=.45+u/26*4.75,I=(v-d)*.46,S=.65+I*I*1.15,p=L+v*(m/Math.max(1,l*.6)),r=[Math.cos(p)*S,v,Math.sin(p)*S];U&&A.addSegment(U,r,.34,.92,.94,.9),U=r}}const F=(s[0]-a[0])/42*((s[1]-a[1])/48)*((s[2]-a[2])/42);return{volume:{width:42,height:48,depth:42,boundsMin:a,boundsMax:s,data:c,kind:"qi_volume"},streamlines:A.build("spirit_qi_circulation_field"),shardOrbits:P,energyBudget:Number((C*F).toFixed(2)),solidCells:w,totalCells:2016*42}}const xe={id:"atmosphere",code:"A-06",familyVi:"Chất khí & Khí quyển",titleVi:"Vân Hải Khí Lưu",subtitleVi:"Biển mây đa tầng uốn quanh cô phong địa hình qua trường thể tích 3D & tán xạ mặt trời",methodTitle:"Trường mật độ khí 3D cuốn xoáy địa hình (Orographic Curl-Advected 3D Volume) + Raymarching sâu",methodSummary:"Không dùng tấm giấy billboard hay khối đá trắng: mật độ mây đa tầng lưu thực trong Texture 3D (56×36×56), bị trường địa hình đỉnh núi đẩy dâng và rẽ dòng; dựng hình bằng Raymarching tích hợp bộ đệm độ sâu và tán xạ Henyey-Greenstein.",formSynthesisNote:"Trường khí 3D 56×36×56 (Worley billow + curl-noise + nâng địa hình) & cô phong đá nền 52×64×52.",visualApproxNote:"Tán xạ ngược nắng viền bạc (silver-lining), tự đổ bóng 4 bước trong thể tích, sắc độ tầng Organic Pixel mềm.",verifiedSimNote:"Trường khí lưu địa hình tĩnh kết hợp cuốn dịch liên tục (chưa giải Navier-Stokes khí tượng toàn vị diện — Giai đoạn C/D).",defaultSeeds:{sceneSeed:62319,formSeed:91504,substrateSeed:47218,detailSeed:29481},cameraPresets:[{id:"hero",label:"Biển Mây Cô Phong",target:[0,2.35,0],yaw:.72,pitch:.22,distance:11.2},{id:"inside",label:"Tiến Vào Lòng Mây",target:[.2,2.2,.4],yaw:1.45,pitch:.06,distance:5.2},{id:"above",label:"Vượt Trên Biển Mây",target:[0,2.5,0],yaw:-.48,pitch:.68,distance:10.4},{id:"under",label:"Nhìn Từ Đáy Mây",target:[0,2.1,0],yaw:2.35,pitch:-.18,distance:9.6}],lighting:{sunDir:et([.74,.44,.5]),sunColor:[1,.91,.74],skyTop:[.13,.24,.42],skyHorizon:[.76,.73,.68],fogColor:[.58,.63,.7],fogDensity:.014,ambientStrength:.94}};function Je(e){const n=performance.now(),o=new rt(e.formSeed,73),t=new rt(e.substrateSeed,89),i=new rt(e.detailSeed,113),a=t.range(4.35,4.95),s=t.range(-.45,.45),c=t.range(-.45,.45),l=t.range(0,Math.PI*2),m=Math.cos(l)*1.45,d=Math.sin(l)*1.45,w=(p,r,h)=>{const f=G(r/a,0,1.2),_=s*Math.sin(G(f,0,1)*Math.PI*.85),x=c*Math.sin(G(f,0,1)*Math.PI*.85),T=p-_,y=h-x,D=Math.atan2(y,T),b=1+.2*Math.cos(D*3+.4)+.1*Math.sin(D*5-r*.5),R=(1.35*Math.pow(1-G(f,0,1)*.82,.85)+.14)*b,k=Math.max(Math.hypot(T*.92,y*1.08)-R,Math.max(r-a,-.8-r)),Y=.85*(1-G(r/2.6,0,1)*.72)+.14,X=Math.max(Math.hypot(p-m,h-d)-Y,Math.max(r-2.6,-.8-r));let j=Ct(k,X,.45);return j<.65&&j>-.65&&(j+=(Rt(p*1.05,r*.7,h*1.05,e.substrateSeed+29,2)-.46)*.34,j-=Math.sin(r*4.8)*.06),j},C=new vt(46,54,46,[-3.3,-.95,-3.3],[3.3,5.2,3.3]);for(let p=0;p<C.nz;p++){const r=C.boundsMin[2]+p*C.cellSize[2];for(let h=0;h<C.ny;h++){const f=C.boundsMin[1]+h*C.cellSize[1];for(let _=0;_<C.nx;_++){const x=C.boundsMin[0]+_*C.cellSize[0];let T=w(x,f,r);const y=Math.max(Math.abs(x)-2.95,Math.max(Math.abs(r)-2.95,-.82-f));y>0&&(T=Math.max(T,y));let D=f>a*.62?N.OchreLimestone:N.InkSlateRock;T<.22&&T>-.22&&(f>2.2&&it(x*1.6,f*1.6,r*1.6,e.detailSeed+17,1)>.24?D=N.AlpineLichen:f>.6&&f<2.6&&it(x*1.8,f,r*1.8,e.detailSeed+51,1)>.3&&(D=N.MountainMoss)),C.setCell(_,h,p,T,D,G((f+1)/6,0,1),.35,1,0,0)}}}const P=$e(o,e.formSeed,w),E=performance.now(),A=St(C,"atmosphere_lone_peak","substrate",{edgeSharpness:.48,smoothPasses:1,scaleZoneFn:(p,r)=>r>a*.7?.65:.25}),F=performance.now(),M=new lt,L=new lt,U=new lt,u=A.vertices,g=u.length/14;for(let p=0;p<620&&M.count+L.count+U.count<140;p++){const r=i.int(0,Math.max(0,g-1))*14,h=u[r],f=u[r+1],_=u[r+2],x=u[r+3],T=u[r+4],y=u[r+5],D=u[r+9];f<.2||(T>.26&&f>1.85&&M.count<42?M.add(h+x*.04,f+.07,_+y*.04,i.range(.18,.36),x*.42,.92,y*.42,i.range(0,Math.PI*2),N.PineFoliage,D,.72,i.next()):T>.14&&L.count<64?L.add(h+x*.02,f+.02,_+y*.02,i.range(.12,.26),x*.5,.85,y*.5,i.range(0,Math.PI*2),f>2.4?N.AlpineLichen:N.MountainMoss,D,.55,i.next()):U.count<36&&U.add(h+x*.03,f,_+y*.03,i.range(.12,.24),x,T+.35,y,i.range(0,Math.PI*2),f>a*.58?N.OchreLimestone:N.InkSlateRock,D,.35,i.next()))}const v=C.computeStats(),I=performance.now(),S=[M.build("peak_summit_pines","companion","pine_frond_cluster",.09,1.8),L.build("peak_alpine_lichen","companion","moss_tuft",.01,1),U.build("peak_crag_chips","companion","rock_chip",0,1)];return{meta:xe,seeds:e,meshes:[A],clusters:S,researchLines:[P.streamlines],sliceVolume:C.packForSliceTexture(),gasVolume:P.volume,fluidRuntime:null,timings:{fieldSynthesisMs:Number((E-n).toFixed(1)),surfaceExtractionMs:Number((F-E).toFixed(1)),microClusterMs:Number((I-F).toFixed(1)),totalMs:Number((I-n).toFixed(1))},matterMetrics:{volumeCellCount:P.totalCells+v.cellCount,solidVoxelCount:P.solidCells,estimatedVolumeUnits:Number((P.solidCells*.0052).toFixed(2)),primaryTriangles:2,substrateTriangles:A.indices.length/3,companionTriangles:0,microClusterCount:S.reduce((p,r)=>p+r.count,0),uniqueMaterialIds:v.uniqueMaterials,methodSignature:"3d-orographic-curl-cloud-raymarch"}}}const ve={id:"qi_element",code:"A-07",familyVi:"Linh khí & Nguyên tố",titleVi:"Ngưng Linh Huyền Mạch",subtitleVi:"Trường linh khí xoắn kép ngưng tụ băng tinh nguyên tố, nâng mảnh thạch & tuần hoàn bảo toàn",methodTitle:"Trường thế nguyên tố & xoắn dòng 3D (Coupled Curl-Potential Field) + Ngưng tụ vật chất thực",methodSummary:"Không biểu diễn linh khí chỉ bằng hạt phát sáng: trường thế 3D hữu hạn ngân sách năng lượng thực sự tác động lên vật chất xung quanh — làm kết tinh viền huyền băng trên địa mạch và nâng định hướng các mảnh đá/tinh thể theo đường dòng xoắn.",formSynthesisNote:"Trường linh khí 3D 48×56×48 + tinh thể huyền băng pha chuyển + 54 mảnh vật chất lơ lửng theo đường dòng.",visualApproxNote:"Raymarching thể tích phân tầng ngọc–kim + quỹ đạo tuần hoàn mượt quanh trục xoắn.",verifiedSimNote:"Ngân sách mật độ tích phân hữu hạn & vị trí cân bằng theo trường vector 3D (chưa triển khai hấp thụ/tiêu hao động theo sinh linh — Giai đoạn D).",defaultSeeds:{sceneSeed:73411,formSeed:29841,substrateSeed:61037,detailSeed:15923},cameraPresets:[{id:"hero",label:"Toàn cảnh Huyền Mạch",target:[0,2.45,0],yaw:.68,pitch:.22,distance:10.6},{id:"rime",label:"Pha Chuyển Huyền Băng",target:[0,1.15,.2],yaw:1.4,pitch:.18,distance:5},{id:"vortex",label:"Lõi Xoắn & Mảnh Lơ Lửng",target:[0,3.1,0],yaw:-.52,pitch:.05,distance:5.8},{id:"top",label:"Đối Xứng Tuần Hoàn",target:[0,2.2,0],yaw:2.4,pitch:.86,distance:9.8}],lighting:{sunDir:et([.44,.66,.6]),sunColor:[.96,.95,.86],skyTop:[.08,.14,.24],skyHorizon:[.28,.42,.5],fogColor:[.16,.26,.34],fogDensity:.02,ambientStrength:.88}};function tn(e){const n=performance.now(),o=new rt(e.formSeed,83),t=new rt(e.substrateSeed,97),i=new rt(e.detailSeed,127),a=Qe(o,e.formSeed),s=new vt(46,28,46,[-4.2,-1.35,-4.2],[4.2,2.05,4.2]),c=t.int(4,6),l=t.range(0,Math.PI*2);for(let g=0;g<s.nz;g++){const v=s.boundsMin[2]+g*s.cellSize[2];for(let I=0;I<s.ny;I++){const S=s.boundsMin[1]+I*s.cellSize[1];for(let p=0;p<s.nx;p++){const r=s.boundsMin[0]+p*s.cellSize[0],h=Math.hypot(r,v);if(h>4.2)continue;const f=Math.atan2(v,r),_=3.55+.42*Math.cos(f*3+l)+it(r*.55,0,v*.55,e.substrateSeed+19,1)*.55,x=.82*Math.exp(-Math.pow((h-1.95)/.72,2)),T=-.68*Math.exp(-h*h*1.15),y=Math.abs(Math.sin(f*c*.5+l+h*.35)),D=(1-G(y*4.5,0,1))*.34*G(1-h/3.2,0,1),b=.25+x+T-D,R=-1.15+h/Math.max(1,_)*.95,k=Math.max(S-b,Math.max(R-S,h-_));let Y=k,X=b;if(k<.65&&k>-.65){const O=(Rt(r*.9,S*.8,v*.9,e.substrateSeed+53,2)-.45)*.38;X=b+O,Y=Math.max(S-X,Math.max(R-S,h-_))}let j=N.VolcanicBasalt,W=.2;Y<.25&&(D>.14||h<1.25&&S>X-.22?(j=h<1.25?N.SpiritQiRime:N.MineralVein,W=.88):S>X-.18&&h>2.2&&it(r*1.5,S,v*1.5,e.detailSeed+23,1)>.24&&(j=N.AlpineLichen)),s.setCell(p,I,g,Y,j,G((S+1.3)/3.2,0,1),W,1,0,0)}}}const m=performance.now(),d=St(s,"qi_conduit_basin","substrate",{edgeSharpness:.52,smoothPasses:1,scaleZoneFn:(g,v,I,S,p,r,h)=>h===N.SpiritQiRime||h===N.MineralVein?.88:.25}),w=[],C=o.int(7,10);for(let g=0;g<C;g++){const v=g/C*Math.PI*2+o.range(-.2,.2),I=o.range(.95,1.65),S=-o.range(.22,.48);w.push({origin:[Math.cos(v)*I,.35,Math.sin(v)*I],axis:et([Math.cos(v)*S,1,Math.sin(v)*S]),length:o.range(.85,1.75),radius:o.range(.16,.3),sides:6,taper:.25,tipHeight:o.range(.42,.72),stepCount:3,matId:g%3===0?N.JadeCrystal:N.SpiritQiRime,seedOffset:o.range(0,Math.PI)})}const P=de(w,o,"qi_phase_rime_spires","primary"),E=performance.now(),A=new lt,F=new lt;for(const g of a.shardOrbits)g.isCrystal?F.add(g.pos[0],g.pos[1],g.pos[2],g.scale,g.axis[0],g.axis[1],g.axis[2],i.range(0,Math.PI*2),i.next()<.65?N.SpiritQiRime:N.JadeCrystal,.95,.92,g.phase):A.add(g.pos[0],g.pos[1],g.pos[2],g.scale,g.axis[0],g.axis[1],g.axis[2],i.range(0,Math.PI*2),i.next()<.6?N.VolcanicBasalt:N.MineralVein,.82,.55,g.phase);const M=new lt;for(let g=0;g<95;g++){const v=i.range(0,Math.PI*2),I=i.range(1.9,3.25),S=Math.cos(v)*I,p=Math.sin(v)*I;let r=1.6;for(;r>-.3&&s.sampleSdf(S,r,p)>0;)r-=.08;r<=-.25||M.add(S,r+.02,p,i.range(.12,.28),i.signed()*.4,1,i.signed()*.4,i.range(0,Math.PI*2),N.VolcanicBasalt,.74,.25,i.next())}const L=s.computeStats(),U=performance.now(),u=[A.build("qi_levitating_stone_shards","primary","qi_shard",0,1,.32),F.build("qi_levitating_rime_crystals","primary","crystal_needle",0,1,.48),M.build("qi_basin_rubble","companion","rock_chip",0,1,0)];return{meta:ve,seeds:e,meshes:[P,d],clusters:u,researchLines:[a.streamlines],sliceVolume:s.packForSliceTexture(),gasVolume:a.volume,fluidRuntime:null,timings:{fieldSynthesisMs:Number((m-n).toFixed(1)),surfaceExtractionMs:Number((E-m).toFixed(1)),microClusterMs:Number((U-E).toFixed(1)),totalMs:Number((U-n).toFixed(1))},matterMetrics:{volumeCellCount:a.totalCells+L.cellCount,solidVoxelCount:a.solidCells,estimatedVolumeUnits:a.energyBudget,primaryTriangles:P.indices.length/3,substrateTriangles:d.indices.length/3,companionTriangles:0,microClusterCount:u.reduce((g,v)=>g+v.count,0),uniqueMaterialIds:Array.from(new Set([...L.uniqueMaterials,N.SpiritQiRime,N.JadeCrystal])).sort((g,v)=>g-v),methodSignature:"3d-coupled-elemental-qi-curl-phase-condensation"}}}const Tt=[{meta:ue,build:ke},{meta:me,build:He},{meta:fe,build:qe},{meta:pe,build:Ze},{meta:ge,build:Ke},{meta:xe,build:Je},{meta:ve,build:tn}],ne={geology:Tt[0],mineral:Tt[1],flora:Tt[2],mythic_bio:Tt[3],fluid:Tt[4],atmosphere:Tt[5],qi_element:Tt[6]};class en{target=[0,1.5,0];yaw=.65;pitch=.32;distance=9.5;goalTarget=[0,1.5,0];goalYaw=.65;goalPitch=.32;goalDistance=9.5;fovRad=42*Math.PI/180;near=.15;far=140;eye=[0,3,9];viewMatrix=new Float32Array(16);projMatrix=new Float32Array(16);viewProjMatrix=new Float32Array(16);invViewProjMatrix=new Float32Array(16);activePointers=new Map;lastPinchDist=0;lastPinchMid={x:0,y:0};isPanningMouse=!1;autoRotate=!1;lastInteractTime=0;setPreset(n,o=!1){this.goalTarget=[...n.target],this.goalYaw=n.yaw,this.goalPitch=G(n.pitch,-1.25,1.42),this.goalDistance=G(n.distance,1.4,34),o&&(this.target=[...this.goalTarget],this.yaw=this.goalYaw,this.pitch=this.goalPitch,this.distance=this.goalDistance)}setAutoRotate(n){this.autoRotate=n}getAutoRotate(){return this.autoRotate}attach(n){const o=c=>{if(n.setPointerCapture(c.pointerId),this.activePointers.set(c.pointerId,{x:c.clientX,y:c.clientY}),this.lastInteractTime=performance.now(),c.pointerType==="mouse"&&(c.button===2||c.button===1||c.shiftKey)?this.isPanningMouse=!0:c.pointerType==="mouse"&&c.button===0&&(this.isPanningMouse=!1),this.activePointers.size===2){const l=Array.from(this.activePointers.values());this.lastPinchDist=Math.hypot(l[1].x-l[0].x,l[1].y-l[0].y),this.lastPinchMid={x:(l[0].x+l[1].x)*.5,y:(l[0].y+l[1].y)*.5}}},t=c=>{const l=this.activePointers.get(c.pointerId);if(!l)return;const m=c.clientX-l.x,d=c.clientY-l.y;if(l.x=c.clientX,l.y=c.clientY,this.lastInteractTime=performance.now(),this.activePointers.size===1)this.isPanningMouse?this.panPixels(m,d):(this.goalYaw-=m*.0068,this.goalPitch=G(this.goalPitch+d*.0058,-1.25,1.42));else if(this.activePointers.size===2){const w=Array.from(this.activePointers.values()),C=Math.hypot(w[1].x-w[0].x,w[1].y-w[0].y),P={x:(w[0].x+w[1].x)*.5,y:(w[0].y+w[1].y)*.5};if(this.lastPinchDist>4){const E=this.lastPinchDist/Math.max(4,C);this.goalDistance=G(this.goalDistance*E,1.4,34)}this.panPixels(P.x-this.lastPinchMid.x,P.y-this.lastPinchMid.y),this.lastPinchDist=C,this.lastPinchMid=P}},i=c=>{this.activePointers.delete(c.pointerId),this.activePointers.size<2&&(this.lastPinchDist=0),this.activePointers.size===0&&(this.isPanningMouse=!1)},a=c=>{c.preventDefault();const l=Math.exp(c.deltaY*.0011);this.goalDistance=G(this.goalDistance*l,1.4,34),this.lastInteractTime=performance.now()},s=c=>c.preventDefault();return n.addEventListener("pointerdown",o),n.addEventListener("pointermove",t),n.addEventListener("pointerup",i),n.addEventListener("pointercancel",i),n.addEventListener("wheel",a,{passive:!1}),n.addEventListener("contextmenu",s),()=>{n.removeEventListener("pointerdown",o),n.removeEventListener("pointermove",t),n.removeEventListener("pointerup",i),n.removeEventListener("pointercancel",i),n.removeEventListener("wheel",a),n.removeEventListener("contextmenu",s)}}panPixels(n,o){const t=this.distance*.0014,i=et([-Math.cos(this.pitch)*Math.sin(this.yaw),-Math.sin(this.pitch),-Math.cos(this.pitch)*Math.cos(this.yaw)]),a=et(yt(i,[0,1,0])),s=yt(a,i);this.goalTarget=ut(this.goalTarget,ut(dt(a,-n*t),dt(s,o*t))),this.goalTarget[0]=G(this.goalTarget[0],-10,10),this.goalTarget[1]=G(this.goalTarget[1],-4,10),this.goalTarget[2]=G(this.goalTarget[2],-10,10)}update(n,o){this.autoRotate&&this.activePointers.size===0&&performance.now()-this.lastInteractTime>1200&&(this.goalYaw+=n*.16);const t=1-Math.exp(-Math.min(.1,n)*11.5);this.yaw=_t(this.yaw,this.goalYaw,t),this.pitch=_t(this.pitch,this.goalPitch,t),this.distance=_t(this.distance,this.goalDistance,t),this.target[0]=_t(this.target[0],this.goalTarget[0],t),this.target[1]=_t(this.target[1],this.goalTarget[1],t),this.target[2]=_t(this.target[2],this.goalTarget[2],t);const i=Math.cos(this.pitch);this.eye=[this.target[0]+this.distance*i*Math.sin(this.yaw),this.target[1]+this.distance*Math.sin(this.pitch),this.target[2]+this.distance*i*Math.cos(this.yaw)],this.viewMatrix=le(this.eye,this.target,[0,1,0]),this.projMatrix=Le(this.fovRad,o,this.near,this.far),this.viewProjMatrix=ce(this.projMatrix,this.viewMatrix),this.invViewProjMatrix=De(this.viewProjMatrix)}}function nn(e){const n=e.getContext("webgl2",{alpha:!1,antialias:!1,depth:!0,stencil:!1,powerPreference:"high-performance",preserveDrawingBuffer:!1});if(!n)throw new Error("Trình duyệt không hỗ trợ WebGL2.");let o=n.getParameter(n.RENDERER),t=n.getParameter(n.VENDOR);const i=n.getExtension("WEBGL_debug_renderer_info");return i&&(o=n.getParameter(i.UNMASKED_RENDERER_WEBGL)||o,t=n.getParameter(i.UNMASKED_VENDOR_WEBGL)||t),{gl:n,caps:{renderer:o,vendor:t,maxTextureSize:n.getParameter(n.MAX_TEXTURE_SIZE),max3DTextureSize:n.getParameter(n.MAX_3D_TEXTURE_SIZE)}}}function Mt(e,n,o,t){const i=e.createShader(e.VERTEX_SHADER);if(e.shaderSource(i,n),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS)){const c=e.getShaderInfoLog(i);throw e.deleteShader(i),new Error(`[Shader ${t} VS] ${c}`)}const a=e.createShader(e.FRAGMENT_SHADER);if(e.shaderSource(a,o),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS)){const c=e.getShaderInfoLog(a);throw e.deleteShader(i),e.deleteShader(a),new Error(`[Shader ${t} FS] ${c}`)}const s=e.createProgram();if(e.attachShader(s,i),e.attachShader(s,a),e.linkProgram(s),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(s,e.LINK_STATUS)){const c=e.getProgramInfoLog(s);throw e.deleteProgram(s),new Error(`[Shader ${t} Link] ${c}`)}return s}function oe(e,n,o){const t=Math.max(1,Math.floor(n)),i=Math.max(1,Math.floor(o)),a=e.createTexture();e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,t,i,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const s=e.createTexture();e.bindTexture(e.TEXTURE_2D,s),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,t,i,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const c=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,c),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,s,0);const l=e.checkFramebufferStatus(e.FRAMEBUFFER);if(l!==e.FRAMEBUFFER_COMPLETE)throw new Error(`ColorDepthTarget FBO incomplete: 0x${l.toString(16)}`);return e.bindFramebuffer(e.FRAMEBUFFER,null),{fbo:c,colorTex:a,depthTex:s,width:t,height:i}}function ie(e,n){n&&(e.deleteFramebuffer(n.fbo),e.deleteTexture(n.colorTex),e.deleteTexture(n.depthTex))}function on(e,n){const o=e.createTexture();e.bindTexture(e.TEXTURE_2D,o),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,n,n,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const t=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,t),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE);const i=e.checkFramebufferStatus(e.FRAMEBUFFER);if(i!==e.FRAMEBUFFER_COMPLETE)throw new Error(`ShadowTarget FBO incomplete: 0x${i.toString(16)}`);return e.bindFramebuffer(e.FRAMEBUFFER,null),{fbo:t,depthTex:o,size:n}}const kt=Bt.toFixed(1),Me=`
uniform sampler2D uMatLut;
uniform sampler2D uShadowMap;
uniform mat4 uLightViewProj;
uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uAmbientStrength;
uniform float uTime;
uniform int uRenderMode; // 0=OrganicPixel, 1=RawForm, 2=ScaleZones, 3=MaterialMap
uniform float uSliceEnabled;
uniform vec3 uSliceNormal;
uniform float uSliceDist;

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec4 fetchLut(float matId, float row) {
  float u = (clamp(matId, 0.0, ${kt} - 1.0) + 0.5) / ${kt};
  float v = (row + 0.5) / 8.0;
  return texture(uMatLut, vec2(u, v));
}

// 5-stop hue-shifted Hoa Ha material ramp lookup with smooth/crisp step interpolation
vec3 sampleMaterialRamp(float matId, float t, float sharpness) {
  float x = clamp(t, 0.0, 1.0) * 4.0;
  float idx = floor(x);
  float frac = fract(x);
  // Material-specific tonal step curve: keeps Organic 3D Pixel tonal clustering without ugly hard aliasing
  float halfEdge = mix(0.46, 0.11, sharpness);
  float blend = smoothstep(0.5 - halfEdge, 0.5 + halfEdge, frac);
  vec3 c0 = fetchLut(matId, min(idx, 4.0)).rgb;
  vec3 c1 = fetchLut(matId, min(idx + 1.0, 4.0)).rgb;
  return mix(c0, c1, blend);
}

// Structure-aligned 3D object-space micro-matter cluster hash (zero camera swim!)
float evalMicroCluster(vec3 worldPos, vec3 nrm, vec3 flowDir, float matId, float stratum, out float clusterEdge) {
  vec4 scalePat = fetchLut(matId, 6.0);
  vec3 sc = max(scalePat.xyz * 32.0, vec3(2.0));
  float pat = floor(scalePat.w * 7.0 + 0.5);

  vec3 T = normalize(flowDir - nrm * dot(flowDir, nrm) + vec3(1e-4, 0.0, 1e-4));
  vec3 B = normalize(cross(nrm, T));
  // Local structure-aligned coordinates
  vec3 lp = vec3(dot(worldPos, T), dot(worldPos, B), dot(worldPos, nrm));

  vec3 gridCoord;
  if (pat < 0.5) {
    // Strata rock: horizontal bedding layers with staggered tectonic masonry offsets
    float layer = floor((worldPos.y + stratum * 0.75) * sc.y * 0.45);
    float stagger = hash31(vec3(layer, 17.0, 3.0)) * 2.7;
    gridCoord = vec3(lp.x * sc.x * 0.35 + stagger, (worldPos.y + stratum * 0.75) * sc.y * 0.45, lp.z * sc.z * 0.35);
  } else if (pat < 1.5) {
    // Crystalline cleavage lamellae: sharp stepped terraces perpendicular to crystal axis
    gridCoord = vec3(lp.x * sc.x * 0.3, lp.y * sc.y * 0.55 + stratum * 4.0, lp.z * sc.z * 0.3);
  } else if (pat < 2.5) {
    // Fibrous bark / tendrils: twisted longitudinal wood fibers along growth flowDir
    float twist = sin(lp.x * 2.2 + stratum * 6.2831) * 0.35;
    gridCoord = vec3(lp.x * sc.y * 0.45, (lp.y + twist) * sc.x * 0.45, lp.z * sc.z * 0.45);
  } else if (pat < 3.5) {
    // Botanical foliage / moss: tight organic cellular clusters
    gridCoord = worldPos * sc * 0.42;
  } else {
    // Concentric organic / fluid micro-lamellae
    float radial = length(worldPos.xz) * sc.x * 0.38 + stratum * 5.0;
    gridCoord = vec3(radial, worldPos.y * sc.y * 0.38, atan(worldPos.z, worldPos.x) * 6.0);
  }

  vec3 cell = floor(gridCoord);
  vec3 f = fract(gridCoord);
  float h = hash31(cell);
  // Subtle micro-bevel edge within cluster cell
  vec3 distEdge = min(f, 1.0 - f);
  float edge = smoothstep(0.0, 0.14, min(distEdge.x, min(distEdge.y, distEdge.z)));

  // Derivative-aware LOD damping: smoothly dissolves high-frequency clusters at far distances to avoid pixel crawl!
  float fw = length(fwidth(gridCoord));
  float stability = 1.0 - smoothstep(0.55, 1.85, fw);
  clusterEdge = mix(1.0, edge, stability * 0.65);
  return mix(0.5, h, stability);
}

float sampleShadowPCF(vec3 worldPos, vec3 nrm) {
  float bias = max(0.0022, 0.0055 * (1.0 - max(0.0, dot(nrm, uSunDir))));
  vec4 lp = uLightViewProj * vec4(worldPos + nrm * 0.035, 1.0);
  vec3 proj = lp.xyz / max(1e-5, lp.w) * 0.5 + 0.5;
  if (proj.x < 0.01 || proj.x > 0.99 || proj.y < 0.01 || proj.y > 0.99 || proj.z > 0.995) {
    return 1.0;
  }
  vec2 texel = 1.0 / vec2(textureSize(uShadowMap, 0));
  float sum = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      float d = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texel * 1.35).r;
      sum += (proj.z - bias <= d) ? 1.0 : 0.0;
    }
  }
  return sum / 9.0;
}

vec3 shadeOrganicPixelSurface(
  vec3 worldPos,
  vec3 nrm,
  vec3 flowDir,
  float matId,
  float stratum,
  float aux,
  float volAO,
  float scaleZone
) {
  vec3 N = normalize(nrm);
  vec3 V = normalize(uCameraPos - worldPos);
  vec3 L = normalize(uSunDir);
  float shadow = sampleShadowPCF(worldPos, N);
  float ndl = max(0.0, dot(N, L));
  float backLight = max(0.0, dot(-N, L));
  float skyHemi = N.y * 0.5 + 0.5;

  // Mode 1: Raw Form verification (NO micro-cluster texture, NO post-FX, pure sculptural form + AO + key light)
  if (uRenderMode == 1) {
    float rawLit = (ndl * shadow * 0.72 + skyHemi * 0.28) * volAO;
    vec3 warmClay = mix(vec3(0.24, 0.27, 0.31), vec3(0.86, 0.84, 0.79), clamp(rawLit, 0.0, 1.0));
    float rim = pow(1.0 - max(0.0, dot(N, V)), 3.0) * 0.14 * skyHemi;
    return warmClay + vec3(rim);
  }

  // Mode 2: Macro / Meso / Micro structural zone inspection
  if (uRenderMode == 2) {
    vec3 macroC = vec3(0.18, 0.30, 0.52);
    vec3 mesoC  = vec3(0.84, 0.58, 0.24);
    vec3 microC = vec3(0.24, 0.78, 0.62);
    vec3 zc = scaleZone < 0.5
      ? mix(macroC, mesoC, clamp(scaleZone * 2.0, 0.0, 1.0))
      : mix(mesoC, microC, clamp((scaleZone - 0.5) * 2.0, 0.0, 1.0));
    float lit = (ndl * shadow * 0.65 + 0.35) * mix(0.5, 1.0, volAO);
    return zc * lit;
  }

  // Mode 3: Material ID & anisotropic micro-cluster axis visualization
  if (uRenderMode == 3) {
    vec3 dbg = fetchLut(matId, 7.0).rgb;
    float edge = 1.0;
    float cl = evalMicroCluster(worldPos, N, flowDir, matId, stratum, edge);
    float lit = (ndl * shadow * 0.55 + 0.45) * mix(0.55, 1.0, volAO);
    return dbg * lit * mix(0.82, 1.12, cl) * mix(0.88, 1.0, edge);
  }

  // Mode 0: Full High-Fidelity Organic 3D Pixel shading
  vec4 phys = fetchLut(matId, 5.0);
  float sharpness = phys.x;
  float specStrength = phys.y;
  float sssStrength = phys.z;
  float emissive = phys.w;
  float clusterContrast = fetchLut(matId, 7.0).a;

  float clusterEdge = 1.0;
  float clusterHash = evalMicroCluster(worldPos, N, flowDir, matId, stratum, clusterEdge);

  // Continuous irradiance driven by key light + shadow + hemisphere sky + volumetric AO
  float wrapNdl = clamp((dot(N, L) + 0.12) / 1.12, 0.0, 1.0);
  float direct = wrapNdl * mix(0.08, 1.0, shadow);
  float hemi = mix(0.10, 0.44, skyHemi) * uAmbientStrength;
  float baseLum = (direct * 0.84 + hemi * 0.36) * mix(0.24, 1.0, volAO);

  // Subsurface scattering (backlit leaves, lotus petals, jade crystals, damp ridges)
  float sss = pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), 2.4) * (0.35 + 0.65 * backLight) * sssStrength * (0.4 + 0.6 * volAO);

  // Cluster-perturbed tonal luminance: breaks light/shadow terminators into crisp 3D object-space pixel clusters!
  float clusterPerturb = (clusterHash - 0.5) * clusterContrast * 1.18;
  float stratumPerturb = (fract(stratum * 6.0) - 0.5) * 0.045;
  float finalLum = clamp(baseLum + sss * 0.38 + clusterPerturb + stratumPerturb, 0.0, 1.0);

  vec3 col = sampleMaterialRamp(matId, finalLum, sharpness);

  // Subtle dark micro-seam along cluster edge for sculptural tactile density
  col *= mix(0.89, 1.05, clusterEdge);

  // Crisp stepped specular highlight (jade facets, wet gorge rock, mineral veins)
  vec3 H = normalize(L + V);
  float specPow = mix(18.0, 68.0, specStrength);
  float rawSpec = pow(max(0.0, dot(N, H)), specPow) * specStrength * shadow;
  float steppedSpec = smoothstep(0.18, 0.42, rawSpec + (clusterHash - 0.5) * 0.08) * specStrength * 0.58;
  col += uSunColor * steppedSpec;

  // Atmospheric rim accent tinted by sky horizon for mountain silhouette separation
  float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2);
  col += mix(uSkyHorizon, uSunColor, 0.35) * fresnel * (0.10 + 0.18 * specStrength) * volAO * skyHemi;

  // Subsurface warm glow tint on translucent flora / lotus / crystals
  if (sssStrength > 0.05) {
    vec3 sssTint = fetchLut(matId, 3.0).rgb;
    col += sssTint * sss * 0.34;
  }

  // Restrained self-luminance (spores, qi rime)
  if (emissive > 0.01) {
    vec3 emCol = fetchLut(matId, 4.0).rgb;
    col += emCol * emissive * (0.45 + 0.55 * aux);
  }

  // Hoa Ha aerial perspective depth haze (subtle, never obscures form)
  float dist = length(uCameraPos - worldPos);
  float fogAmt = 1.0 - exp(-dist * dist * uFogDensity * uFogDensity);
  float heightFade = exp(-max(0.0, worldPos.y + 1.5) * 0.16);
  col = mix(col, uFogColor, clamp(fogAmt * (0.48 + 0.42 * heightFade), 0.0, 0.55));

  return col;
}
`,se=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aMatData;
layout(location = 3) in vec3 aFlowDir;
layout(location = 4) in float aScaleZone;

uniform mat4 uViewProj;

out vec3 vWorldPos;
out vec3 vNormal;
flat out float vMatId;
out vec3 vMatAux; // (stratum, aux, volAO)
out vec3 vFlowDir;
out float vScaleZone;

void main() {
  vWorldPos = aPosition;
  vNormal = aNormal;
  vMatId = floor(aMatData.x + 0.5);
  vMatAux = aMatData.yzw;
  vFlowDir = aFlowDir;
  vScaleZone = aScaleZone;
  gl_Position = uViewProj * vec4(aPosition, 1.0);
}
`,ae=`#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
flat in float vMatId;
in vec3 vMatAux;
in vec3 vFlowDir;
in float vScaleZone;

out vec4 outColor;

${Me}

void main() {
  if (uSliceEnabled > 0.5 && dot(vWorldPos, uSliceNormal) > uSliceDist) {
    discard;
  }
  vec3 N = gl_FrontFacing ? vNormal : -vNormal;
  vec3 col = shadeOrganicPixelSurface(
    vWorldPos,
    N,
    vFlowDir,
    vMatId,
    vMatAux.x,
    vMatAux.y,
    vMatAux.z,
    vScaleZone
  );
  outColor = vec4(col, 1.0);
}
`,sn=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
uniform mat4 uLightViewProj;
void main() {
  gl_Position = uLightViewProj * vec4(aPosition, 1.0);
}
`,re=`#version 300 es
precision highp float;
void main() {
  // Depth written automatically
}
`,an=`#version 300 es
precision highp float;

// Prototype vertex attributes
layout(location = 0) in vec3 aLocalPos;
layout(location = 1) in vec3 aLocalNormal;
layout(location = 2) in vec2 aLocalMeta; // (localShade, tipFactor)

// Per-instance attributes (divisor = 1)
layout(location = 3) in vec4 aInstPosScale; // xyz, scale
layout(location = 4) in vec4 aInstUpRoll;   // up.xyz, roll
layout(location = 5) in vec4 aInstMatAux;   // matId, ao, aux, phase

uniform mat4 uViewProj;
uniform float uTime;
uniform float uSwayAmp;
uniform float uSwaySpeed;
uniform float uOrbitSpeed;

out vec3 vWorldPos;
out vec3 vNormal;
flat out float vMatId;
out vec3 vMatAux;
out vec3 vFlowDir;
out float vScaleZone;

mat3 buildBasis(vec3 upAxis, float roll) {
  vec3 U = normalize(upAxis);
  vec3 ref = abs(U.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 R = normalize(cross(ref, U));
  vec3 F = cross(U, R);
  float c = cos(roll);
  float s = sin(roll);
  vec3 Rr = R * c + F * s;
  vec3 Fr = -R * s + F * c;
  return mat3(Rr, U, Fr);
}

void main() {
  vec3 instPos = aInstPosScale.xyz;
  float sc = aInstPosScale.w;
  float phase = aInstMatAux.w;

  if (abs(uOrbitSpeed) > 0.0001) {
    float ang = uTime * uOrbitSpeed * (0.65 + 0.55 * fract(phase * 3.17));
    float ca = cos(ang);
    float sa = sin(ang);
    instPos.xz = mat2(ca, -sa, sa, ca) * instPos.xz;
    instPos.y += sin(uTime * 1.4 + phase * 6.2831) * 0.14;
  }

  mat3 basis = buildBasis(aInstUpRoll.xyz, aInstUpRoll.w + uTime * uOrbitSpeed * 0.5);
  vec3 worldOffset = basis * (aLocalPos * sc);

  if (uSwayAmp > 0.0001) {
    float wind = sin(uTime * uSwaySpeed + phase * 6.2831 + instPos.x * 0.9 + instPos.z * 0.7);
    float gust = cos(uTime * uSwaySpeed * 0.63 + phase * 11.3);
    worldOffset.x += (wind * 0.7 + gust * 0.3) * uSwayAmp * aLocalMeta.y * sc;
    worldOffset.z += (gust * 0.7 - wind * 0.3) * uSwayAmp * aLocalMeta.y * sc;
  }

  vWorldPos = instPos + worldOffset;
  vNormal = normalize(basis * aLocalNormal);
  float ao = clamp(aInstMatAux.y * mix(0.62, 1.12, aLocalMeta.x), 0.16, 1.0);
  vMatId = floor(aInstMatAux.x + 0.5);
  vMatAux = vec3(aLocalMeta.y, aInstMatAux.z, ao);
  vFlowDir = basis[1];
  vScaleZone = 1.0;
  gl_Position = uViewProj * vec4(vWorldPos, 1.0);
}
`,rn=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aLocalPos;
layout(location = 2) in vec2 aLocalMeta;
layout(location = 3) in vec4 aInstPosScale;
layout(location = 4) in vec4 aInstUpRoll;
layout(location = 5) in vec4 aInstMatAux;

uniform mat4 uLightViewProj;
uniform float uTime;
uniform float uSwayAmp;
uniform float uSwaySpeed;
uniform float uOrbitSpeed;

mat3 buildBasis(vec3 upAxis, float roll) {
  vec3 U = normalize(upAxis);
  vec3 ref = abs(U.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 R = normalize(cross(ref, U));
  vec3 F = cross(U, R);
  float c = cos(roll);
  float s = sin(roll);
  return mat3(R * c + F * s, U, -R * s + F * c);
}

void main() {
  vec3 instPos = aInstPosScale.xyz;
  float sc = aInstPosScale.w;
  float phase = aInstMatAux.w;
  if (abs(uOrbitSpeed) > 0.0001) {
    float ang = uTime * uOrbitSpeed * (0.65 + 0.55 * fract(phase * 3.17));
    float ca = cos(ang);
    float sa = sin(ang);
    instPos.xz = mat2(ca, -sa, sa, ca) * instPos.xz;
    instPos.y += sin(uTime * 1.4 + phase * 6.2831) * 0.14;
  }
  mat3 basis = buildBasis(aInstUpRoll.xyz, aInstUpRoll.w + uTime * uOrbitSpeed * 0.5);
  vec3 worldOffset = basis * (aLocalPos * sc);
  gl_Position = uLightViewProj * vec4(instPos + worldOffset, 1.0);
}
`,cn=`#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
flat in float vMatId;
in vec3 vMatAux; // x=flowSpeed, y=waterfallMask, z=ao
in vec3 vFlowDir;
in float vScaleZone;

uniform sampler2D uOpaqueColor;
uniform sampler2D uOpaqueDepth;
uniform vec2 uViewportSize;
uniform mat4 uInvViewProj;

out vec4 outColor;

${Me}

vec3 reconstructWorldPos(vec2 uv, float depth01) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, depth01 * 2.0 - 1.0, 1.0);
  vec4 wp = uInvViewProj * ndc;
  return wp.xyz / max(1e-5, wp.w);
}

void main() {
  if (uSliceEnabled > 0.5 && dot(vWorldPos, uSliceNormal) > uSliceDist) {
    discard;
  }

  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 L = normalize(uSunDir);

  if (uRenderMode == 1) {
    float lit = max(0.0, dot(N, L)) * 0.65 + (N.y * 0.5 + 0.5) * 0.35;
    outColor = vec4(mix(vec3(0.22, 0.30, 0.36), vec3(0.76, 0.85, 0.89), lit), 0.92);
    return;
  }
  if (uRenderMode == 2) {
    outColor = vec4(vec3(0.18, 0.68, 0.86) * (0.45 + 0.55 * max(0.0, dot(N, L))), 0.88);
    return;
  }
  if (uRenderMode == 3) {
    vec3 dbg = fetchLut(vMatId, 7.0).rgb;
    float wave = fract(dot(vWorldPos.xz, normalize(vFlowDir.xz + vec2(1e-4))) * 2.0 - uTime * 1.4);
    outColor = vec4(dbg * mix(0.7, 1.15, smoothstep(0.4, 0.6, wave)), 0.88);
    return;
  }

  vec2 screenUv = gl_FragCoord.xy / uViewportSize;
  float bgDepth = texture(uOpaqueDepth, screenUv).r;
  vec3 bgWorld = reconstructWorldPos(screenUv, bgDepth);
  float waterThickness = max(0.0, length(bgWorld - vWorldPos));

  vec2 flow2 = normalize(vFlowDir.xz + vec2(1e-4, 0.0));
  float flowSpeed = vMatAux.x;
  float fallMask = vMatAux.y;

  float t1 = dot(vWorldPos.xz, flow2) * 5.2 - uTime * (1.8 + flowSpeed * 2.6);
  float t2 = dot(vWorldPos.xz, vec2(-flow2.y, flow2.x)) * 6.4 + sin(t1 * 0.6) * 1.4;
  float ripple = sin(t1) * 0.5 + sin(t2 - uTime * 1.3) * 0.5;

  vec3 rippleN = normalize(N + vec3(cos(t1) * 0.08, 0.0, sin(t2) * 0.08) * (0.6 + fallMask * 1.2));

  vec2 refrOffset = (rippleN.xz - N.xz) * 0.028 * clamp(waterThickness * 0.85, 0.0, 1.0);
  vec2 refrUv = clamp(screenUv + refrOffset, vec2(0.002), vec2(0.998));
  float refrDepth = texture(uOpaqueDepth, refrUv).r;
  vec3 bgColor = texture(uOpaqueColor, refrDepth >= gl_FragCoord.z ? refrUv : screenUv).rgb;

  // Deep Hoa Ha emerald-jade optical absorption
  float opticalDepth = clamp(waterThickness * 1.05 + fallMask * 0.3, 0.0, 4.0);
  vec3 shallowCol = fetchLut(16.0, 3.0).rgb;
  vec3 deepCol    = fetchLut(16.0, 0.0).rgb;
  vec3 transmit = exp(-opticalDepth * vec3(1.32, 0.52, 0.44));
  vec3 waterBody = mix(deepCol, shallowCol, clamp(exp(-opticalDepth * 0.78), 0.0, 1.0));
  vec3 refracted = bgColor * transmit + waterBody * (1.0 - transmit);

  float cCell = floor(vWorldPos.x * 7.5 + sin(vWorldPos.z * 3.0 - uTime * 2.0) * 0.6)
              + floor(vWorldPos.z * 7.5 + cos(vWorldPos.x * 3.0 - uTime * 1.7) * 0.6);
  float caustic = smoothstep(0.55, 0.88, sin(t1 * 1.1 + t2 * 0.9) * 0.5 + 0.5) * exp(-opticalDepth * 0.95);
  float pixelCaustic = smoothstep(0.35, 0.75, caustic + (hash31(vec3(cCell, floor(uTime * 3.0), 1.0)) - 0.5) * 0.12);
  refracted += fetchLut(16.0, 4.0).rgb * pixelCaustic * 0.30 * (1.0 - fallMask);

  float fresnel = pow(1.0 - max(0.0, dot(rippleN, V)), 3.5);
  vec3 skyRefl = mix(uSkyHorizon, uSkyTop, clamp(reflect(-V, rippleN).y * 0.7 + 0.3, 0.0, 1.0));
  vec3 col = mix(refracted, skyRefl, clamp(0.10 + fresnel * 0.68, 0.0, 0.84));

  vec3 H = normalize(L + V);
  float spec = pow(max(0.0, dot(rippleN, H)), 72.0);
  col += uSunColor * smoothstep(0.22, 0.42, spec) * 0.85;

  float shoreFoam = smoothstep(0.38, 0.03, waterThickness) * (1.0 - fallMask);
  float streamRibbons = smoothstep(0.28, 0.76, sin(vWorldPos.x * 16.0 + ripple * 2.2) * 0.5 + 0.5);
  float fallFoam = fallMask * clamp(0.32 + 0.56 * streamRibbons + 0.28 * flowSpeed, 0.0, 1.0);
  float crestFoam = smoothstep(0.45, 0.92, flowSpeed * 0.85 + ripple * 0.25);

  float foamMask = clamp(max(max(shoreFoam * 0.82, fallFoam), crestFoam * 0.78), 0.0, 1.0);
  vec3 fCell = floor(vWorldPos * 12.0 - vec3(0.0, uTime * 4.5 * fallMask, 0.0));
  float fNoise = hash31(fCell);
  float organicFoam = smoothstep(0.34, 0.62, foamMask + (fNoise - 0.5) * 0.24);
  float foamLit = clamp(max(0.0, dot(rippleN, L)) * 0.65 + 0.35, 0.0, 1.0);
  vec3 foamCol = sampleMaterialRamp(17.0, foamLit, 0.55);

  col = mix(col, foamCol, organicFoam * 0.92);

  float dist = length(uCameraPos - vWorldPos);
  float fogAmt = 1.0 - exp(-dist * dist * uFogDensity * uFogDensity);
  col = mix(col, uFogColor, clamp(fogAmt * 0.44, 0.0, 0.48));

  float alpha = clamp(mix(0.78, 0.98, max(organicFoam, clamp(opticalDepth * 0.48, 0.0, 1.0))), 0.74, 0.99);
  outColor = vec4(col, alpha);
}
`,$t=`#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`,ln=`#version 300 es
precision highp float;
precision highp sampler3D;

in vec2 vUv;
out vec4 outColor;

uniform sampler3D uGasVolume;
uniform sampler2D uOpaqueDepth;
uniform mat4 uInvViewProj;
uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uVolMin;
uniform vec3 uVolMax;
uniform float uTime;
uniform int uVolumeKind;
uniform int uRenderMode;
uniform float uSliceEnabled;
uniform vec3 uSliceNormal;
uniform float uSliceDist;

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

vec2 intersectBox(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
  vec3 invD = 1.0 / rd;
  vec3 t0s = (bmin - ro) * invD;
  vec3 t1s = (bmax - ro) * invD;
  vec3 tsm = min(t0s, t1s);
  vec3 tbg = max(t0s, t1s);
  float tNear = max(max(tsm.x, tsm.y), tsm.z);
  float tFar  = min(min(tbg.x, tbg.y), tbg.z);
  return vec2(max(0.0, tNear), tFar);
}

vec3 worldFromDepth(vec2 uv, float depth01) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, depth01 * 2.0 - 1.0, 1.0);
  vec4 wp = uInvViewProj * ndc;
  return wp.xyz / max(1e-5, wp.w);
}

// Single-fetch 3D volumetric sampler (fast mobile Safari & software WebGL friendly!)
vec4 sampleVolumeFast(vec3 worldPos, vec3 invSize) {
  vec3 uvw = (worldPos - uVolMin) * invSize;
  if (any(lessThan(uvw, vec3(0.0))) || any(greaterThan(uvw, vec3(1.0)))) {
    return vec4(0.0);
  }
  if (uVolumeKind == 0) {
    float drift = uTime * 0.014;
    vec3 e = min(uvw, 1.0 - uvw);
    float edgeFade = smoothstep(0.0, 0.13, min(e.x, min(e.y, e.z)));
    vec3 advUvw = vec3(fract(uvw.x - drift * (0.4 + 0.6 * uvw.y)), uvw.y, uvw.z);
    vec4 s = texture(uGasVolume, advUvw);
    float dens = max(0.0, s.r - (1.0 - s.b) * 0.22) * edgeFade;
    return vec4(dens, s.g, s.b, s.a);
  } else {
    vec2 centered = uvw.xz - 0.5;
    float ang = -uTime * (0.28 + 0.35 * uvw.y);
    float ca = cos(ang);
    float sa = sin(ang);
    vec2 rot = mat2(ca, -sa, sa, ca) * centered + 0.5;
    vec3 qiUvw = vec3(rot.x, fract(uvw.y - uTime * 0.06), rot.y);
    float radialFade = 1.0 - smoothstep(0.36, 0.5, length(centered));
    float yFade = smoothstep(0.0, 0.12, uvw.y) * smoothstep(1.0, 0.85, uvw.y);
    vec4 s = texture(uGasVolume, clamp(qiUvw, 0.005, 0.995));
    return vec4(s.r * radialFade * yFade, s.g, s.b, s.a);
  }
}

void main() {
  vec4 farH = uInvViewProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 farW = farH.xyz / max(1e-5, farH.w);
  vec3 rd = normalize(farW - uCameraPos);
  vec3 ro = uCameraPos;

  vec2 hit = intersectBox(ro, rd, uVolMin, uVolMax);
  if (hit.x >= hit.y) {
    discard;
  }

  float bgDepth = texture(uOpaqueDepth, vUv).r;
  float maxDist = hit.y;
  if (bgDepth < 0.9999) {
    vec3 bgW = worldFromDepth(vUv, bgDepth);
    maxDist = min(maxDist, length(bgW - ro));
  }
  if (hit.x >= maxDist) {
    discard;
  }

  vec3 invSize = 1.0 / max(vec3(1e-4), uVolMax - uVolMin);
  const int STEPS = 28;
  float span = maxDist - hit.x;
  float stepLen = span / float(STEPS);
  float jitter = ign(gl_FragCoord.xy);
  float t = hit.x + stepLen * jitter;

  vec3 L = normalize(uSunDir);
  float cosTheta = dot(rd, L);
  float g = 0.52;
  float hg = (1.0 - g * g) / (4.0 * 3.14159 * pow(1.0 + g * g - 2.0 * g * cosTheta, 1.5));
  float sStep = (uVolMax.y - uVolMin.y) * 0.15;

  vec3 accum = vec3(0.0);
  float transmittance = 1.0;

  for (int i = 0; i < STEPS; i++) {
    vec3 p = ro + rd * t;
    if (uSliceEnabled > 0.5 && dot(p, uSliceNormal) > uSliceDist) {
      t += stepLen;
      continue;
    }

    vec4 samp = sampleVolumeFast(p, invSize);
    float d = samp.r;
    if (d > 0.02) {
      // 2-tap directional sun transmittance inside the 3D volume (6x faster, crisp billow self-shadowing!)
      float s1 = sampleVolumeFast(p + L * sStep, invSize).r;
      float s2 = sampleVolumeFast(p + L * (sStep * 2.2), invSize).r;
      float sunOcc = s1 * 1.45 + s2 * 1.15;
      float sunTrans = exp(-sunOcc * (uVolumeKind == 0 ? 2.45 : 0.85));
      float heightRatio = clamp((p.y - uVolMin.y) * invSize.y, 0.0, 1.0);

      vec3 scatterColor;
      if (uVolumeKind == 0) {
        float litVal = clamp(sunTrans * 0.78 + heightRatio * 0.24 + hg * 0.20 * sunTrans - 0.08, 0.0, 1.0);
        float band = floor(litVal * 5.0) / 5.0;
        float smoothBand = mix(litVal, band + smoothstep(0.22, 0.78, fract(litVal * 5.0)) * 0.2, uRenderMode == 1 ? 0.0 : 0.70);

        vec3 shadowUnder = vec3(0.11, 0.18, 0.30);
        vec3 midCloud    = vec3(0.46, 0.58, 0.69);
        vec3 sunCrest    = vec3(1.00, 0.95, 0.84);
        vec3 apricotRim  = vec3(1.00, 0.86, 0.64);

        scatterColor = smoothBand < 0.5
          ? mix(shadowUnder, midCloud, smoothBand * 2.0)
          : mix(midCloud, sunCrest, (smoothBand - 0.5) * 2.0);
        scatterColor += apricotRim * hg * sunTrans * 0.48;

        if (uRenderMode == 2) {
          scatterColor = mix(vec3(0.22, 0.38, 0.68), vec3(0.85, 0.92, 0.98), heightRatio);
        } else if (uRenderMode == 3) {
          scatterColor = mix(vec3(0.18, 0.58, 0.72), vec3(0.96, 0.76, 0.36), samp.b);
        }
      } else {
        float qiPhase = samp.g;
        float strata = samp.b;
        vec3 deepJade  = vec3(0.06, 0.34, 0.44);
        vec3 brightQi  = vec3(0.32, 0.88, 0.90);
        vec3 goldCond  = vec3(0.98, 0.84, 0.44);
        vec3 baseQi = mix(deepJade, brightQi, clamp(qiPhase * 1.15, 0.0, 1.0));
        scatterColor = mix(baseQi, goldCond, smoothstep(0.55, 0.90, strata));
        float qStep = floor(d * 6.0) / 6.0;
        scatterColor *= mix(0.75, 1.38, qStep + sunTrans * 0.25);

        if (uRenderMode == 1) {
          scatterColor = mix(vec3(0.3, 0.36, 0.4), vec3(0.84, 0.86, 0.88), d);
        }
      }

      float sigma = d * (uVolumeKind == 0 ? 1.72 : 1.25);
      float alpha = 1.0 - exp(-sigma * stepLen);
      accum += transmittance * scatterColor * alpha;
      transmittance *= (1.0 - alpha);
      if (transmittance < 0.03) break;
    }
    t += stepLen;
  }

  float finalAlpha = 1.0 - transmittance;
  if (finalAlpha < 0.005) discard;
  outColor = vec4(accum, finalAlpha);
}
`,hn=`#version 300 es
precision highp float;

layout(location = 0) in vec2 aCorner; // [-1, 1] quad
uniform mat4 uViewProj;
uniform vec3 uPlaneOrigin;
uniform vec3 uPlaneU;
uniform vec3 uPlaneV;

out vec3 vWorldPos;

void main() {
  vWorldPos = uPlaneOrigin + uPlaneU * aCorner.x + uPlaneV * aCorner.y;
  gl_Position = uViewProj * vec4(vWorldPos, 1.0);
}
`,un=`#version 300 es
precision highp float;
precision highp sampler3D;

in vec3 vWorldPos;
out vec4 outColor;

uniform sampler3D uSliceVolume;
uniform sampler2D uMatLut;
uniform vec3 uVolMin;
uniform vec3 uVolMax;
uniform vec3 uSliceNormal;

vec4 fetchLutSlice(float matId, float row) {
  float u = (clamp(matId, 0.0, ${kt} - 1.0) + 0.5) / ${kt};
  float v = (row + 0.5) / 8.0;
  return texture(uMatLut, vec2(u, v));
}

void main() {
  vec3 uvw = (vWorldPos - uVolMin) / max(vec3(1e-4), uVolMax - uVolMin);
  if (any(lessThan(uvw, vec3(0.001))) || any(greaterThan(uvw, vec3(0.999)))) {
    discard;
  }
  vec4 vox = texture(uSliceVolume, uvw);
  float encodedSdf = vox.r; // > 0.5 means strictly INSIDE solid volumetric matter!
  if (encodedSdf < 0.502) {
    discard;
  }

  float depthInside = clamp((encodedSdf - 0.5) * 2.0, 0.0, 1.0);
  float matId = floor(vox.g * (${kt} - 1.0) + 0.5);
  float stratum = vox.b;
  float aux = vox.a;

  // Heartwood/Strata interior concentric iso-contours proving true volumetric depth
  float isoRing = smoothstep(0.42, 0.58, abs(fract(depthInside * 9.0) - 0.5) * 2.0);
  float strataBand = smoothstep(0.35, 0.65, fract(stratum * 12.0));

  vec3 coreCol = fetchLutSlice(matId, 1.0).rgb;
  vec3 midCol  = fetchLutSlice(matId, 3.0).rgb;
  vec3 rimCol  = fetchLutSlice(matId, 4.0).rgb;

  vec3 col = mix(midCol, coreCol, depthInside * 0.72);
  col *= mix(0.86, 1.08, isoRing * 0.65 + strataBand * 0.35);

  // Subtle internal glowing vein/moisture trace
  col = mix(col, rimCol, aux * 0.22);

  // Crisp luminous rim right on the volumetric surface boundary (depthInside ~ 0)
  float cutBorder = 1.0 - smoothstep(0.0, 0.055, depthInside);
  col = mix(col, vec3(0.98, 0.93, 0.76), cutBorder * 0.78);

  outColor = vec4(col, 1.0);
}
`,dn=`#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform mat4 uInvViewProj;
uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform int uIsolatedMode;
uniform int uRenderMode;

void main() {
  vec4 farH = uInvViewProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 rd = normalize(farH.xyz / max(1e-5, farH.w) - uCameraPos);

  if (uIsolatedMode == 1 || uRenderMode == 1) {
    // Clean neutral museum inspection backdrop for Isolated & Raw Form verification
    float grad = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 bot = vec3(0.10, 0.13, 0.17);
    vec3 top = vec3(0.20, 0.25, 0.31);
    outColor = vec4(mix(bot, top, smoothstep(0.15, 0.9, grad)), 1.0);
    return;
  }

  float h = clamp(rd.y, -0.4, 1.0);
  vec3 col;
  if (h >= 0.0) {
    float t = pow(clamp(h, 0.0, 1.0), 0.58);
    // Subtle Hoa Ha sơn thủy stepped atmospheric bands
    float stepped = mix(t, floor(t * 14.0) / 14.0, 0.24);
    col = mix(uSkyHorizon, uSkyTop, stepped);
  } else {
    col = mix(uSkyHorizon, uFogColor * 0.58, clamp(-h * 2.8, 0.0, 1.0));
  }

  // Distant painterly ink-mountain silhouette bands on horizon for Hoa Ha spatial depth
  float az = atan(rd.z, rd.x);
  float ridge1 = 0.038 + 0.032 * sin(az * 3.0 + 0.6) + 0.018 * sin(az * 7.0 - 1.1) + 0.008 * cos(az * 13.0);
  float ridge2 = 0.015 + 0.022 * sin(az * 4.0 + 2.4) + 0.011 * cos(az * 11.0 + 0.4);
  if (rd.y < ridge1 && rd.y > -0.18) {
    float fade = smoothstep(ridge1, ridge1 - 0.012, rd.y);
    col = mix(col, mix(uSkyHorizon, uFogColor * 0.72, 0.55), fade * 0.55);
  }
  if (rd.y < ridge2 && rd.y > -0.22) {
    float fade = smoothstep(ridge2, ridge2 - 0.01, rd.y);
    col = mix(col, uFogColor * 0.64, fade * 0.68);
  }

  // Soft solar disc + warm mist aureole
  float sunDot = max(0.0, dot(rd, normalize(uSunDir)));
  float halo = pow(sunDot, 12.0) * 0.28 + pow(sunDot, 120.0) * 0.55;
  float disc = smoothstep(0.9982, 0.9994, sunDot) * 0.75;
  col += uSunColor * (halo + disc);

  outColor = vec4(col, 1.0);
}
`,mn=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec4 aColor;
uniform mat4 uViewProj;
out vec4 vColor;
void main() {
  vColor = aColor;
  gl_Position = uViewProj * vec4(aPosition, 1.0);
}
`,fn=`#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vColor;
}
`,pn=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uMainColor;
uniform vec2 uTexSize;
uniform int uPixelMode; // 0=Native crisp, 1=Fine Organic Pixel, 2=Classic 3D Pixel
uniform int uRawMode;

void main() {
  vec2 uv = vUv;
  if (uPixelMode > 0 && uRawMode == 0) {
    // Crisp nearest-center texel sampling on intentional reduced internal target
    uv = (floor(vUv * uTexSize) + 0.5) / uTexSize;
  }
  vec3 col = texture(uMainColor, uv).rgb;

  if (uRawMode == 0) {
    // Restrained ACES-inspired filmic curve preserving saturated Hoa Ha jade, ochre, and ink depths
    col = (col * (2.35 * col + 0.04)) / (col * (2.25 * col + 0.52) + 0.12);
    // Gentle vignette focusing attention on the sculpted form without crushing corners
    vec2 q = vUv - 0.5;
    float vig = 1.0 - dot(q, q) * 0.24;
    col *= vig;
  }

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;class gn{gl;caps;canvas;progSolid;progInstanced;progFluid;progShadowSolid;progShadowInst;progSky;progVolumeRay;progSliceCap;progLine;progBlit;matLutTex;shadowTarget;opaqueTarget=null;mainTarget=null;emptyVao;sliceQuadVao;sliceQuadVbo;prototypes=new Map;scene=null;gpuMeshes=[];gpuClusters=[];gpuLines=[];gpuSliceVol=null;gpuGasVol=null;dynamicFluidMesh=null;dynamicDropletLayer=null;dynamicFluidLines=null;lastUploadMs=0;constructor(n){this.canvas=n;const{gl:o,caps:t}=nn(n);this.gl=o,this.caps=t,this.progSolid=Mt(o,se,ae,"solid"),this.progInstanced=Mt(o,an,ae,"instanced"),this.progFluid=Mt(o,se,cn,"fluid"),this.progShadowSolid=Mt(o,sn,re,"shadowSolid"),this.progShadowInst=Mt(o,rn,re,"shadowInst"),this.progSky=Mt(o,$t,dn,"sky"),this.progVolumeRay=Mt(o,$t,ln,"volumeRay"),this.progSliceCap=Mt(o,hn,un,"sliceCap"),this.progLine=Mt(o,mn,fn,"line"),this.progBlit=Mt(o,$t,pn,"blit"),this.matLutTex=this.createMaterialLutTexture(),this.shadowTarget=on(o,1024),this.emptyVao=o.createVertexArray(),this.sliceQuadVao=o.createVertexArray(),this.sliceQuadVbo=o.createBuffer(),o.bindVertexArray(this.sliceQuadVao),o.bindBuffer(o.ARRAY_BUFFER,this.sliceQuadVbo),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0),o.bindVertexArray(null),this.initPrototypes()}createMaterialLutTexture(){const n=this.gl,o=ze(),t=n.createTexture();return n.bindTexture(n.TEXTURE_2D,t),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,o.width,o.height,0,n.RGBA,n.UNSIGNED_BYTE,o.data),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),t}initPrototypes(){const n=this.gl,o=["rock_chip","moss_tuft","pine_frond_cluster","crystal_needle","lotus_spore_bud","foam_droplet","qi_shard"];for(const t of o){const i=Ne(t),a=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,a),n.bufferData(n.ARRAY_BUFFER,i.vertices,n.STATIC_DRAW);const s=n.createBuffer();n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,s),n.bufferData(n.ELEMENT_ARRAY_BUFFER,i.indices,n.STATIC_DRAW),this.prototypes.set(t,{vbo:a,ibo:s,indexCount:i.indices.length})}}uploadSpecimen(n){const o=performance.now();this.clearSpecimenGpu(),this.scene=n;for(const t of n.meshes)t.indices.length>0&&this.gpuMeshes.push(this.createGpuSolidMesh(t));for(const t of n.clusters)t.count>0&&this.gpuClusters.push(this.createGpuClusterLayer(t));for(const t of n.researchLines)t.vertexCount>0&&this.gpuLines.push(this.createGpuLineLayer(t));n.sliceVolume&&(this.gpuSliceVol=this.createGpuVolume3D(n.sliceVolume)),n.gasVolume&&(this.gpuGasVol=this.createGpuVolume3D(n.gasVolume)),n.fluidRuntime&&this.syncDynamicFluid(),this.lastUploadMs=performance.now()-o}syncDynamicFluid(){if(!this.scene?.fluidRuntime)return;const n=this.gl,o=this.scene.fluidRuntime,t=o.getDynamicMesh();this.dynamicFluidMesh?(n.bindBuffer(n.ARRAY_BUFFER,this.dynamicFluidMesh.vbo),n.bufferData(n.ARRAY_BUFFER,t.vertices,n.DYNAMIC_DRAW),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,this.dynamicFluidMesh.ibo),n.bufferData(n.ELEMENT_ARRAY_BUFFER,t.indices,n.DYNAMIC_DRAW),this.dynamicFluidMesh.indexCount=t.indices.length):t.indices.length>0&&(this.dynamicFluidMesh=this.createGpuSolidMesh(t,!0));const i=o.getDynamicDroplets();this.dynamicDropletLayer?(n.bindBuffer(n.ARRAY_BUFFER,this.dynamicDropletLayer.instVbo),n.bufferData(n.ARRAY_BUFFER,i.instances,n.DYNAMIC_DRAW),this.dynamicDropletLayer.count=i.count):i.count>0&&(this.dynamicDropletLayer=this.createGpuClusterLayer(i,!0));const a=o.getVelocityLines();this.dynamicFluidLines?(n.bindBuffer(n.ARRAY_BUFFER,this.dynamicFluidLines.vbo),n.bufferData(n.ARRAY_BUFFER,a.vertices,n.DYNAMIC_DRAW),this.dynamicFluidLines.vertexCount=a.vertexCount):a.vertexCount>0&&(this.dynamicFluidLines=this.createGpuLineLayer(a,!0))}createGpuSolidMesh(n,o=!1){const t=this.gl,i=t.createVertexArray(),a=t.createBuffer(),s=t.createBuffer();t.bindVertexArray(i),t.bindBuffer(t.ARRAY_BUFFER,a),t.bufferData(t.ARRAY_BUFFER,n.vertices,o?t.DYNAMIC_DRAW:t.STATIC_DRAW),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,s),t.bufferData(t.ELEMENT_ARRAY_BUFFER,n.indices,o?t.DYNAMIC_DRAW:t.STATIC_DRAW);const c=Qt*4;return t.enableVertexAttribArray(0),t.vertexAttribPointer(0,3,t.FLOAT,!1,c,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,3,t.FLOAT,!1,c,12),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,4,t.FLOAT,!1,c,24),t.enableVertexAttribArray(3),t.vertexAttribPointer(3,3,t.FLOAT,!1,c,40),t.enableVertexAttribArray(4),t.vertexAttribPointer(4,1,t.FLOAT,!1,c,52),t.bindVertexArray(null),{name:n.name,layer:n.layer,vao:i,vbo:a,ibo:s,indexCount:n.indices.length,doubleSided:!!n.doubleSided,translucent:!!n.translucent}}createGpuClusterLayer(n,o=!1){const t=this.gl,i=this.prototypes.get(n.shape),a=t.createVertexArray(),s=t.createBuffer();t.bindVertexArray(a),t.bindBuffer(t.ARRAY_BUFFER,i.vbo),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,i.ibo),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,3,t.FLOAT,!1,32,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,3,t.FLOAT,!1,32,12),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,2,t.FLOAT,!1,32,24),t.bindBuffer(t.ARRAY_BUFFER,s),t.bufferData(t.ARRAY_BUFFER,n.instances,o?t.DYNAMIC_DRAW:t.STATIC_DRAW);const c=he*4;return t.enableVertexAttribArray(3),t.vertexAttribPointer(3,4,t.FLOAT,!1,c,0),t.vertexAttribDivisor(3,1),t.enableVertexAttribArray(4),t.vertexAttribPointer(4,4,t.FLOAT,!1,c,16),t.vertexAttribDivisor(4,1),t.enableVertexAttribArray(5),t.vertexAttribPointer(5,4,t.FLOAT,!1,c,32),t.vertexAttribDivisor(5,1),t.bindVertexArray(null),{name:n.name,layer:n.layer,shape:n.shape,vao:a,instVbo:s,count:n.count,indexCount:i.indexCount,swayAmplitude:n.swayAmplitude,swaySpeed:n.swaySpeed,orbitSpeed:n.orbitSpeed??0}}createGpuLineLayer(n,o=!1){const t=this.gl,i=t.createVertexArray(),a=t.createBuffer();return t.bindVertexArray(i),t.bindBuffer(t.ARRAY_BUFFER,a),t.bufferData(t.ARRAY_BUFFER,n.vertices,o?t.DYNAMIC_DRAW:t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,3,t.FLOAT,!1,28,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.FLOAT,!1,28,12),t.bindVertexArray(null),{vao:i,vbo:a,vertexCount:n.vertexCount}}createGpuVolume3D(n){const o=this.gl,t=o.createTexture();return o.bindTexture(o.TEXTURE_3D,t),o.pixelStorei(o.UNPACK_ALIGNMENT,1),o.texImage3D(o.TEXTURE_3D,0,o.RGBA8,n.width,n.height,n.depth,0,o.RGBA,o.UNSIGNED_BYTE,n.data),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_WRAP_R,o.CLAMP_TO_EDGE),{tex:t,boundsMin:n.boundsMin,boundsMax:n.boundsMax,kind:n.kind}}clearSpecimenGpu(){const n=this.gl;for(const o of this.gpuMeshes)n.deleteVertexArray(o.vao),n.deleteBuffer(o.vbo),n.deleteBuffer(o.ibo);this.gpuMeshes=[];for(const o of this.gpuClusters)n.deleteVertexArray(o.vao),n.deleteBuffer(o.instVbo);this.gpuClusters=[];for(const o of this.gpuLines)n.deleteVertexArray(o.vao),n.deleteBuffer(o.vbo);this.gpuLines=[],this.gpuSliceVol&&(n.deleteTexture(this.gpuSliceVol.tex),this.gpuSliceVol=null),this.gpuGasVol&&(n.deleteTexture(this.gpuGasVol.tex),this.gpuGasVol=null),this.dynamicFluidMesh&&(n.deleteVertexArray(this.dynamicFluidMesh.vao),n.deleteBuffer(this.dynamicFluidMesh.vbo),n.deleteBuffer(this.dynamicFluidMesh.ibo),this.dynamicFluidMesh=null),this.dynamicDropletLayer&&(n.deleteVertexArray(this.dynamicDropletLayer.vao),n.deleteBuffer(this.dynamicDropletLayer.instVbo),this.dynamicDropletLayer=null),this.dynamicFluidLines&&(n.deleteVertexArray(this.dynamicFluidLines.vao),n.deleteBuffer(this.dynamicFluidLines.vbo),this.dynamicFluidLines=null)}ensureTargets(n,o){const t=Math.min(window.devicePixelRatio||1,2),i=this.canvas.getBoundingClientRect(),a=Math.max(320,Math.round(i.width||window.innerWidth)),s=Math.max(240,Math.round(i.height||window.innerHeight)),c=Math.round(a*t),l=Math.round(s*t);(this.canvas.width!==c||this.canvas.height!==l)&&(this.canvas.width=c,this.canvas.height=l);let m=1;o||(n==="fine_1_5"?m=1/1.55:n==="classic_2"&&(m=1/2.25));const d=Math.max(200,Math.round(c*m)),w=Math.max(150,Math.round(l*m));return(!this.opaqueTarget||this.opaqueTarget.width!==d||this.opaqueTarget.height!==w)&&(ie(this.gl,this.opaqueTarget),ie(this.gl,this.mainTarget),this.opaqueTarget=oe(this.gl,d,w),this.mainTarget=oe(this.gl,d,w)),{canvasW:c,canvasH:l,internalW:d,internalH:w,scale:m}}layerVisible(n,o){return o==="isolated"?n==="primary":!0}computeLightMatrix(n){const o=et(n),t=dt(o,18),a=le(t,[0,1.4,0],[0,1,0]),s=Fe(-9.5,9.5,-9.5,9.5,2,40);return ce(s,a)}render(n,o){const t=this.gl,i=o.viewMode==="research",a=i&&o.researchOverlay==="raw_form",s=this.ensureTargets(o.pixelPreset,a);let c=0,l=0,m=0;if(!this.scene||!this.opaqueTarget||!this.mainTarget)return{drawCalls:c,triangles:l,instances:m,internalWidth:s.internalW,internalHeight:s.internalH,canvasWidth:s.canvasW,canvasHeight:s.canvasH,renderScale:s.scale,uploadMs:this.lastUploadMs};const d=this.scene.meta.lighting,w=this.computeLightMatrix(d.sunDir),C=i?o.researchOverlay==="raw_form"?1:o.researchOverlay==="scale_zones"?2:o.researchOverlay==="material_map"?3:0:0,P=i&&o.researchOverlay==="cross_section"&&this.gpuSliceVol!==null,E=o.sliceAxis==="x"?[1,0,0]:[0,1,0];let A=999;if(P&&this.gpuSliceVol){const u=o.sliceAxis==="x"?0:1,g=this.gpuSliceVol.boundsMin[u],v=this.gpuSliceVol.boundsMax[u];A=g+(v-g)*o.sliceNormalized}const F=o.showMicroClusters&&!(i&&o.researchOverlay==="raw_form");t.bindFramebuffer(t.FRAMEBUFFER,this.shadowTarget.fbo),t.viewport(0,0,this.shadowTarget.size,this.shadowTarget.size),t.enable(t.DEPTH_TEST),t.depthMask(!0),t.disable(t.BLEND),t.clear(t.DEPTH_BUFFER_BIT),t.enable(t.CULL_FACE),t.cullFace(t.BACK),t.useProgram(this.progShadowSolid),t.uniformMatrix4fv(t.getUniformLocation(this.progShadowSolid,"uLightViewProj"),!1,w);for(const u of this.gpuMeshes)u.translucent||!this.layerVisible(u.layer,o.viewMode)||(u.doubleSided?t.disable(t.CULL_FACE):t.enable(t.CULL_FACE),t.bindVertexArray(u.vao),t.drawElements(t.TRIANGLES,u.indexCount,t.UNSIGNED_INT,0),c++);if(F){t.useProgram(this.progShadowInst),t.uniformMatrix4fv(t.getUniformLocation(this.progShadowInst,"uLightViewProj"),!1,w),t.uniform1f(t.getUniformLocation(this.progShadowInst,"uTime"),o.elapsed),t.enable(t.CULL_FACE);for(const u of this.gpuClusters)this.layerVisible(u.layer,o.viewMode)&&(t.uniform1f(t.getUniformLocation(this.progShadowInst,"uSwayAmp"),u.swayAmplitude),t.uniform1f(t.getUniformLocation(this.progShadowInst,"uSwaySpeed"),u.swaySpeed),t.uniform1f(t.getUniformLocation(this.progShadowInst,"uOrbitSpeed"),u.orbitSpeed),t.bindVertexArray(u.vao),t.drawElementsInstanced(t.TRIANGLES,u.indexCount,t.UNSIGNED_SHORT,0,u.count),c++)}t.bindFramebuffer(t.FRAMEBUFFER,this.opaqueTarget.fbo),t.viewport(0,0,s.internalW,s.internalH),t.clearColor(.08,.11,.16,1),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.disable(t.DEPTH_TEST),t.depthMask(!1),t.disable(t.CULL_FACE),t.useProgram(this.progSky),t.uniformMatrix4fv(t.getUniformLocation(this.progSky,"uInvViewProj"),!1,n.invViewProjMatrix),t.uniform3fv(t.getUniformLocation(this.progSky,"uCameraPos"),n.eye),t.uniform3fv(t.getUniformLocation(this.progSky,"uSunDir"),d.sunDir),t.uniform3fv(t.getUniformLocation(this.progSky,"uSunColor"),d.sunColor),t.uniform3fv(t.getUniformLocation(this.progSky,"uSkyTop"),d.skyTop),t.uniform3fv(t.getUniformLocation(this.progSky,"uSkyHorizon"),d.skyHorizon),t.uniform3fv(t.getUniformLocation(this.progSky,"uFogColor"),d.fogColor),t.uniform1i(t.getUniformLocation(this.progSky,"uIsolatedMode"),o.viewMode==="isolated"?1:0),t.uniform1i(t.getUniformLocation(this.progSky,"uRenderMode"),C),t.bindVertexArray(this.emptyVao),t.drawArrays(t.TRIANGLES,0,3),c++,t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.matLutTex),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.shadowTarget.depthTex);const M=u=>{t.uniform1i(t.getUniformLocation(u,"uMatLut"),0),t.uniform1i(t.getUniformLocation(u,"uShadowMap"),1),t.uniformMatrix4fv(t.getUniformLocation(u,"uViewProj"),!1,n.viewProjMatrix),t.uniformMatrix4fv(t.getUniformLocation(u,"uLightViewProj"),!1,w),t.uniform3fv(t.getUniformLocation(u,"uCameraPos"),n.eye),t.uniform3fv(t.getUniformLocation(u,"uSunDir"),d.sunDir),t.uniform3fv(t.getUniformLocation(u,"uSunColor"),d.sunColor),t.uniform3fv(t.getUniformLocation(u,"uSkyTop"),d.skyTop),t.uniform3fv(t.getUniformLocation(u,"uSkyHorizon"),d.skyHorizon),t.uniform3fv(t.getUniformLocation(u,"uFogColor"),d.fogColor),t.uniform1f(t.getUniformLocation(u,"uFogDensity"),o.viewMode==="isolated"?0:d.fogDensity),t.uniform1f(t.getUniformLocation(u,"uAmbientStrength"),d.ambientStrength),t.uniform1f(t.getUniformLocation(u,"uTime"),o.elapsed),t.uniform1i(t.getUniformLocation(u,"uRenderMode"),C),t.uniform1f(t.getUniformLocation(u,"uSliceEnabled"),P?1:0),t.uniform3fv(t.getUniformLocation(u,"uSliceNormal"),E),t.uniform1f(t.getUniformLocation(u,"uSliceDist"),A)};t.enable(t.DEPTH_TEST),t.depthMask(!0),t.useProgram(this.progSolid),M(this.progSolid);for(const u of this.gpuMeshes)u.translucent||!this.layerVisible(u.layer,o.viewMode)||(u.doubleSided||P?t.disable(t.CULL_FACE):(t.enable(t.CULL_FACE),t.cullFace(t.BACK)),t.bindVertexArray(u.vao),t.drawElements(t.TRIANGLES,u.indexCount,t.UNSIGNED_INT,0),c++,l+=u.indexCount/3);if(F){t.useProgram(this.progInstanced),M(this.progInstanced),t.enable(t.CULL_FACE),t.cullFace(t.BACK);const u=g=>{!this.layerVisible(g.layer,o.viewMode)||g.count===0||(t.uniform1f(t.getUniformLocation(this.progInstanced,"uSwayAmp"),g.swayAmplitude),t.uniform1f(t.getUniformLocation(this.progInstanced,"uSwaySpeed"),g.swaySpeed),t.uniform1f(t.getUniformLocation(this.progInstanced,"uOrbitSpeed"),g.orbitSpeed),t.bindVertexArray(g.vao),t.drawElementsInstanced(t.TRIANGLES,g.indexCount,t.UNSIGNED_SHORT,0,g.count),c++,m+=g.count,l+=g.indexCount/3*g.count)};for(const g of this.gpuClusters)u(g);this.dynamicDropletLayer&&u(this.dynamicDropletLayer)}if(t.bindFramebuffer(t.READ_FRAMEBUFFER,this.opaqueTarget.fbo),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,this.mainTarget.fbo),t.blitFramebuffer(0,0,s.internalW,s.internalH,0,0,s.internalW,s.internalH,t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.FRAMEBUFFER,this.mainTarget.fbo),t.viewport(0,0,s.internalW,s.internalH),P&&this.gpuSliceVol){const u=this.gpuSliceVol,g=(u.boundsMin[0]+u.boundsMax[0])*.5,v=(u.boundsMin[1]+u.boundsMax[1])*.5,I=(u.boundsMin[2]+u.boundsMax[2])*.5,S=(u.boundsMax[0]-u.boundsMin[0])*.55,p=(u.boundsMax[1]-u.boundsMin[1])*.55,r=(u.boundsMax[2]-u.boundsMin[2])*.55,h=o.sliceAxis==="x"?[A,v,I]:[g,A,I],f=o.sliceAxis==="x"?[0,p,0]:[S,0,0],_=o.sliceAxis==="x"?[0,0,r]:[0,0,r];t.enable(t.DEPTH_TEST),t.depthMask(!0),t.disable(t.CULL_FACE),t.disable(t.BLEND),t.useProgram(this.progSliceCap),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.matLutTex),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_3D,u.tex),t.uniform1i(t.getUniformLocation(this.progSliceCap,"uMatLut"),0),t.uniform1i(t.getUniformLocation(this.progSliceCap,"uSliceVolume"),2),t.uniformMatrix4fv(t.getUniformLocation(this.progSliceCap,"uViewProj"),!1,n.viewProjMatrix),t.uniform3fv(t.getUniformLocation(this.progSliceCap,"uPlaneOrigin"),h),t.uniform3fv(t.getUniformLocation(this.progSliceCap,"uPlaneU"),f),t.uniform3fv(t.getUniformLocation(this.progSliceCap,"uPlaneV"),_),t.uniform3fv(t.getUniformLocation(this.progSliceCap,"uVolMin"),u.boundsMin),t.uniform3fv(t.getUniformLocation(this.progSliceCap,"uVolMax"),u.boundsMax),t.uniform3fv(t.getUniformLocation(this.progSliceCap,"uSliceNormal"),E),t.bindVertexArray(this.sliceQuadVao),t.drawArrays(t.TRIANGLES,0,6),c++,l+=2}const L=[];for(const u of this.gpuMeshes)u.translucent&&this.layerVisible(u.layer,o.viewMode)&&L.push(u);if(this.dynamicFluidMesh&&this.layerVisible(this.dynamicFluidMesh.layer,o.viewMode)&&L.push(this.dynamicFluidMesh),L.length>0){t.enable(t.DEPTH_TEST),t.depthMask(!1),t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.disable(t.CULL_FACE),t.useProgram(this.progFluid),M(this.progFluid),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,this.opaqueTarget.colorTex),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,this.opaqueTarget.depthTex),t.uniform1i(t.getUniformLocation(this.progFluid,"uOpaqueColor"),2),t.uniform1i(t.getUniformLocation(this.progFluid,"uOpaqueDepth"),3),t.uniform2f(t.getUniformLocation(this.progFluid,"uViewportSize"),s.internalW,s.internalH),t.uniformMatrix4fv(t.getUniformLocation(this.progFluid,"uInvViewProj"),!1,n.invViewProjMatrix);for(const u of L)t.bindVertexArray(u.vao),t.drawElements(t.TRIANGLES,u.indexCount,t.UNSIGNED_INT,0),c++,l+=u.indexCount/3;t.depthMask(!0)}if(this.gpuGasVol&&(t.disable(t.DEPTH_TEST),t.depthMask(!1),t.disable(t.CULL_FACE),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(this.progVolumeRay),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_3D,this.gpuGasVol.tex),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,this.opaqueTarget.depthTex),t.uniform1i(t.getUniformLocation(this.progVolumeRay,"uGasVolume"),2),t.uniform1i(t.getUniformLocation(this.progVolumeRay,"uOpaqueDepth"),3),t.uniformMatrix4fv(t.getUniformLocation(this.progVolumeRay,"uInvViewProj"),!1,n.invViewProjMatrix),t.uniform3fv(t.getUniformLocation(this.progVolumeRay,"uCameraPos"),n.eye),t.uniform3fv(t.getUniformLocation(this.progVolumeRay,"uSunDir"),d.sunDir),t.uniform3fv(t.getUniformLocation(this.progVolumeRay,"uSunColor"),d.sunColor),t.uniform3fv(t.getUniformLocation(this.progVolumeRay,"uSkyTop"),d.skyTop),t.uniform3fv(t.getUniformLocation(this.progVolumeRay,"uSkyHorizon"),d.skyHorizon),t.uniform3fv(t.getUniformLocation(this.progVolumeRay,"uVolMin"),this.gpuGasVol.boundsMin),t.uniform3fv(t.getUniformLocation(this.progVolumeRay,"uVolMax"),this.gpuGasVol.boundsMax),t.uniform1f(t.getUniformLocation(this.progVolumeRay,"uTime"),o.elapsed),t.uniform1i(t.getUniformLocation(this.progVolumeRay,"uVolumeKind"),this.gpuGasVol.kind==="cloud_volume"?0:1),t.uniform1i(t.getUniformLocation(this.progVolumeRay,"uRenderMode"),C),t.uniform1f(t.getUniformLocation(this.progVolumeRay,"uSliceEnabled"),P?1:0),t.uniform3fv(t.getUniformLocation(this.progVolumeRay,"uSliceNormal"),E),t.uniform1f(t.getUniformLocation(this.progVolumeRay,"uSliceDist"),A),t.bindVertexArray(this.emptyVao),t.drawArrays(t.TRIANGLES,0,3),c++),i&&o.researchOverlay==="skeleton_field"){t.disable(t.DEPTH_TEST),t.depthMask(!1),t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.useProgram(this.progLine),t.uniformMatrix4fv(t.getUniformLocation(this.progLine,"uViewProj"),!1,n.viewProjMatrix);for(const u of this.gpuLines)t.bindVertexArray(u.vao),t.drawArrays(t.LINES,0,u.vertexCount),c++;this.dynamicFluidLines&&(t.bindVertexArray(this.dynamicFluidLines.vao),t.drawArrays(t.LINES,0,this.dynamicFluidLines.vertexCount),c++),t.enable(t.DEPTH_TEST),t.depthMask(!0)}t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,s.canvasW,s.canvasH),t.disable(t.DEPTH_TEST),t.disable(t.BLEND),t.disable(t.CULL_FACE),t.useProgram(this.progBlit),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.mainTarget.colorTex),t.uniform1i(t.getUniformLocation(this.progBlit,"uMainColor"),0),t.uniform2f(t.getUniformLocation(this.progBlit,"uTexSize"),s.internalW,s.internalH);const U=o.pixelPreset==="native"?0:o.pixelPreset==="fine_1_5"?1:2;return t.uniform1i(t.getUniformLocation(this.progBlit,"uPixelMode"),U),t.uniform1i(t.getUniformLocation(this.progBlit,"uRawMode"),a?1:0),t.bindVertexArray(this.emptyVao),t.drawArrays(t.TRIANGLES,0,3),c++,{drawCalls:c,triangles:Math.round(l),instances:m,internalWidth:s.internalW,internalHeight:s.internalH,canvasWidth:s.canvasW,canvasHeight:s.canvasH,renderScale:s.scale,uploadMs:this.lastUploadMs}}}class xn{capacity=240;samples=new Float32Array(240);writeIdx=0;count=0;startedAt=performance.now();lastStats={drawCalls:0,triangles:0,instances:0,internalWidth:0,internalHeight:0,canvasWidth:0,canvasHeight:0,renderScale:1,uploadMs:0};record(n,o){const t=Math.max(.1,Math.min(250,n));this.samples[this.writeIdx]=t,this.writeIdx=(this.writeIdx+1)%this.capacity,this.count<this.capacity&&this.count++,this.lastStats=o}resetWindow(){this.writeIdx=0,this.count=0}getSnapshot(){if(this.count===0)return{fps:0,medianMs:0,p95Ms:0,p99Ms:0,sampleCount:0,sessionSeconds:(performance.now()-this.startedAt)/1e3,renderStats:this.lastStats};const n=Array.from(this.samples.subarray(0,this.count)).sort((c,l)=>c-l),o=c=>n[Math.min(n.length-1,Math.floor(c*(n.length-1)))],t=o(.5),i=o(.95),a=o(.99),s=n.reduce((c,l)=>c+l,0)/n.length;return{fps:s>0?1e3/s:0,medianMs:t,p95Ms:i,p99Ms:a,sampleCount:this.count,sessionSeconds:(performance.now()-this.startedAt)/1e3,renderStats:this.lastStats}}buildExportPayload(n,o,t,i,a){const s=this.getSnapshot(),c=performance.memory;return{project:"volumetric-micro-matter",stage:"Stage A — Volumetric Form Lab",commit:"880d581ac5fd5b9c0505586fdd613d2664a5702d",shortCommit:"880d581a",dirtyBuild:!1,buildTime:"2026-12-16T07:46:39.031Z",capturedAt:new Date().toISOString(),environment:{userAgent:navigator.userAgent,devicePixelRatio:window.devicePixelRatio,screenCss:{width:window.innerWidth,height:window.innerHeight},gpuRenderer:o.renderer,gpuVendor:o.vendor,iphoneAcceptanceNote:"Số liệu được đo từ thiết bị hiện tại; nghiệm thu chính thức iPhone 15 Pro Max Safari yêu cầu log đo trực tiếp trên máy thật."},specimen:{id:n.meta.id,code:n.meta.code,title:n.meta.titleVi,methodSignature:n.matterMetrics.methodSignature,seeds:n.seeds,viewMode:t,researchOverlay:i,pixelPreset:a},generationTimingsMs:n.timings,matterMetrics:n.matterMetrics,fluidStats:n.fluidRuntime?n.fluidRuntime.getStats():null,runtimePerformance:{fps:Number(s.fps.toFixed(1)),frameTimeMedianMs:Number(s.medianMs.toFixed(2)),frameTimeP95Ms:Number(s.p95Ms.toFixed(2)),frameTimeP99Ms:Number(s.p99Ms.toFixed(2)),sampleFrames:s.sampleCount,sessionSeconds:Number(s.sessionSeconds.toFixed(1)),renderStats:s.renderStats,jsHeapMB:c?Number((c.usedJSHeapSize/(1024*1024)).toFixed(1)):null}}}}class vn{root;cb;drawerOpen=!1;currentSpecimenId="geology";viewMode="habitat";researchOverlay="raw_form";pixelPreset="native";showMicroClusters=!0;autoRotate=!1;sliceAxis="x";sliceNorm=.52;seeds={sceneSeed:1,formSeed:1,substrateSeed:1,detailSeed:1};titleEl;subEl;fpsEl;drawerEl;drawerBtnEl;researchBarEl;sliceBoxEl;sliceValEl;camGridEl;methodTitleEl;methodSumEl;truthListEl;metricsGridEl;seedInputs;specTabMap=new Map;modeBtnMap=new Map;overlayBtnMap=new Map;pixelBtnMap=new Map;microBtnEl;autoRotBtnEl;sliceAxisXBtn;sliceAxisYBtn;constructor(n,o){this.root=n,this.cb=o,this.drawerOpen=window.innerWidth>=1040,this.mount()}mount(){const n="880d581a";this.root.innerHTML=`
      <div class="top-bar">
        <div class="brand-card hud-interactive">
          <div class="brand-eyebrow">
            <span>Giai đoạn A · Volumetric Form Lab</span>
            <span class="commit-pill" title="Git commit đang chạy">${n}</span>
          </div>
          <h1 class="specimen-title" id="ui-spec-title"></h1>
          <p class="specimen-sub" id="ui-spec-sub"></p>
        </div>

        <div class="center-controls hud-interactive">
          <div class="mode-pills" role="tablist" aria-label="Chế độ quan sát">
            <button class="mode-btn" data-mode="habitat">Sinh cảnh</button>
            <button class="mode-btn" data-mode="isolated">Độc lập</button>
            <button class="mode-btn" data-mode="research">Nghiên cứu</button>
          </div>
          <div class="research-subbar hidden" id="ui-research-bar">
            <button class="sub-pill" data-overlay="raw_form">Hình thái gốc (Raw)</button>
            <button class="sub-pill" data-overlay="scale_zones">Đại / Trung / Vi</button>
            <button class="sub-pill" data-overlay="cross_section">Mặt cắt thể tích</button>
            <button class="sub-pill" data-overlay="material_map">Vật chất & Cụm</button>
            <button class="sub-pill" data-overlay="skeleton_field">Mạng & Trường</button>
          </div>
        </div>

        <div class="top-right hud-interactive">
          <div class="fps-badge" id="ui-fps">-- FPS</div>
          <button class="icon-toggle" id="ui-drawer-toggle">Bảng nghiên cứu</button>
        </div>
      </div>

      <aside class="studio-drawer hud-interactive" id="ui-drawer">
        <div class="drawer-section">
          <h2 class="section-label">Góc Quan Sát & Camera 360°</h2>
          <div class="btn-grid" id="ui-cam-grid"></div>
          <div class="btn-row" style="margin-top:6px;">
            <button class="ctrl-btn" id="ui-autorot" style="flex:1;">Xoay chậm tự động: Tắt</button>
          </div>
          <div class="slice-box hidden" id="ui-slice-box">
            <div class="slice-row">
              <span>Mặt cắt thể tích thực (3D Field)</span>
              <span id="ui-slice-val">52%</span>
            </div>
            <div class="btn-row" style="margin-bottom:6px;">
              <button class="ctrl-btn active" id="ui-slice-x" style="flex:1;">Cắt dọc (Trục X)</button>
              <button class="ctrl-btn" id="ui-slice-y" style="flex:1;">Cắt ngang (Trục Y)</button>
            </div>
            <input type="range" id="ui-slice-range" min="0.08" max="0.92" step="0.01" value="0.52" />
          </div>
        </div>

        <div class="drawer-section">
          <h2 class="section-label">Ngôn Ngữ Organic 3D Pixel</h2>
          <div class="btn-row" style="margin-bottom:6px;">
            <button class="ctrl-btn" data-pixel="native" style="flex:1;">Sắc nét 1×</button>
            <button class="ctrl-btn" data-pixel="fine_1_5" style="flex:1;">Vi Pixel 1.5×</button>
            <button class="ctrl-btn" data-pixel="classic_2" style="flex:1;">Pixel 2×</button>
          </div>
          <button class="ctrl-btn active" id="ui-micro-toggle" style="width:100%;">
            Cụm vi vật chất 3D (Micro-Clusters): Bật
          </button>
        </div>

        <div class="drawer-section">
          <h2 class="section-label">Nguồn Ngẫu Nhiên Độc Lập (Seed)</h2>
          <div class="seed-grid">
            <div class="seed-field">
              <label for="seed-form">Seed hình thái</label>
              <input id="seed-form" type="text" inputmode="numeric" />
            </div>
            <div class="seed-field">
              <label for="seed-sub">Seed địa thế</label>
              <input id="seed-sub" type="text" inputmode="numeric" />
            </div>
            <div class="seed-field">
              <label for="seed-det">Seed chi tiết</label>
              <input id="seed-det" type="text" inputmode="numeric" />
            </div>
            <div class="seed-field">
              <label for="seed-scene">Seed toàn cảnh</label>
              <input id="seed-scene" type="text" inputmode="numeric" />
            </div>
          </div>
          <div class="btn-row">
            <button class="ctrl-btn accent" id="ui-seed-apply" style="flex:1;">Áp dụng Seed</button>
            <button class="ctrl-btn" id="ui-seed-rand" style="flex:1;">Ngẫu nhiên</button>
            <button class="ctrl-btn" id="ui-seed-reset">Chuẩn</button>
          </div>
        </div>

        <div class="drawer-section">
          <h2 class="section-label" id="ui-method-title">Phương pháp tạo hình</h2>
          <p class="method-note" id="ui-method-sum"></p>
          <div class="truth-list" id="ui-truth-list"></div>
        </div>

        <div class="drawer-section">
          <h2 class="section-label">Đo Đạc & Telemetry Thực Tế</h2>
          <div class="metrics-grid" id="ui-metrics-grid"></div>
          <button class="ctrl-btn accent" id="ui-export-log" style="width:100%; margin-top:7px;">
            Xuất Log Telemetry (.json) cho iPhone / Desktop
          </button>
        </div>
      </aside>

      <nav class="bottom-dock">
        <div class="specimen-strip hud-interactive" id="ui-spec-strip" role="tablist" aria-label="7 Họ Vật Chất Form Lab"></div>
      </nav>
    `,this.titleEl=this.root.querySelector("#ui-spec-title"),this.subEl=this.root.querySelector("#ui-spec-sub"),this.fpsEl=this.root.querySelector("#ui-fps"),this.drawerEl=this.root.querySelector("#ui-drawer"),this.drawerBtnEl=this.root.querySelector("#ui-drawer-toggle"),this.researchBarEl=this.root.querySelector("#ui-research-bar"),this.sliceBoxEl=this.root.querySelector("#ui-slice-box"),this.sliceValEl=this.root.querySelector("#ui-slice-val"),this.camGridEl=this.root.querySelector("#ui-cam-grid"),this.methodTitleEl=this.root.querySelector("#ui-method-title"),this.methodSumEl=this.root.querySelector("#ui-method-sum"),this.truthListEl=this.root.querySelector("#ui-truth-list"),this.metricsGridEl=this.root.querySelector("#ui-metrics-grid"),this.microBtnEl=this.root.querySelector("#ui-micro-toggle"),this.autoRotBtnEl=this.root.querySelector("#ui-autorot"),this.sliceAxisXBtn=this.root.querySelector("#ui-slice-x"),this.sliceAxisYBtn=this.root.querySelector("#ui-slice-y"),this.seedInputs={formSeed:this.root.querySelector("#seed-form"),substrateSeed:this.root.querySelector("#seed-sub"),detailSeed:this.root.querySelector("#seed-det"),sceneSeed:this.root.querySelector("#seed-scene")};const o=this.root.querySelector("#ui-spec-strip");for(const a of Tt){const s=document.createElement("button");s.className="spec-tab",s.innerHTML=`<span class="code">${a.meta.code}</span><span class="name">${a.meta.titleVi}</span><span class="fam">${a.meta.familyVi}</span>`,s.addEventListener("click",()=>this.cb.onSelectSpecimen(a.meta.id)),o.appendChild(s),this.specTabMap.set(a.meta.id,s)}this.root.querySelectorAll(".mode-btn").forEach(a=>{const s=a.dataset.mode;this.modeBtnMap.set(s,a),a.addEventListener("click",()=>this.cb.onChangeViewMode(s))}),this.root.querySelectorAll(".sub-pill").forEach(a=>{const s=a.dataset.overlay;this.overlayBtnMap.set(s,a),a.addEventListener("click",()=>this.cb.onChangeResearchOverlay(s))}),this.root.querySelectorAll("[data-pixel]").forEach(a=>{const s=a.dataset.pixel;this.pixelBtnMap.set(s,a),a.addEventListener("click",()=>this.cb.onChangePixelPreset(s))}),this.drawerBtnEl.addEventListener("click",()=>{this.drawerOpen=!this.drawerOpen,this.syncChromeState()}),this.microBtnEl.addEventListener("click",()=>{this.showMicroClusters=!this.showMicroClusters,this.cb.onToggleMicroClusters(this.showMicroClusters),this.syncChromeState()}),this.autoRotBtnEl.addEventListener("click",()=>{this.autoRotate=!this.autoRotate,this.cb.onToggleAutoRotate(this.autoRotate),this.syncChromeState()});const t=this.root.querySelector("#ui-slice-range");this.sliceAxisXBtn.addEventListener("click",()=>{this.sliceAxis="x",this.cb.onChangeSlice(this.sliceAxis,this.sliceNorm),this.syncChromeState()}),this.sliceAxisYBtn.addEventListener("click",()=>{this.sliceAxis="y",this.cb.onChangeSlice(this.sliceAxis,this.sliceNorm),this.syncChromeState()}),t.addEventListener("input",()=>{this.sliceNorm=Number.parseFloat(t.value),this.sliceValEl.textContent=`${Math.round(this.sliceNorm*100)}%`,this.cb.onChangeSlice(this.sliceAxis,this.sliceNorm)});const i=()=>{const a=bt(this.seedInputs.sceneSeed.value),c=a!==this.seeds.sceneSeed&&bt(this.seedInputs.formSeed.value)===this.seeds.formSeed&&bt(this.seedInputs.substrateSeed.value)===this.seeds.substrateSeed&&bt(this.seedInputs.detailSeed.value)===this.seeds.detailSeed?te(a):{sceneSeed:a,formSeed:bt(this.seedInputs.formSeed.value),substrateSeed:bt(this.seedInputs.substrateSeed.value),detailSeed:bt(this.seedInputs.detailSeed.value)};this.cb.onChangeSeeds(c)};this.root.querySelector("#ui-seed-apply").addEventListener("click",i),Object.values(this.seedInputs).forEach(a=>{a.addEventListener("keydown",s=>{s.key==="Enter"&&i()})}),this.root.querySelector("#ui-seed-rand").addEventListener("click",()=>{const a=Math.floor(Math.random()*9e8)+1e3;this.cb.onChangeSeeds(te(a))}),this.root.querySelector("#ui-seed-reset").addEventListener("click",()=>{const a=Tt.find(s=>s.meta.id===this.currentSpecimenId);a&&this.cb.onChangeSeeds({...a.meta.defaultSeeds})}),this.root.querySelector("#ui-export-log").addEventListener("click",()=>{this.cb.onExportTelemetry()}),this.syncChromeState()}setScene(n){this.currentSpecimenId=n.meta.id,this.seeds={...n.seeds},this.titleEl.textContent=`${n.meta.code} · ${n.meta.titleVi}`,this.subEl.textContent=n.meta.subtitleVi,this.methodTitleEl.textContent=n.meta.methodTitle,this.methodSumEl.textContent=n.meta.methodSummary,this.truthListEl.innerHTML=`
      <div class="truth-item"><strong>Dựng hình thể tích</strong>${n.meta.formSynthesisNote}</div>
      <div class="truth-item approx"><strong>Biểu diễn thị giác</strong>${n.meta.visualApproxNote}</div>
      <div class="truth-item sim"><strong>Mô phỏng kiểm chứng</strong>${n.meta.verifiedSimNote}</div>
    `,this.seedInputs.formSeed.value=String(n.seeds.formSeed),this.seedInputs.substrateSeed.value=String(n.seeds.substrateSeed),this.seedInputs.detailSeed.value=String(n.seeds.detailSeed),this.seedInputs.sceneSeed.value=String(n.seeds.sceneSeed),this.camGridEl.innerHTML="";for(const o of n.meta.cameraPresets){const t=document.createElement("button");t.className="ctrl-btn",t.textContent=o.label,t.addEventListener("click",()=>this.cb.onSelectCameraPreset(o)),this.camGridEl.appendChild(t)}this.syncChromeState()}setState(n,o,t,i){this.viewMode=n,this.researchOverlay=o,this.pixelPreset=t,this.showMicroClusters=i,this.syncChromeState()}updateTelemetry(n,o){const t=o.fps>0?`${o.fps.toFixed(0)} FPS · ${o.medianMs.toFixed(1)}ms`:"-- FPS";this.fpsEl.textContent=t;const i=o.renderStats,a=n.matterMetrics,s=n.fluidRuntime?`<div class="metric-cell"><span>Năng lượng sóng</span>${n.fluidRuntime.getStats().waveEnergy.toFixed(3)}</div>
         <div class="metric-cell"><span>Vận tốc đỉnh</span>${n.fluidRuntime.getStats().maxVelocity.toFixed(2)} u/s</div>`:"";this.metricsGridEl.innerHTML=`
      <div class="metric-cell"><span>Khung hình P50 / P95</span>${o.medianMs.toFixed(1)} / ${o.p95Ms.toFixed(1)} ms</div>
      <div class="metric-cell"><span>Độ phân giải dựng</span>${i.internalWidth}×${i.internalHeight}</div>
      <div class="metric-cell"><span>Draw calls / Tam giác</span>${i.drawCalls} / ${(i.triangles/1e3).toFixed(1)}k</div>
      <div class="metric-cell"><span>Cụm vi mô 3D</span>${a.microClusterCount.toLocaleString("en-US")} cụm</div>
      <div class="metric-cell"><span>Sinh trường / Trích xuất</span>${n.timings.fieldSynthesisMs} / ${n.timings.surfaceExtractionMs} ms</div>
      <div class="metric-cell"><span>Ô thể tích rắn / Tổng</span>${(a.solidVoxelCount/1e3).toFixed(1)}k / ${(a.volumeCellCount/1e3).toFixed(0)}k</div>
      ${s}
    `}syncChromeState(){this.drawerEl.classList.toggle("collapsed",!this.drawerOpen),this.drawerBtnEl.classList.toggle("active",this.drawerOpen),this.drawerBtnEl.textContent=this.drawerOpen?"Ẩn bảng":"Bảng nghiên cứu";for(const[o,t]of this.specTabMap)t.classList.toggle("active",o===this.currentSpecimenId);for(const[o,t]of this.modeBtnMap)t.classList.toggle("active",o===this.viewMode);for(const[o,t]of this.overlayBtnMap)t.classList.toggle("active",o===this.researchOverlay);for(const[o,t]of this.pixelBtnMap)t.classList.toggle("active",o===this.pixelPreset);const n=this.viewMode==="research";this.researchBarEl.classList.toggle("hidden",!n),this.sliceBoxEl.classList.toggle("hidden",!(n&&this.researchOverlay==="cross_section")),this.sliceAxisXBtn.classList.toggle("active",this.sliceAxis==="x"),this.sliceAxisYBtn.classList.toggle("active",this.sliceAxis==="y"),this.microBtnEl.classList.toggle("active",this.showMicroClusters),this.microBtnEl.textContent=`Cụm vi vật chất 3D (Micro-Clusters): ${this.showMicroClusters?"Bật":"Tắt"}`,this.autoRotBtnEl.classList.toggle("active",this.autoRotate),this.autoRotBtnEl.textContent=`Xoay chậm tự động: ${this.autoRotate?"Bật":"Tắt"}`}}class Mn{renderer;camera;profiler;ui;activeScene;viewMode="habitat";researchOverlay="raw_form";pixelPreset="native";showMicroClusters=!0;sliceAxis="x";sliceNorm=.52;lastFrameMs=performance.now();elapsed=0;lastUiTelemetryMs=0;generationCounter=0;constructor(){const n=document.getElementById("gl-canvas"),o=document.getElementById("studio-ui");this.renderer=new gn(n),this.camera=new en,this.camera.attach(n),this.profiler=new xn,this.ui=new vn(o,{onSelectSpecimen:l=>this.loadSpecimen(l),onChangeViewMode:l=>this.setViewMode(l),onChangeResearchOverlay:l=>this.setResearchOverlay(l),onChangeSeeds:l=>this.rebuildWithSeeds(l),onChangePixelPreset:l=>{this.pixelPreset=l,this.profiler.resetWindow(),this.ui.setState(this.viewMode,this.researchOverlay,this.pixelPreset,this.showMicroClusters)},onToggleMicroClusters:l=>{this.showMicroClusters=l,this.ui.setState(this.viewMode,this.researchOverlay,this.pixelPreset,this.showMicroClusters)},onSelectCameraPreset:l=>this.camera.setPreset(l,!1),onToggleAutoRotate:l=>this.camera.setAutoRotate(l),onChangeSlice:(l,m)=>{this.sliceAxis=l,this.sliceNorm=m},onExportTelemetry:()=>this.exportTelemetryJson()});const t=new URLSearchParams(window.location.search),i=t.get("specimen")||"flora",a=i in ne?i:"flora";this.loadSpecimen(a);const s=t.get("mode");(s==="habitat"||s==="isolated"||s==="research")&&this.setViewMode(s);const c=t.get("overlay");(c==="raw_form"||c==="scale_zones"||c==="cross_section"||c==="material_map"||c==="skeleton_field")&&this.setResearchOverlay(c),this.exposeAutomationHandle(),requestAnimationFrame(l=>this.tick(l))}loadSpecimen(n,o,t=!1){const i=ne[n],a=o?{...o}:{...i.meta.defaultSeeds};this.activeScene=i.build(a),this.generationCounter++,this.renderer.uploadSpecimen(this.activeScene),this.profiler.resetWindow(),this.ui.setScene(this.activeScene),!t&&i.meta.cameraPresets.length>0&&this.camera.setPreset(i.meta.cameraPresets[0],!0)}rebuildWithSeeds(n){this.loadSpecimen(this.activeScene.meta.id,n,!0)}setViewMode(n){this.viewMode=n,this.ui.setState(this.viewMode,this.researchOverlay,this.pixelPreset,this.showMicroClusters)}setResearchOverlay(n){this.researchOverlay=n,this.viewMode!=="research"&&(this.viewMode="research"),this.ui.setState(this.viewMode,this.researchOverlay,this.pixelPreset,this.showMicroClusters)}exportTelemetryJson(){const n=this.profiler.buildExportPayload(this.activeScene,this.renderer.caps,this.viewMode,this.researchOverlay,this.pixelPreset),o=new Blob([JSON.stringify(n,null,2)],{type:"application/json"}),t=URL.createObjectURL(o),i=document.createElement("a");i.href=t,i.download=`vmm-formlab-${this.activeScene.meta.id}-880d581a.json`,i.click(),URL.revokeObjectURL(t)}tick(n){const o=Math.max(.5,Math.min(100,n-this.lastFrameMs)),t=o/1e3;this.lastFrameMs=n,this.elapsed+=t,this.activeScene.fluidRuntime&&(this.activeScene.fluidRuntime.update(t,this.elapsed),this.renderer.syncDynamicFluid());const i=this.renderer.gl.canvas,a=Math.max(.2,i.clientWidth/Math.max(1,i.clientHeight));this.camera.update(t,a);const s=this.renderer.render(this.camera,{viewMode:this.viewMode,researchOverlay:this.researchOverlay,pixelPreset:this.pixelPreset,sliceAxis:this.sliceAxis,sliceNormalized:this.sliceNorm,showMicroClusters:this.showMicroClusters,elapsed:this.elapsed});this.profiler.record(o,s),n-this.lastUiTelemetryMs>280&&(this.lastUiTelemetryMs=n,this.ui.updateTelemetry(this.activeScene,this.profiler.getSnapshot())),requestAnimationFrame(c=>this.tick(c))}exposeAutomationHandle(){window.__FORM_LAB__={selectSpecimen:(n,o)=>this.loadSpecimen(n,o,!1),setViewMode:n=>this.setViewMode(n),setResearchOverlay:n=>this.setResearchOverlay(n),setPixelPreset:n=>{this.pixelPreset=n,this.ui.setState(this.viewMode,this.researchOverlay,this.pixelPreset,this.showMicroClusters)},setSlice:(n,o)=>{this.sliceAxis=n,this.sliceNorm=o},setCameraPresetIndex:n=>{const o=this.activeScene.meta.cameraPresets[n];o&&this.camera.setPreset(o,!0)},getGenerationCount:()=>this.generationCounter,getSnapshot:()=>this.profiler.buildExportPayload(this.activeScene,this.renderer.caps,this.viewMode,this.researchOverlay,this.pixelPreset)}}}window.addEventListener("DOMContentLoaded",()=>{try{new Mn}catch(e){const n=document.getElementById("studio-ui");n&&(n.innerHTML=`<div style="margin:24px;padding:16px;background:#221316;border:1px solid #d46a6a;border-radius:10px;color:#ffdada;font-family:monospace;pointer-events:auto;">
        <strong>Khởi tạo WebGL2 thất bại:</strong><br/>${String(e)}
      </div>`),console.error(e)}});
