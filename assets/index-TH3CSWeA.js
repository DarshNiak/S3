(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var Sr=`0.8.0`,v=`harbour-lights`,e=class{ctx=null;out;engine;engine2;engineGain;tone;rush;gale;ride;signals;music;vol=[1,1,1];volumes(e){this.vol=[...e],this.ctx&&[this.ride,this.signals,this.music].forEach((t,n)=>t.gain.setTargetAtTime(e[n]**2,this.ctx.currentTime,.03))}get levels(){return this.ctx?[this.ride,this.signals,this.music].map(e=>e.gain.value):null}buf=null;muted=!1;constructor(){try{this.muted=localStorage.getItem(`${v}.muted`)===`1`}catch{}}start(){if(this.ctx){this.ctx.state!==`running`&&!document.hidden&&this.ctx.resume().catch(()=>{});return}try{this.ctx=new AudioContext}catch{return}let e=this.ctx;this.out=e.createGain(),this.out.gain.value=this.muted?0:.8,this.out.connect(e.destination),[this.ride,this.signals,this.music]=this.vol.map(t=>{let n=e.createGain();return n.gain.value=t**2,n.connect(this.out),n});let t=e.createBuffer(1,e.sampleRate*4,e.sampleRate),n=t.getChannelData(0),r=0;for(let e=0;e<n.length;e++)r=r*.97+(Math.random()*2-1)*.03,n[e]=r*6;for(let e=0;e<4e3;e++)n[e]=n[e]*(e/4e3)+n[n.length-4e3+e]*(1-e/4e3);this.buf=t;let i=(n,r)=>{let i=e.createBufferSource(),a=e.createBiquadFilter(),o=e.createGain();return i.buffer=t,i.loop=!0,i.loopEnd=4-4e3/e.sampleRate,a.type=`lowpass`,a.frequency.value=n,o.gain.value=r,i.connect(a).connect(o).connect(this.ride),i.start(0,Math.random()*3),o},a=i(520,.16),o=e.createOscillator(),s=e.createGain();o.frequency.value=.13,s.gain.value=.08,o.connect(s).connect(a.gain),o.start(),this.rush=i(1900,0),this.gale=i(950,0),this.tone=e.createBiquadFilter(),this.tone.type=`lowpass`,this.tone.frequency.value=200,this.engineGain=e.createGain(),this.engineGain.gain.value=0,this.engine=e.createOscillator(),this.engine.type=`sawtooth`,this.engine2=e.createOscillator(),this.engine2.type=`square`;let c=e.createGain();c.gain.value=.45,this.engine.connect(this.tone),this.engine2.connect(c).connect(this.tone),this.tone.connect(this.engineGain).connect(this.ride),this.engine.start(),this.engine2.start(),e.state!==`running`&&e.resume().catch(()=>{})}update(e,t=0){if(!this.ctx)return;let n=this.ctx.currentTime,r=Math.abs(e.power),i=Math.min(1,Math.abs(e.u)/11),a=21+r*17+i*9;this.engine.frequency.setTargetAtTime(a,n,.12),this.engine2.frequency.setTargetAtTime(a*1.507,n,.12),this.tone.frequency.setTargetAtTime(150+r*260,n,.12),this.engineGain.gain.setTargetAtTime(.1+r*.13,n,.12),this.rush.gain.setTargetAtTime(i*i*.2,n,.25),this.gale.gain.setTargetAtTime(t*(.3+.12*Math.sin(n*.7)+.06*Math.sin(n*1.9)),n,.5)}hornUntil=0;horn(e=0){this.start();let t=this.ctx;if(!t||t.currentTime<this.hornUntil)return;let n=t.currentTime+.01,r=t.createGain(),i=t.createBiquadFilter();if(this.hornUntil=n+.5,e===1)for(let e of[0,.24])this.note(330,e,.2,.2,`sawtooth`),this.note(392,e+.03,.16,.12,`square`);else if(e===2)for(let e of[73.4,92.5,110])this.note(e,0,2.4,.3,`sawtooth`);else{i.type=`lowpass`,i.frequency.setValueAtTime(300,n),i.frequency.linearRampToValueAtTime(950,n+.12),r.gain.setValueAtTime(0,n),r.gain.linearRampToValueAtTime(.3,n+.07),r.gain.setValueAtTime(.3,n+.85),r.gain.exponentialRampToValueAtTime(.001,n+1.5),i.connect(r).connect(this.signals);for(let e of[116.5,146.8,175]){let r=t.createOscillator();r.type=`sawtooth`,r.frequency.setValueAtTime(e*.97,n),r.frequency.linearRampToValueAtTime(e,n+.1),r.connect(i),r.start(n),r.stop(n+1.55)}}}note(e,t,n,r,i=`triangle`,a=this.signals){let o=this.ctx;if(!o)return;let s=o.currentTime+t,c=o.createOscillator(),l=o.createGain();c.type=i,c.frequency.value=e,l.gain.setValueAtTime(0,s),l.gain.linearRampToValueAtTime(r,s+.012),l.gain.exponentialRampToValueAtTime(.001,s+n),c.connect(l).connect(this.signals),c.start(s),c.stop(s+n+.02)}bell(){for(let e of[0,1.1])for(let[t,n]of[[1,.25],[2.02,.12],[2.98,.08],[4.1,.05]])this.note(294*t,e,2.6/t+.4,n,`sine`)}bar=0;wait=0;waltz(e,t){if(e<=0||this.ctx?.state!==`running`||(this.wait-=t)>0)return;let n=[[523,659,784],[698,659,587],[587,698,880],[784,698,587],[523,659,1047],[988,880,784],[698,587,494],[523,0,0]],r=[131,175,147,196,131,175,196,131],i=this.bar++%8,a=.07*e;this.wait=1.08,this.note(r[i],0,.5,a*1.3,`triangle`,this.music);for(let e of[1,2])this.note(r[i]*3,.36*e,.2,a*.6,`triangle`,this.music);n[i].forEach((e,t)=>{e&&this.note(e,t*.36,.42,a,`triangle`,this.music)})}chime(e=0){let t=[392,440,523.3,587.3,659.3,784][Math.min(5,e)];this.note(t,0,.5,.2),this.note(t*1.5,.08,.6,.16),this.note(t*2,.16,.9,.12)}fanfare(){[523.3,659.3,784,1046.5].forEach((e,t)=>{this.note(e,t*.13,t===3?1.6:.4,.22),this.note(e/2,t*.13,t===3?1.6:.4,.12,`sine`)})}hammer(e){this.note(e?1180:320,0,e?.3:.08,.16,`square`),e&&this.note(1770,.01,.4,.08)}shovel(){this.bump(.8),this.note(150,.05,.12,.1,`sawtooth`)}pip(e=!0){this.note(e?740:587,0,.12,.14),this.note(e?988:440,.08,.22,.12)}coin(){this.note(988,0,.12,.14,`square`),this.note(1319,.07,.35,.12,`square`)}splash(e){let t=this.ctx;if(!t||!this.buf)return;let n=t.currentTime,r=t.createBufferSource(),i=t.createBiquadFilter(),a=t.createGain();r.buffer=this.buf,r.playbackRate.value=2.2,i.type=`bandpass`,i.frequency.setValueAtTime(1900,n),i.frequency.exponentialRampToValueAtTime(420,n+.5),i.Q.value=.5,a.gain.setValueAtTime(Math.min(2.2,.7+e*.6),n),a.gain.exponentialRampToValueAtTime(.001,n+.7),r.connect(i).connect(a).connect(this.signals),r.start(n,Math.random()*2,.8)}clank=0;winch(e,t,n){e?(this.clank-=n,this.clank<=0&&(this.clank=.07+t*.035,this.note(210-t*30,0,.05,.1,`square`))):this.clank=0}tick(){let e=this.ctx;if(!e||e.state!==`running`)return;let t=e.currentTime,n=e.createOscillator(),r=e.createGain();n.type=`triangle`,n.frequency.setValueAtTime(620,t),n.frequency.exponentialRampToValueAtTime(240,t+.03),r.gain.setValueAtTime(.09,t),r.gain.exponentialRampToValueAtTime(.001,t+.045),n.connect(r).connect(this.signals),n.start(t),n.stop(t+.05)}bump(e){let t=this.ctx;if(!t)return;let n=t.currentTime,r=t.createOscillator(),i=t.createGain();r.frequency.setValueAtTime(110,n),r.frequency.exponentialRampToValueAtTime(38,n+.25),i.gain.setValueAtTime(Math.min(.7,.15+e*.07),n),i.gain.exponentialRampToValueAtTime(.001,n+.35),r.connect(i).connect(this.signals),r.start(n),r.stop(n+.4)}toggle(){this.muted=!this.muted,this.start(),this.ctx&&this.out.gain.setTargetAtTime(this.muted?0:.8,this.ctx.currentTime,.03);try{localStorage.setItem(`${v}.muted`,this.muted?`1`:`0`)}catch{}return this.muted}pause(){this.ctx?.state===`running`&&this.ctx.suspend().catch(()=>{})}},ac=45,i=14,a=.09,o=420,s=1.1,c=1.6,l=(e,t,n)=>Math.min(n,Math.max(t,e)),u=class{angle=0;lever=0;spin=0;held=!1;centring=!1;leverHeld=!1;idling=!1;onSpoke=()=>{};grab(){this.held=!0,this.centring=!1,this.spin=0}turn(e,t=0){this.set(this.angle+e),t>0&&(this.spin+=(l(e/t,-900,900)-this.spin)*.4)}release(e=!1){this.held=!1,e&&(this.spin=0)}centre(){this.centring=!0,this.spin=0}idle(){this.idling=!0}setLever(e){this.leverHeld=!0,this.idling=!1,this.lever=l(e,-1,1)}releaseLever(){this.leverHeld=!1,Math.abs(this.lever)<a&&(this.lever=0)}reset(){this.angle=this.lever=this.spin=0,this.held=this.centring=this.leverHeld=this.idling=!1}step(e,t){if(t.steer)this.centring=!1,this.spin=0,this.set(this.angle+t.steer*o*e);else if(this.centring){let t=Math.min(Math.abs(this.angle),720*e);this.set(this.angle-Math.sign(this.angle)*t),this.angle||(this.centring=!1)}else this.held||(this.set(this.angle+this.spin*e),this.spin*=Math.exp(-e*3.2),Math.abs(this.spin)<25&&(this.spin=0,this.angle&&Math.abs(this.angle)<i&&(this.centring=!0)));t.throttle?(this.idling=!1,this.lever=l(this.lever+t.throttle*s*e,-1,1)):this.idling?(this.lever-=Math.sign(this.lever)*Math.min(Math.abs(this.lever),c*e),this.lever||(this.idling=!1)):this.leverHeld||this.releaseLever()}get input(){return{throttle:this.lever,steer:this.angle/720}}set(e){let t=Math.round(this.angle/ac);this.angle=l(e,-720,720),Math.abs(this.angle)===720&&(this.spin=0),Math.round(this.angle/ac)!==t&&this.onSpoke()}},d=.14;function f(e){let t=(...t)=>+!!t.some(t=>e.has(t));return{throttle:t(`KeyW`,`ArrowUp`)-t(`KeyS`,`ArrowDown`),steer:t(`KeyD`,`ArrowRight`)-t(`KeyA`,`ArrowLeft`)}}var p=/^(Key[WASDEQ]|Arrow(Up|Down|Left|Right)|Space)$/,m=300,h=350,g=12,_=class{x=0;y=0;t=0;still=!1;lastTap=-1e9;lastX=0;lastY=0;down(e,t,n){let r=n-this.lastTap<h&&Math.hypot(e-this.lastX,t-this.lastY)<40;return this.x=e,this.y=t,this.t=n,this.still=!r,this.lastTap=-1e9,r}moved(e,t){let n=Math.hypot(e-this.x,t-this.y)>g;return n&&(this.still=!1),n}up(e){this.still&&e-this.t<m&&(this.lastTap=e,this.lastX=this.x,this.lastY=this.y),this.still=!1}},t=class{zone;base;knob;helm=new u;type=`stick`;keys=new Set;stick={throttle:0,steer:0};stickId=-1;look=new Map;drag={x:0,y:0};zoom=1;onAct=()=>{};onSecond=()=>{};onTap=()=>{};onNumber=()=>{};use=`helm`;onFirstTouch=()=>{};onStart=()=>{};constructor(e,t,n,r,i,a,o){this.zone=t,this.base=n,this.knob=r,this.wireHelm(o),addEventListener(`keydown`,e=>{e.metaKey||e.ctrlKey||e.altKey||document.querySelector(`dialog[open]`)||(/^Digit[1-4]$/.test(e.code)&&!e.repeat?this.onNumber(Number(e.code[5])-1):p.test(e.code)&&(e.target instanceof HTMLButtonElement&&e.code===`Space`||(e.preventDefault(),!e.repeat&&(e.code===`KeyE`||e.code===`Space`&&this.use!==`helm`)&&this.onAct(),!e.repeat&&(e.code===`KeyQ`||e.code===`Space`&&this.use===`helm`)&&this.onSecond(),this.keys.add(e.code),this.onStart())))}),addEventListener(`keyup`,e=>this.keys.delete(e.code)),addEventListener(`blur`,()=>this.release()),document.addEventListener(`visibilitychange`,()=>{document.hidden&&this.release()}),addEventListener(`pointerdown`,e=>{e.pointerType!==`mouse`&&this.onFirstTouch()},{capture:!0}),t.addEventListener(`pointerdown`,e=>{if(this.stickId>=0)return;this.stickId=e.pointerId,t.setPointerCapture(e.pointerId);let r=t.getBoundingClientRect(),i=n.offsetWidth/2,a=Math.min(r.width-i,Math.max(i,e.clientX-r.left)),o=Math.min(r.height-i,Math.max(i,e.clientY-r.top));n.style.left=`${a}px`,n.style.top=`${o}px`,n.classList.add(`held`),this.moveStick(e),this.onStart()}),t.addEventListener(`pointermove`,e=>{e.pointerId===this.stickId&&this.moveStick(e)});let s=e=>{e.pointerId===this.stickId&&this.dropStick()};t.addEventListener(`pointerup`,s),t.addEventListener(`pointercancel`,s);let c={x:0,y:0,t:0,id:-1};e.addEventListener(`pointerdown`,t=>{c={x:t.clientX,y:t.clientY,t:t.timeStamp,id:this.look.size?-1:t.pointerId},e.setPointerCapture(t.pointerId),this.look.set(t.pointerId,{x:t.clientX,y:t.clientY})}),e.addEventListener(`pointermove`,e=>{let t=this.look.get(e.pointerId);if(!t)return;this.look.size===1&&(this.drag.x+=e.clientX-t.x,this.drag.y+=e.clientY-t.y);let n=this.spread();t.x=e.clientX,t.y=e.clientY,this.look.size===2&&n>0&&(this.zoom*=n/Math.max(1,this.spread()))});let l=e=>{this.look.delete(e.pointerId)};e.addEventListener(`pointerup`,e=>{l(e),e.pointerId===c.id&&e.timeStamp-c.t<m&&Math.hypot(e.clientX-c.x,e.clientY-c.y)<g&&this.onTap(e.clientX,e.clientY)}),e.addEventListener(`pointercancel`,l),e.addEventListener(`wheel`,e=>{e.preventDefault(),this.zoom*=Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0022)},{passive:!1});for(let[e,t]of[[i,()=>this.onAct()],[a,()=>this.onSecond()]])e.addEventListener(`pointerdown`,e=>{e.preventDefault(),t()}),e.addEventListener(`click`,e=>{e.detail===0&&t()});for(let e of[`gesturestart`,`dblclick`,`contextmenu`])document.addEventListener(e,e=>e.preventDefault())}get looking(){return this.look.size>0}get steerType(){return this.type}set steerType(e){this.type=e,this.helm.reset(),this.release()}setUse(e){e!==this.use&&(this.use=e,this.helm.reset(),this.release())}get move(){let e=f(this.keys);return{x:e.steer||this.stick.steer,y:e.throttle||this.stick.throttle}}step(e){this.type===`wheel`&&this.use===`helm`&&this.helm.step(e,f(this.keys))}wireHelm({wheel:e,bar:t,lever:n}){let r=this.helm,i=new _,a=new _,o=-1,s=0,c=0,l=!1,u=t=>{let n=e.getBoundingClientRect(),r=t.clientX-n.left-n.width/2,i=t.clientY-n.top-n.height/2;return{deg:Math.atan2(i,r)*180/Math.PI,far:Math.hypot(r,i)>n.width*.1}};e.addEventListener(`pointerdown`,t=>{o>=0||(o=t.pointerId,e.setPointerCapture(o),s=u(t).deg,c=t.timeStamp,this.onStart(),(l=i.down(t.clientX,t.clientY,c))?r.centre():r.grab())}),e.addEventListener(`pointermove`,e=>{if(e.pointerId!==o)return;let t=u(e),n=i.moved(e.clientX,e.clientY);l&&n&&(l=!1,s=t.deg,r.grab()),l||(t.far&&r.turn(((e,t)=>((t-e+180)%360+360)%360-180)(s,t.deg),Math.max(.004,(e.timeStamp-c)/1e3)),s=t.deg,c=e.timeStamp)});let d=e=>{e.pointerId===o&&(o=-1,i.up(e.timeStamp),l||r.release(e.timeStamp-c>70),l=!1)};e.addEventListener(`pointerup`,d),e.addEventListener(`lostpointercapture`,d),t.addEventListener(`pointerdown`,()=>r.centre());let f=-1,p=0,m=!1,h=e=>{let t=n.getBoundingClientRect();return(t.top+t.height/2-e.clientY)/(t.height/2-26)},g=e=>{let t=h(e)+p;r.setLever(Math.abs(t)<.07?0:t)};n.addEventListener(`pointerdown`,e=>{if(f>=0)return;f=e.pointerId,n.setPointerCapture(f),this.onStart(),m=a.down(e.clientX,e.clientY,e.timeStamp);let t=r.lever-h(e),i=Math.abs(t)*(n.offsetHeight/2-26)<=24;p=i?t:0,m?r.idle():i||g(e)}),n.addEventListener(`pointermove`,e=>{if(e.pointerId!==f)return;let t=a.moved(e.clientX,e.clientY);m&&t&&(m=!1,p=r.lever-h(e)),m||g(e)});let v=e=>{e.pointerId===f&&(f=-1,a.up(e.timeStamp),r.releaseLever())};n.addEventListener(`pointerup`,v),n.addEventListener(`lostpointercapture`,v)}get input(){if(this.use!==`helm`)return{throttle:0,steer:0};if(this.type===`wheel`)return this.helm.input;let e=f(this.keys);return{throttle:e.throttle||this.stick.throttle,steer:e.steer||this.stick.steer}}spread(){let[e,t]=[...this.look.values()];return e&&t?Math.hypot(e.x-t.x,e.y-t.y):0}moveStick(e){let t=this.base.getBoundingClientRect(),n=t.width/2,r=e.clientX-t.left-n,i=e.clientY-t.top-n;this.stick=function(e,t,n){let r=Math.hypot(e,t)/n;if(r<d)return{throttle:0,steer:0};let i=Math.min(1,(r-d)/.86)/(r*n),a=e*i,o=-t*i;return{throttle:Math.max(-1,Math.min(1,o*1.12)),steer:Math.sign(a)*Math.abs(a)**1.4}}(r,i,n*.8);let a=Math.min(1,n*.8/(Math.hypot(r,i)||1));this.knob.style.transform=`translate(${r*a}px, ${i*a}px)`}dropStick(){this.stickId=-1,this.stick={throttle:0,steer:0},this.base.classList.remove(`held`),this.base.style.left=this.base.style.top=this.knob.style.transform=``}release(){if(this.keys.clear(),this.look.clear(),this.stickId>=0)try{this.zone.releasePointerCapture(this.stickId)}catch{}this.dropStick()}},y=1e3,b=1001,x=1002,S=1003,C=1004,w=1005,T=1006,E=1007,D=1008,O=1009,k=1010,A=1011,j=1012,M=1013,N=1014,ee=1015,te=1016,ne=1017,re=1018,ie=1020,ae=35902,oe=35899,se=1021,ce=1022,P=1023,le=1026,ue=1027,de=1028,fe=1029,pe=1030,me=1031,he=1033,ge=33776,_e=33777,ve=33778,ye=33779,be=35840,xe=35841,Se=35842,Ce=35843,we=36196,Te=37492,Ee=37496,et=37488,tt=37489,nt=37490,rt=37491,it=37808,at=37809,ot=37810,st=37811,ct=37812,lt=37813,ut=37814,F=37815,dt=37816,ft=37817,pt=37818,I=37819,mt=37820,L=37821,ht=36492,gt=36494,_t=36495,vt=36283,yt=36284,bt=36285,xt=36286,St=2300,Ct=2301,wt=2302,Tt=2303,Et=2400,en=2401,tn=2402,nn=3200,rn=`srgb`,an=`srgb-linear`,on=`linear`,sn=`srgb`,cn=7680,ln=35044,un=35048,dn=2e3;function fn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var pn={};function mn(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function hn(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function R(...e){e=hn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function z(...e){e=hn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function gn(...e){let t=e.join(` `);t in pn||(pn[t]=!0,R(...e))}var _n={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},vn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},yn=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),bn=Math.PI/180,xn=180/Math.PI;function Sn(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(yn[e&255]+yn[e>>8&255]+yn[e>>16&255]+yn[e>>24&255]+`-`+yn[t&255]+yn[t>>8&255]+`-`+yn[t>>16&15|64]+yn[t>>24&255]+`-`+yn[n&63|128]+yn[n>>8&255]+`-`+yn[n>>16&255]+yn[n>>24&255]+yn[r&255]+yn[r>>8&255]+yn[r>>16&255]+yn[r>>24&255]).toLowerCase()}function Cn(e,t,n){return Math.max(t,Math.min(n,e))}function wn(e,t,n){return(1-n)*e+n*t}function Tn(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function En(e,t){if(t.constructor===Float32Array)return e;let n=Tn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function er(e,t){if(t.constructor===Float32Array)return e;let n=Tn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var B=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Cn(this.x,e.x,t.x),this.y=Cn(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Cn(this.x,e,t),this.y=Cn(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Cn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Cn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},tr=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:R(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Cn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(rr.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(rr.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Cn(this.x,e.x,t.x),this.y=Cn(this.y,e.y,t.y),this.z=Cn(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Cn(this.x,e,t),this.y=Cn(this.y,e,t),this.z=Cn(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Cn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return nr.copy(this).projectOnVector(e),this.sub(nr)}reflect(e){return this.sub(nr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Cn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},nr=new V,rr=new tr,H=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return gn(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(ir.makeScale(e,t)),this}rotate(e){return gn(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(ir.makeRotation(-e)),this}translate(e,t){return gn(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(ir.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ir=new H,ar=new H().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),or=new H().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),sr=function(){let e={enabled:!0,workingColorSpace:an,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=cr(e.r),e.g=cr(e.g),e.b=cr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=lr(e.r),e.g=lr(e.g),e.b=lr(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?on:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[an]:{primaries:t,whitePoint:r,transfer:on,toXYZ:ar,fromXYZ:or,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:t,whitePoint:r,transfer:sn,toXYZ:ar,fromXYZ:or,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}}),e}();function cr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function lr(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ur,dr=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ur===void 0&&(ur=fn(`canvas`)),ur.width=e.width,ur.height=e.height;let t=ur.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ur}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=fn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=cr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(cr(t[e]/255)*255):t[e]=cr(t[e]);return{data:t,width:e.width,height:e.height}}return R(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},fr=0,pr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:fr++}),this.uuid=Sn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(mr(r[t].image)):e.push(mr(r[t]))}else e=mr(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function mr(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?dr.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(R(`Texture: Unable to serialize Texture.`),{})}var hr=0,gr=new V,_r=class e extends vn{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=b,i=b,a=T,o=D,s=P,c=O,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hr++}),this.uuid=Sn(),this.name=``,this.source=new pr(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new B(0,0),this.repeat=new B(1,1),this.center=new B(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new H,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(gr).x}get height(){return this.source.getSize(gr).y}get depth(){return this.source.getSize(gr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){R(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case y:e.x-=Math.floor(e.x);break;case b:e.x=e.x<0?0:1;break;case x:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case y:e.y-=Math.floor(e.y);break;case b:e.y=e.y<0?0:1;break;case x:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};_r.DEFAULT_IMAGE=null,_r.DEFAULT_MAPPING=300,_r.DEFAULT_ANISOTROPY=1;var vr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Cn(this.x,e.x,t.x),this.y=Cn(this.y,e.y,t.y),this.z=Cn(this.z,e.z,t.z),this.w=Cn(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Cn(this.x,e,t),this.y=Cn(this.y,e,t),this.z=Cn(this.z,e,t),this.w=Cn(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Cn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},yr=class extends vn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:T,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new vr(0,0,e,t),this.scissorTest=!1,this.viewport=new vr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new _r({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:T,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new pr(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},br=class extends yr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},xr=class extends _r{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=S,this.minFilter=S,this.wrapR=b,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},n=class extends _r{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=S,this.minFilter=S,this.wrapR=b,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Cr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/wr.setFromMatrixColumn(e,0).length(),i=1/wr.setFromMatrixColumn(e,1).length(),a=1/wr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Er,e,ei)}lookAt(e,t,n){let r=this.elements;return ri.subVectors(e,t),ri.lengthSq()===0&&(ri.z=1),ri.normalize(),ti.crossVectors(n,ri),ti.lengthSq()===0&&(Math.abs(n.z)===1?ri.x+=1e-4:ri.z+=1e-4,ri.normalize(),ti.crossVectors(n,ri)),ti.normalize(),ni.crossVectors(ri,ti),r[0]=ti.x,r[4]=ni.x,r[8]=ri.x,r[1]=ti.y,r[5]=ni.y,r[9]=ri.y,r[2]=ti.z,r[6]=ni.z,r[10]=ri.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*M+c*ne,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*M+f*ne,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*M+g*ne,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*M+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=wr.set(r[0],r[1],r[2]).length(),o=wr.set(r[4],r[5],r[6]).length(),s=wr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Tr.copy(this);let c=1/a,l=1/o,u=1/s;return Tr.elements[0]*=c,Tr.elements[1]*=c,Tr.elements[2]*=c,Tr.elements[4]*=l,Tr.elements[5]*=l,Tr.elements[6]*=l,Tr.elements[8]*=u,Tr.elements[9]*=u,Tr.elements[10]*=u,t.setFromRotationMatrix(Tr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=dn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=dn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},wr=new V,Tr=new Cr,Er=new V(0,0,0),ei=new V(1,1,1),ti=new V,ni=new V,ri=new V,ii=new Cr,ai=new tr,oi=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(Cn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-Cn(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(Cn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-Cn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(Cn(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-Cn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:R(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ii.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ii,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ai.setFromEuler(this),this.setFromQuaternion(ai,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};oi.DEFAULT_ORDER=`XYZ`;var si=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},ci=0,li=new V,ui=new tr,di=new Cr,fi=new V,pi=new V,mi=new V,hi=new tr,gi=new V(1,0,0),_i=new V(0,1,0),vi=new V(0,0,1),yi={type:`added`},bi={type:`removed`},xi={type:`childadded`,child:null},Si={type:`childremoved`,child:null},Ci=class e extends vn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ci++}),this.uuid=Sn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new V,n=new oi,r=new tr,i=new V(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Cr},normalMatrix:{value:new H}}),this.matrix=new Cr,this.matrixWorld=new Cr,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new si,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ui.setFromAxisAngle(e,t),this.quaternion.multiply(ui),this}rotateOnWorldAxis(e,t){return ui.setFromAxisAngle(e,t),this.quaternion.premultiply(ui),this}rotateX(e){return this.rotateOnAxis(gi,e)}rotateY(e){return this.rotateOnAxis(_i,e)}rotateZ(e){return this.rotateOnAxis(vi,e)}translateOnAxis(e,t){return li.copy(e).applyQuaternion(this.quaternion),this.position.add(li.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(gi,e)}translateY(e){return this.translateOnAxis(_i,e)}translateZ(e){return this.translateOnAxis(vi,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(di.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?fi.copy(e):fi.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),pi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?di.lookAt(pi,fi,this.up):di.lookAt(fi,pi,this.up),this.quaternion.setFromRotationMatrix(di),r&&(di.extractRotation(r.matrixWorld),ui.setFromRotationMatrix(di),this.quaternion.premultiply(ui.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?z(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(yi),xi.child=e,this.dispatchEvent(xi),xi.child=null):z(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(bi),Si.child=e,this.dispatchEvent(Si),Si.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),di.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),di.multiply(e.parent.matrixWorld)),e.applyMatrix4(di),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(yi),xi.child=e,this.dispatchEvent(xi),xi.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pi,e,mi),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pi,hi,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Ci.DEFAULT_UP=new V(0,1,0),Ci.DEFAULT_MATRIX_AUTO_UPDATE=!0,Ci.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var wi=class extends Ci{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Ti={type:`move`},Ei=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new wi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new wi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new wi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ti)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new wi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ea={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},ta={h:0,s:0,l:0},na={h:0,s:0,l:0};function ra(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var U=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=rn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,sr.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=sr.workingColorSpace){return this.r=e,this.g=t,this.b=n,sr.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=sr.workingColorSpace){if(e=function(e,t){return(e%t+t)%t}(e,1),t=Cn(t,0,1),n=Cn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=ra(i,r,e+1/3),this.g=ra(i,r,e),this.b=ra(i,r,e-1/3)}return sr.colorSpaceToWorking(this,r),this}setStyle(e,t=rn){function n(t){t!==void 0&&parseFloat(t)<1&&R(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:R(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);R(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=rn){let n=ea[e.toLowerCase()];return n===void 0?R(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=cr(e.r),this.g=cr(e.g),this.b=cr(e.b),this}copyLinearToSRGB(e){return this.r=lr(e.r),this.g=lr(e.g),this.b=lr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=rn){return sr.workingToColorSpace(ia.copy(this),e),Math.round(Cn(ia.r*255,0,255))*65536+Math.round(Cn(ia.g*255,0,255))*256+Math.round(Cn(ia.b*255,0,255))}getHexString(e=rn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=sr.workingColorSpace){sr.workingToColorSpace(ia.copy(this),t);let n=ia.r,r=ia.g,i=ia.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=sr.workingColorSpace){return sr.workingToColorSpace(ia.copy(this),t),e.r=ia.r,e.g=ia.g,e.b=ia.b,e}getStyle(e=rn){sr.workingToColorSpace(ia.copy(this),e);let t=ia.r,n=ia.g,r=ia.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ta),this.setHSL(ta.h+e,ta.s+t,ta.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ta),e.getHSL(na);let n=wn(ta.h,na.h,t),r=wn(ta.s,na.s,t),i=wn(ta.l,na.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ia=new U;U.NAMES=ea;var aa=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new U(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},oa=class extends Ci{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new oi,this.environmentIntensity=1,this.environmentRotation=new oi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},sa=new V,ca=new V,la=new V,ua=new V,da=new V,fa=new V,pa=new V,ma=new V,ha=new V,ga=new V,_a=new vr,va=new vr,ya=new vr,ba=class e{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),sa.subVectors(e,t),r.cross(sa);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){sa.subVectors(r,t),ca.subVectors(n,t),la.subVectors(e,t);let a=sa.dot(sa),o=sa.dot(ca),s=sa.dot(la),c=ca.dot(ca),l=ca.dot(la),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ua)!==null&&ua.x>=0&&ua.y>=0&&ua.x+ua.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ua)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ua.x),s.addScaledVector(a,ua.y),s.addScaledVector(o,ua.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return _a.setScalar(0),va.setScalar(0),ya.setScalar(0),_a.fromBufferAttribute(e,t),va.fromBufferAttribute(e,n),ya.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(_a,i.x),a.addScaledVector(va,i.y),a.addScaledVector(ya,i.z),a}static isFrontFacing(e,t,n,r){return sa.subVectors(n,t),ca.subVectors(e,t),sa.cross(ca).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return sa.subVectors(this.c,this.b),ca.subVectors(this.a,this.b),sa.cross(ca).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;da.subVectors(r,n),fa.subVectors(i,n),ma.subVectors(e,n);let s=da.dot(ma),c=fa.dot(ma);if(s<=0&&c<=0)return t.copy(n);ha.subVectors(e,r);let l=da.dot(ha),u=fa.dot(ha);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(da,a);ga.subVectors(e,i);let f=da.dot(ga),p=fa.dot(ga);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(fa,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return pa.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(pa,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(da,a).addScaledVector(fa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},xa=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ca.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ca.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ca.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Ca):Ca.fromBufferAttribute(r,t),Ca.applyMatrix4(e.matrixWorld),this.expandByPoint(Ca);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),wa.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),wa.copy(e.boundingBox)),wa.applyMatrix4(e.matrixWorld),this.union(wa)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ca),Ca.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(io),ao.subVectors(this.max,io),Ta.subVectors(e.a,io),Ea.subVectors(e.b,io),eo.subVectors(e.c,io),to.subVectors(Ea,Ta),no.subVectors(eo,Ea),ro.subVectors(Ta,eo);let t=[0,-to.z,to.y,0,-no.z,no.y,0,-ro.z,ro.y,to.z,0,-to.x,no.z,0,-no.x,ro.z,0,-ro.x,-to.y,to.x,0,-no.y,no.x,0,-ro.y,ro.x,0];return!co(t,Ta,Ea,eo,ao)||(t=[1,0,0,0,1,0,0,0,1],!co(t,Ta,Ea,eo,ao))?!1:(oo.crossVectors(to,no),t=[oo.x,oo.y,oo.z],co(t,Ta,Ea,eo,ao))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ca).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ca).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Sa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Sa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Sa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Sa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Sa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Sa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Sa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Sa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Sa)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Sa=[new V,new V,new V,new V,new V,new V,new V,new V],Ca=new V,wa=new xa,Ta=new V,Ea=new V,eo=new V,to=new V,no=new V,ro=new V,io=new V,ao=new V,oo=new V,so=new V;function co(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){so.fromArray(e,a);let o=i.x*Math.abs(so.x)+i.y*Math.abs(so.y)+i.z*Math.abs(so.z),s=t.dot(so),c=n.dot(so),l=r.dot(so);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var lo=new V,uo=new B,fo=0,po=class extends vn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:fo++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=ln,this.updateRanges=[],this.gpuType=ee,this.version=0,this._normalizationScale=e===void 0?void 0:Tn(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)uo.fromBufferAttribute(this,t),uo.applyMatrix3(e),this.setXY(t,uo.x,uo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)lo.fromBufferAttribute(this,t),lo.applyMatrix3(e),this.setXYZ(t,lo.x,lo.y,lo.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)lo.fromBufferAttribute(this,t),lo.applyMatrix4(e),this.setXYZ(t,lo.x,lo.y,lo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)lo.fromBufferAttribute(this,t),lo.applyNormalMatrix(e),this.setXYZ(t,lo.x,lo.y,lo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)lo.fromBufferAttribute(this,t),lo.transformDirection(e),this.setXYZ(t,lo.x,lo.y,lo.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?En(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?er(e,this.array):Math.round(e*t)}},mo=class extends po{constructor(e,t,n){super(new Uint16Array(e),t,n)}},ho=class extends po{constructor(e,t,n){super(new Uint32Array(e),t,n)}},go=class extends po{constructor(e,t,n){super(new Float32Array(e),t,n)}},_o=new xa,vo=new V,yo=new V,bo=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?_o.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;vo.subVectors(e,this.center);let t=vo.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(vo,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(yo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(vo.copy(e.center).add(yo)),this.expandByPoint(vo.copy(e.center).sub(yo)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},xo=0,So=new Cr,Co=new Ci,wo=new V,To=new xa,Eo=new xa,es=new V,ts=class e extends vn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xo++}),this.uuid=Sn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?ho:mo)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new H().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return So.makeRotationFromQuaternion(e),this.applyMatrix4(So),this}rotateX(e){return So.makeRotationX(e),this.applyMatrix4(So),this}rotateY(e){return So.makeRotationY(e),this.applyMatrix4(So),this}rotateZ(e){return So.makeRotationZ(e),this.applyMatrix4(So),this}translate(e,t,n){return So.makeTranslation(e,t,n),this.applyMatrix4(So),this}scale(e,t,n){return So.makeScale(e,t,n),this.applyMatrix4(So),this}lookAt(e){return Co.lookAt(e),Co.updateMatrix(),this.applyMatrix4(Co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(wo).negate(),this.translate(wo.x,wo.y,wo.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new go(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&R(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xa);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];To.setFromBufferAttribute(n),this.morphTargetsRelative?(es.addVectors(this.boundingBox.min,To.min),this.boundingBox.expandByPoint(es),es.addVectors(this.boundingBox.max,To.max),this.boundingBox.expandByPoint(es)):(this.boundingBox.expandByPoint(To.min),this.boundingBox.expandByPoint(To.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&z(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new bo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new V,1/0);else if(e){let n=this.boundingSphere.center;if(To.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Eo.setFromBufferAttribute(n),this.morphTargetsRelative?(es.addVectors(To.min,Eo.min),To.expandByPoint(es),es.addVectors(To.max,Eo.max),To.expandByPoint(es)):(To.expandByPoint(Eo.min),To.expandByPoint(Eo.max))}To.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)es.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(es));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)es.fromBufferAttribute(a,t),o&&(wo.fromBufferAttribute(e,t),es.add(wo)),r=Math.max(r,n.distanceToSquared(es))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&z(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){z(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new po(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new V,s[e]=new V;let l=new V,u=new V,d=new V,f=new B,p=new B,m=new B,h=new V,g=new V;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new V,b=new V,x=new V,S=new V;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new po(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new V,i=new V,a=new V,o=new V,s=new V,c=new V,l=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)es.fromBufferAttribute(e,t),es.normalize(),e.setXYZ(t,es.x,es.y,es.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new po(a,r,i)}if(this.index===null)return R(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ns=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=ln,this.updateRanges=[],this.version=0,this.uuid=Sn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=rs(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=rs(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function rs(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=Sn()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var is=new V,as=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:Tn(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)is.fromBufferAttribute(this,t),is.applyMatrix4(e),this.setXYZ(t,is.x,is.y,is.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)is.fromBufferAttribute(this,t),is.applyNormalMatrix(e),this.setXYZ(t,is.x,is.y,is.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)is.fromBufferAttribute(this,t),is.transformDirection(e),this.setXYZ(t,is.x,is.y,is.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){mn(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new po(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){mn(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?En(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?er(e,this.data.array):Math.round(e*t)}},os=new V,ss=new V,cs=new H,ls=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=os.subVectors(n,t).cross(ss.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(os),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||cs.getNormalMatrix(e),r=this.coplanarPoint(os).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},us=0,ds=class extends vn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:us++}),this.uuid=Sn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new U(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cn,this.stencilZFail=cn,this.stencilZPass=cn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){R(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new U().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new ls().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new B().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new B().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},fs=class extends ds{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ps,ms=new V,hs=new V,gs=new V,_s=new B,vs=new B,ys=new Cr,bs=new V,xs=new V,Ss=new V,Cs=new B,ws=new B,Ts=new B,Es=class extends Ci{constructor(e=new fs){if(super(),this.isSprite=!0,this.type=`Sprite`,ps===void 0){ps=new ts;let e=new ns(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);ps.setIndex([0,1,2,0,2,3]),ps.setAttribute(`position`,new as(e,3,0,!1)),ps.setAttribute(`uv`,new as(e,2,3,!1))}this.geometry=ps,this.material=e,this.center=new B(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&z(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),hs.setFromMatrixScale(this.matrixWorld),ys.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),gs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&hs.multiplyScalar(-gs.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ec(bs.set(-.5,-.5,0),gs,a,hs,r,i),ec(xs.set(.5,-.5,0),gs,a,hs,r,i),ec(Ss.set(.5,.5,0),gs,a,hs,r,i),Cs.set(0,0),ws.set(1,0),Ts.set(1,1);let o=e.ray.intersectTriangle(bs,xs,Ss,!1,ms);if(o===null&&(ec(xs.set(-.5,.5,0),gs,a,hs,r,i),ws.set(0,1),(o=e.ray.intersectTriangle(bs,Ss,xs,!1,ms))===null))return;let s=e.ray.origin.distanceTo(ms);s<e.near||s>e.far||t.push({distance:s,point:ms.clone(),uv:ba.getInterpolation(ms,bs,xs,Ss,Cs,ws,Ts,new B),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ec(e,t,n,r,i,a){_s.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?vs.copy(_s):(vs.x=a*_s.x-i*_s.y,vs.y=i*_s.x+a*_s.y),e.copy(t),e.x+=vs.x,e.y+=vs.y,e.applyMatrix4(ys)}var tc=new V,nc=new V,rc=new V,ic=new V,r=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,tc)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=tc.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(tc.copy(this.origin).addScaledVector(this.direction,t),tc.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){nc.copy(e).add(t).multiplyScalar(.5),rc.copy(t).sub(e).normalize(),ic.copy(this.origin).sub(nc);let i=e.distanceTo(t)*.5,a=-this.direction.dot(rc),o=ic.dot(this.direction),s=-ic.dot(rc),c=ic.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(nc).addScaledVector(rc,d),f}intersectSphere(e,t){if(e.radius<0)return null;tc.subVectors(e.center,this.origin);let n=tc.dot(this.direction),r=tc.dot(tc)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,tc)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let ee=S/w,te=C/w,ne=1/w,re=T-ee*D,ie=E-te*D,ae=O-ee*A,oe=k-te*A,se=j-ee*N,ce=M-te*N,P=se*oe-ce*ae,le=re*ce-ie*se,ue=ae*ie-oe*re;if(r){if(P<0||le<0||ue<0)return null}else if((P<0||le<0||ue<0)&&(P>0||le>0||ue>0))return null;let de=P+le+ue;if(de===0)return null;let fe=ne*(P*D+le*A+ue*N);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},oc=class extends ds{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new oi,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},sc=new Cr,cc=new r,lc=new bo,uc=new V,dc=new V,fc=new V,pc=new V,mc=new V,hc=new V,gc=new V,_c=new V,vc=class extends Ci{constructor(e=new ts,t=new oc){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){hc.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(mc.fromBufferAttribute(s,e),a?hc.addScaledVector(mc,r):hc.addScaledVector(mc.sub(t),r))}t.add(hc)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),lc.copy(n.boundingSphere),lc.applyMatrix4(i),cc.copy(e.ray).recast(e.near),lc.containsPoint(cc.origin)===!1&&(cc.intersectSphere(lc,uc)===null||cc.origin.distanceToSquared(uc)>(e.far-e.near)**2)||(sc.copy(i).invert(),cc.copy(e.ray).applyMatrix4(sc),(n.boundingBox===null||cc.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,cc)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=yc(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=yc(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=yc(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=yc(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function yc(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,dc),e.getVertexPosition(c,fc),e.getVertexPosition(l,pc);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;_c.copy(s),_c.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(_c);return c<n.near||c>n.far?null:{distance:c,point:_c.clone(),object:e}}(e,t,n,r,dc,fc,pc,gc);if(u){let e=new V;ba.getBarycoord(gc,dc,fc,pc,e),i&&(u.uv=ba.getInterpolatedAttribute(i,s,c,l,e,new B)),a&&(u.uv1=ba.getInterpolatedAttribute(a,s,c,l,e,new B)),o&&(u.normal=ba.getInterpolatedAttribute(o,s,c,l,e,new V),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new V,materialIndex:0};ba.getNormal(dc,fc,pc,t.normal),u.face=t,u.barycoord=e}return u}var bc=class extends _r{constructor(e=null,t=1,n=1,r,i,a,o,s,c=S,l=S,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xc=class extends po{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Sc=new Cr,Cc=new Cr,wc=[],Tc=new xa,Ec=new Cr,el=new vc,tl=new bo,nl=class extends vc{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new xc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ec)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new xa),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Sc),Tc.copy(e.boundingBox).applyMatrix4(Sc),this.boundingBox.union(Tc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new bo),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Sc),tl.copy(e.boundingSphere).applyMatrix4(Sc),this.boundingSphere.union(tl)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(el.geometry=this.geometry,el.material=this.material,el.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),tl.copy(this.boundingSphere),tl.applyMatrix4(n),e.ray.intersectsSphere(tl)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Sc),Cc.multiplyMatrices(n,Sc),el.matrixWorld=Cc,el.raycast(e,wc);for(let e=0,n=wc.length;e<n;e++){let n=wc[e];n.instanceId=i,n.object=this,t.push(n)}wc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new xc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new bc(new Float32Array(r*this.count),r,this.count,de,ee));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},rl=new bo,il=new B(.5,.5),al=new V,ol=class{constructor(e=new ls,t=new ls,n=new ls,r=new ls,i=new ls,a=new ls){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=dn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),rl.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),rl.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(rl)}intersectsSprite(e){return rl.center.set(0,0,0),rl.radius=.7071067811865476+il.distanceTo(e.center),rl.applyMatrix4(e.matrixWorld),this.intersectsSphere(rl)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(al.x=r.normal.x>0?e.max.x:e.min.x,al.y=r.normal.y>0?e.max.y:e.min.y,al.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(al)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},sl=new Cr,cl=class e{constructor(){this.coordinateSystem=dn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];sl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new ol),n[e].setFromProjectionMatrix(sl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new ol),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},ll=class extends ds{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ul=new V,dl=new V,fl=new Cr,pl=new r,ml=new bo,hl=new V,gl=new V,_l=class extends Ci{constructor(e=new ts,t=new ll){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)ul.fromBufferAttribute(t,e-1),dl.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=ul.distanceTo(dl);e.setAttribute(`lineDistance`,new go(n,1))}else R(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ml.copy(n.boundingSphere),ml.applyMatrix4(r),ml.radius+=i,e.ray.intersectsSphere(ml)===!1)return;fl.copy(r).invert(),pl.copy(e.ray).applyMatrix4(fl);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=vl(this,e,pl,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=vl(this,e,pl,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=vl(this,e,pl,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=vl(this,e,pl,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function vl(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(ul.fromBufferAttribute(s,i),dl.fromBufferAttribute(s,a),n.distanceSqToSegment(ul,dl,hl,gl)>r)return;hl.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(hl);if(!(c<t.near||c>t.far))return{distance:c,point:gl.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var yl=new V,bl=new V,xl=class extends _l{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)yl.fromBufferAttribute(t,e),bl.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+yl.distanceTo(bl);e.setAttribute(`lineDistance`,new go(n,1))}else R(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Sl=class extends ds{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Cl=new Cr,wl=new r,Tl=new bo,El=new V,eu=class extends Ci{constructor(e=new ts,t=new Sl){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Tl.copy(n.boundingSphere),Tl.applyMatrix4(r),Tl.radius+=i,e.ray.intersectsSphere(Tl)===!1)return;Cl.copy(r).invert(),wl.copy(e.ray).applyMatrix4(Cl);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);El.fromBufferAttribute(l,n),tu(El,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)El.fromBufferAttribute(l,a),tu(El,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function tu(e,t,n,r,i,a,o){let s=wl.distanceSqToPoint(e);if(s<n){let n=new V;wl.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var nu=class extends _r{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ru=class extends _r{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},iu=class extends _r{constructor(e,t,n=N,r,i,a,o=S,s=S,c,l=le,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new pr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},au=class extends iu{constructor(e,t=N,n=301,r,i,a=S,o=S,s,c=le){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ou=class extends _r{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},su=class e extends ts{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new go(c,3)),this.setAttribute(`normal`,new go(l,3)),this.setAttribute(`uv`,new go(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new V;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},cu=class e extends ts{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new V,l=new B;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new go(a,3)),this.setAttribute(`normal`,new go(o,3)),this.setAttribute(`uv`,new go(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},lu=class e extends ts{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new V,_=new V,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new go(u,3)),this.setAttribute(`normal`,new go(d,3)),this.setAttribute(`uv`,new go(f,2));function _(n){let i=p,a=new B,m=new V,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},uu=class e extends lu{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},du=class e extends ts{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new V,r=new V,i=new V;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new V;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new V;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new V,t=new V,n=new V,r=new V,o=new B,s=new B,c=new B;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new go(i,3)),this.setAttribute(`normal`,new go(i.slice(),3)),this.setAttribute(`uv`,new go(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},fu=class e extends du{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},pu=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){R(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new B:new V);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new V,r=[],i=[],a=[],o=new V,s=new Cr;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new V)}i[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(Cn(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(Cn(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},mu=class extends pu{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new B){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},hu=class extends mu{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function gu(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var _u=new V,vu=new V,yu=new gu,bu=new gu,xu=new gu,Su=class extends pu{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new V){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(vu.subVectors(n[0],n[1]).add(n[0]),s=vu);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(_u.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=_u),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),yu.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),bu.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),xu.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(yu.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),bu.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),xu.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(yu.calc(o),bu.calc(o),xu.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Cu(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function wu(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function Tu(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var Eu=class extends pu{constructor(e=new B,t=new B,n=new B,r=new B){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new B){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(Tu(e,n.x,r.x,i.x,a.x),Tu(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ed=class extends pu{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(Tu(e,n.x,r.x,i.x,a.x),Tu(e,n.y,r.y,i.y,a.y),Tu(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},td=class extends pu{constructor(e=new B,t=new B){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new B){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},nd=class extends pu{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new V){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},rd=class extends pu{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=this.v0,r=this.v1,i=this.v2;return t.set(wu(e,n.x,r.x,i.x),wu(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},id=class extends pu{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2;return t.set(wu(e,n.x,r.x,i.x),wu(e,n.y,r.y,i.y),wu(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ad=Object.freeze({__proto__:null,ArcCurve:hu,CatmullRomCurve3:Su,CubicBezierCurve:Eu,CubicBezierCurve3:ed,EllipseCurve:mu,LineCurve:td,LineCurve3:nd,QuadraticBezierCurve:rd,QuadraticBezierCurve3:id,SplineCurve:class extends pu{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new B){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(Cu(a,o.x,s.x,c.x,l.x),Cu(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new B().fromArray(n))}return this}}}),od=class e extends du{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},sd=class e extends ts{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new go(p,3)),this.setAttribute(`normal`,new go(m,3)),this.setAttribute(`uv`,new go(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},W=class e extends ts{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new V,d=new V,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new go(p,3)),this.setAttribute(`normal`,new go(m,3)),this.setAttribute(`uv`,new go(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},cd=class e extends ts{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new V,f=new V,p=new V;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new go(c,3)),this.setAttribute(`normal`,new go(l,3)),this.setAttribute(`uv`,new go(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},ld=class e extends ts{constructor(e=new id(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new V,s=new V,c=new B,l=new V,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new go(u,3)),this.setAttribute(`normal`,new go(d,3)),this.setAttribute(`uv`,new go(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new ad[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function ud(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(fd(i))i.isRenderTargetTexture?(R(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(fd(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function dd(e){let t={};for(let n=0;n<e.length;n++){let r=ud(e[n]);for(let e in r)t[e]=r[e]}return t}function fd(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function pd(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:sr.workingColorSpace}var md={clone:ud,merge:dd},hd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,gd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_d=class extends ds{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=hd,this.fragmentShader=gd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ud(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new U().setHex(r.value);break;case`v2`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new vr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Cr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},vd=class extends _d{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},yd=class extends ds{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new U(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new oi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},bd=class extends ds{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=nn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},xd=class extends ds{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Sd(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Cd(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var wd=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Td=class extends wd{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Et,endingEnd:Et}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case en:i=e,o=2*t-n;break;case tn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case en:a=e,s=2*n-t;break;case tn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Ed=class extends wd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ef=class extends wd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},tf=class extends wd{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=af(n,t,g,y,r);i[p]=nf(x,o,_,b,m)}return i}};function nf(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function rf(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function af(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=nf(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=rf(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var of=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Sd(t,this.TimeBufferType),this.values=Sd(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Sd(e.times,Array),values:Sd(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Cd(e.settings)&&(n.settings={inTangents:Sd(e.settings.inTangents,Array),outTangents:Sd(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ef(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ed(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Td(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new tf(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case St:t=this.InterpolantFactoryMethodDiscrete;break;case Ct:t=this.InterpolantFactoryMethodLinear;break;case wt:t=this.InterpolantFactoryMethodSmooth;break;case Tt:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return R(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return St;case this.InterpolantFactoryMethodLinear:return Ct;case this.InterpolantFactoryMethodSmooth:return wt;case this.InterpolantFactoryMethodBezier:return Tt}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Cd(this.settings)&&(sf(this.settings.inTangents,e),sf(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Cd(this.settings)&&(cf(this.settings.inTangents,e),cf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(z(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(z(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){z(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){z(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){z(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===wt,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Cd(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function sf(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function cf(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}of.prototype.ValueTypeName=``,of.prototype.TimeBufferType=Float32Array,of.prototype.ValueBufferType=Float32Array,of.prototype.DefaultInterpolation=Ct;var lf=class extends of{constructor(e,t,n){super(e,t,n)}};lf.prototype.ValueTypeName=`bool`,lf.prototype.ValueBufferType=Array,lf.prototype.DefaultInterpolation=St,lf.prototype.InterpolantFactoryMethodLinear=void 0,lf.prototype.InterpolantFactoryMethodSmooth=void 0;var uf=class extends of{constructor(e,t,n,r){super(e,t,n,r)}};uf.prototype.ValueTypeName=`color`;var df=class extends of{constructor(e,t,n,r){super(e,t,n,r)}};df.prototype.ValueTypeName=`number`;var ff=class extends wd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)tr.slerpFlat(i,0,a,c-o,a,c,s);return i}},pf=class extends of{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new ff(this.times,this.values,this.getValueSize(),e)}};pf.prototype.ValueTypeName=`quaternion`,pf.prototype.InterpolantFactoryMethodSmooth=void 0;var mf=class extends of{constructor(e,t,n){super(e,t,n)}};mf.prototype.ValueTypeName=`string`,mf.prototype.ValueBufferType=Array,mf.prototype.DefaultInterpolation=St,mf.prototype.InterpolantFactoryMethodLinear=void 0,mf.prototype.InterpolantFactoryMethodSmooth=void 0;var hf=class extends of{constructor(e,t,n,r){super(e,t,n,r)}};hf.prototype.ValueTypeName=`vector`;var gf=class extends Ci{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new U(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},_f=class extends gf{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Ci.DEFAULT_UP),this.updateMatrix(),this.groundColor=new U(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},vf=new Cr,yf=new V,bf=new V,xf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new B(512,512),this.mapType=O,this.map=null,this.mapPass=null,this.matrix=new Cr,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ol,this._frameExtents=new B(1,1),this._viewportCount=1,this._viewports=[new vr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;yf.setFromMatrixPosition(e.matrixWorld),t.position.copy(yf),bf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(bf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){vf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(vf,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(vf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Sf=new V,Cf=new tr,wf=new V,Tf=class extends Ci{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Cr,this.projectionMatrix=new Cr,this.projectionMatrixInverse=new Cr,this.coordinateSystem=dn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Sf,Cf,wf),wf.x===1&&wf.y===1&&wf.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Sf,Cf,wf.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Sf,Cf,wf),wf.x===1&&wf.y===1&&wf.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Sf,Cf,wf.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ef=new V,ep=new B,tp=new B,np=class extends Tf{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=xn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(bn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return xn*2*Math.atan(Math.tan(bn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ef.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ef.x,Ef.y).multiplyScalar(-e/Ef.z),Ef.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ef.x,Ef.y).multiplyScalar(-e/Ef.z)}getViewSize(e,t){return this.getViewBounds(e,ep,tp),t.subVectors(tp,ep)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(bn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},rp=class extends Tf{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ip=class extends xf{constructor(){super(new rp(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ap=class extends gf{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Ci.DEFAULT_UP),this.updateMatrix(),this.target=new Ci,this.shadow=new ip}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},op=-90,sp=1,cp=class extends Ci{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new np(op,sp,e,t);r.layers=this.layers,this.add(r);let i=new np(op,sp,e,t);i.layers=this.layers,this.add(i);let a=new np(op,sp,e,t);a.layers=this.layers,this.add(a);let o=new np(op,sp,e,t);o.layers=this.layers,this.add(o);let s=new np(op,sp,e,t);s.layers=this.layers,this.add(s);let c=new np(op,sp,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},lp=class extends np{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},up=RegExp(`[\\[\\]\\.:\\/]`,`g`),dp=`[^\\[\\]\\.:\\/]`,fp=`((?:WC+[\\/:])*)`.replace(`WC`,dp),pp=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,dp),mp=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,dp),hp=RegExp(`^`+fp+`([^\\[\\]:\\/]+)?`+pp+mp+`$`),gp=[`material`,`materials`,`bones`,`map`],_p=class{constructor(e,t,n){let r=n||vp.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},vp=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(up,``)}static parseTrackName(e){let t=hp.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);gp.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){R(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){z(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){z(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){z(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){z(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){z(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){z(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};function yp(e,t,n,r){let i=function(e){switch(e){case O:case k:return{byteLength:1,components:1};case j:case A:case te:return{byteLength:2,components:1};case ne:case re:return{byteLength:2,components:4};case N:case M:case ee:return{byteLength:4,components:1};case ae:case oe:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case se:return e*t;case de:case fe:return e*t/i.components*i.byteLength;case pe:case me:return e*t*2/i.components*i.byteLength;case ce:return e*t*3/i.components*i.byteLength;case P:case he:return e*t*4/i.components*i.byteLength;case ge:case _e:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ve:case ye:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case xe:case Ce:return Math.max(e,16)*Math.max(t,8)/4;case be:case Se:return Math.max(e,8)*Math.max(t,8)/2;case we:case Te:case et:case tt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Ee:case nt:case rt:case it:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case at:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case ot:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case st:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ct:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case lt:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case ut:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case F:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case dt:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ft:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case pt:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case I:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case mt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case L:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case ht:case gt:case _t:return Math.ceil(e/4)*Math.ceil(t/4)*16;case vt:case yt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case bt:case xt:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}vp.Composite=_p,vp.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},vp.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},vp.prototype.GetterByBindingType=[vp.prototype._getValue_direct,vp.prototype._getValue_array,vp.prototype._getValue_arrayElement,vp.prototype._getValue_toArray],vp.prototype.SetterByBindingTypeAndVersioning=[[vp.prototype._setValue_direct,vp.prototype._setValue_direct_setNeedsUpdate,vp.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[vp.prototype._setValue_array,vp.prototype._setValue_array_setNeedsUpdate,vp.prototype._setValue_array_setMatrixWorldNeedsUpdate],[vp.prototype._setValue_arrayElement,vp.prototype._setValue_arrayElement_setNeedsUpdate,vp.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[vp.prototype._setValue_fromArray,vp.prototype._setValue_fromArray_setNeedsUpdate,vp.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?R(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function bp(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function xp(e){let t=new WeakMap;return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(n,r){if(n.isInterleavedBufferAttribute&&(n=n.data),n.isGLBufferAttribute){let e=t.get(n);(!e||e.version<n.version)&&t.set(n,{buffer:n.buffer,type:n.type,bytesPerElement:n.elementSize,version:n.version});return}let i=t.get(n);if(i===void 0)t.set(n,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(n,r));else if(i.version<n.version){if(i.size!==n.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()})(i.buffer,n,r),i.version=n.version}}}}var G={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},K={common:{diffuse:{value:new U(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new H}},envmap:{envMap:{value:null},envMapRotation:{value:new H},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new H}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new H}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new H},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new H},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new H},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new H}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new H}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new H}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new U(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0},uvTransform:{value:new H}},sprite:{diffuse:{value:new U(0xffffff)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}}},Sp={basic:{uniforms:dd([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.fog]),vertexShader:G.meshbasic_vert,fragmentShader:G.meshbasic_frag},lambert:{uniforms:dd([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new U(0)},envMapIntensity:{value:1}}]),vertexShader:G.meshlambert_vert,fragmentShader:G.meshlambert_frag},phong:{uniforms:dd([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:G.meshphong_vert,fragmentShader:G.meshphong_frag},standard:{uniforms:dd([K.common,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.roughnessmap,K.metalnessmap,K.fog,K.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:G.meshphysical_vert,fragmentShader:G.meshphysical_frag},toon:{uniforms:dd([K.common,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.gradientmap,K.fog,K.lights,{emissive:{value:new U(0)}}]),vertexShader:G.meshtoon_vert,fragmentShader:G.meshtoon_frag},matcap:{uniforms:dd([K.common,K.bumpmap,K.normalmap,K.displacementmap,K.fog,{matcap:{value:null}}]),vertexShader:G.meshmatcap_vert,fragmentShader:G.meshmatcap_frag},points:{uniforms:dd([K.points,K.fog]),vertexShader:G.points_vert,fragmentShader:G.points_frag},dashed:{uniforms:dd([K.common,K.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:G.linedashed_vert,fragmentShader:G.linedashed_frag},depth:{uniforms:dd([K.common,K.displacementmap]),vertexShader:G.depth_vert,fragmentShader:G.depth_frag},normal:{uniforms:dd([K.common,K.bumpmap,K.normalmap,K.displacementmap,{opacity:{value:1}}]),vertexShader:G.meshnormal_vert,fragmentShader:G.meshnormal_frag},sprite:{uniforms:dd([K.sprite,K.fog]),vertexShader:G.sprite_vert,fragmentShader:G.sprite_frag},background:{uniforms:{uvTransform:{value:new H},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:G.background_vert,fragmentShader:G.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new H}},vertexShader:G.backgroundCube_vert,fragmentShader:G.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:G.cube_vert,fragmentShader:G.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:G.equirect_vert,fragmentShader:G.equirect_frag},distance:{uniforms:dd([K.common,K.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:G.distance_vert,fragmentShader:G.distance_frag},shadow:{uniforms:dd([K.lights,K.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:G.shadow_vert,fragmentShader:G.shadow_frag}};Sp.physical={uniforms:dd([Sp.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new H},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new H},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new H},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new H},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new H},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new H},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new H},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new H},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new H},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new H},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new H},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new H},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new H}}]),vertexShader:G.meshphysical_vert,fragmentShader:G.meshphysical_frag};var Cp={r:0,b:0,g:0},wp=new Cr,Tp=new H;Tp.set(-1,0,0,0,1,0,0,0,1);function Ep(e,t,n,r,i,a){let o=new U(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(Cp,pd(e)),n.buffers.color.setClear(Cp.r,Cp.g,Cp.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new vc(new su(1,1,1),new _d({name:`BackgroundCubeMaterial`,uniforms:ud(Sp.backgroundCube.uniforms),vertexShader:Sp.backgroundCube.vertexShader,fragmentShader:Sp.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(wp.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Tp),l.material.toneMapped=sr.getTransfer(i.colorSpace)!==sn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new vc(new sd(2,2),new _d({name:`BackgroundMaterial`,uniforms:ud(Sp.background.uniforms),vertexShader:Sp.background.vertexShader,fragmentShader:Sp.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=sr.getTransfer(i.colorSpace)!==sn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function em(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function tm(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function nm(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(R(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&R(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&R(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function rm(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ls,s=new H,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var im=class extends br{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new nu(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new su(5,5,5),i=new _d({name:`CubemapFromEquirect`,uniforms:ud(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new vc(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=T),new cp(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},am=256,om=3,sm=20,cm=256,lm=16,um=3,dm=new V,fm=new U,pm=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new cp(1,10,null),this._boxMesh=new vc(new su(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=dm}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(fm));let h=new cp(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_m(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(am,function(e){return 2**Math.floor(Math.log(e)/Math.LN2)}(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?am:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=mm(e,!1,!1),n=Math.log2(e)-om;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=mm(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=_m()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=gm()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=hm(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${cm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=hm(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:lm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/lm);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-um)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(cm*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=hm(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${sm}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function mm(e,t,n){return new im(e,{minFilter:D,generateMipmaps:t,type:te,colorSpace:an,depthBuffer:n})}function hm(e,t,n){return new _d({name:e,uniforms:t,vertexShader:G.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function gm(){return hm(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function _m(){return hm(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function vm(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new pm(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new pm(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new im(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function ym(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&gn(`WebGLRenderer: `+e+` extension not supported.`),t}}}function bm(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?ho:mo)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function xm(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Sm(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:z(`WebGLInfo: Unknown draw mode:`,r)}}}}function Cm(e,t,n){let r=new WeakMap,i=new vr;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new xr(h,p,m,u);g.type=ee,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new B(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function wm(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var Tm={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Em(e,t,n,r,i,a){let o=new br(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ts;u.setAttribute(`position`,new go([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new go([0,2,0,0,2,0],2));let d=new vd({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new vc(u,d),p=new rp(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new br(t,n,{type:te,depthBuffer:!1,stencilBuffer:!1}),c=new br(t,n,{type:te,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new iu(t,n),a===!0&&(l.format=ue,l.type=ie)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},sr.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Tm[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var eh=new _r,th=new iu(1,1),nh=new au(1),rh=new xr,ih=new n,ah=new nu,oh=[],sh=[],ch=new Float32Array(16),lh=new Float32Array(9),uh=new Float32Array(4);function dh(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=oh[i];if(a===void 0&&(a=new Float32Array(i),oh[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function fh(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ph(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function mh(e,t){let n=sh[t];n===void 0&&(n=new Int32Array(t),sh[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function hh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function gh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fh(n,t))return;e.uniform2fv(this.addr,t),ph(n,t)}}function _h(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(fh(n,t))return;e.uniform3fv(this.addr,t),ph(n,t)}}function vh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fh(n,t))return;e.uniform4fv(this.addr,t),ph(n,t)}}function yh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fh(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ph(n,t)}else{if(fh(n,r))return;uh.set(r),e.uniformMatrix2fv(this.addr,!1,uh),ph(n,r)}}function bh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fh(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ph(n,t)}else{if(fh(n,r))return;lh.set(r),e.uniformMatrix3fv(this.addr,!1,lh),ph(n,r)}}function xh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fh(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ph(n,t)}else{if(fh(n,r))return;ch.set(r),e.uniformMatrix4fv(this.addr,!1,ch),ph(n,r)}}function Sh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Ch(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fh(n,t))return;e.uniform2iv(this.addr,t),ph(n,t)}}function wh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(fh(n,t))return;e.uniform3iv(this.addr,t),ph(n,t)}}function Th(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fh(n,t))return;e.uniform4iv(this.addr,t),ph(n,t)}}function Eh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function eg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fh(n,t))return;e.uniform2uiv(this.addr,t),ph(n,t)}}function tg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(fh(n,t))return;e.uniform3uiv(this.addr,t),ph(n,t)}}function ng(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fh(n,t))return;e.uniform4uiv(this.addr,t),ph(n,t)}}function rg(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function ig(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?rg(th):eh,n.setTexture2D(t||a,i)}function ag(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||ih,i)}function og(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?rg(nh):ah,n.setTextureCube(t||a,i)}function sg(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||rh,i)}function cg(e,t){e.uniform1fv(this.addr,t)}function lg(e,t){let n=dh(t,this.size,2);e.uniform2fv(this.addr,n)}function ug(e,t){let n=dh(t,this.size,3);e.uniform3fv(this.addr,n)}function dg(e,t){let n=dh(t,this.size,4);e.uniform4fv(this.addr,n)}function fg(e,t){let n=dh(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function pg(e,t){let n=dh(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function mg(e,t){let n=dh(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function hg(e,t){e.uniform1iv(this.addr,t)}function gg(e,t){e.uniform2iv(this.addr,t)}function _g(e,t){e.uniform3iv(this.addr,t)}function vg(e,t){e.uniform4iv(this.addr,t)}function yg(e,t){e.uniform1uiv(this.addr,t)}function bg(e,t){e.uniform2uiv(this.addr,t)}function xg(e,t){e.uniform3uiv(this.addr,t)}function Sg(e,t){e.uniform4uiv(this.addr,t)}function Cg(e,t,n){let r=this.cache,i=t.length,a=mh(n,i),o;fh(r,a)||(e.uniform1iv(this.addr,a),ph(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?rg(th):eh;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function wg(e,t,n){let r=this.cache,i=t.length,a=mh(n,i);fh(r,a)||(e.uniform1iv(this.addr,a),ph(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||ih,a[e])}function Tg(e,t,n){let r=this.cache,i=t.length,a=mh(n,i),o;fh(r,a)||(e.uniform1iv(this.addr,a),ph(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?rg(nh):ah;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Eg(e,t,n){let r=this.cache,i=t.length,a=mh(n,i);fh(r,a)||(e.uniform1iv(this.addr,a),ph(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||rh,a[e])}var e_=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return hh;case 35664:return gh;case 35665:return _h;case 35666:return vh;case 35674:return yh;case 35675:return bh;case 35676:return xh;case 5124:case 35670:return Sh;case 35667:case 35671:return Ch;case 35668:case 35672:return wh;case 35669:case 35673:return Th;case 5125:return Eh;case 36294:return eg;case 36295:return tg;case 36296:return ng;case 35678:case 36198:case 36298:case 36306:case 35682:return ig;case 35679:case 36299:case 36307:return ag;case 35680:case 36300:case 36308:case 36293:return og;case 36289:case 36303:case 36311:case 36292:return sg}}(t.type)}},t_=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return cg;case 35664:return lg;case 35665:return ug;case 35666:return dg;case 35674:return fg;case 35675:return pg;case 35676:return mg;case 5124:case 35670:return hg;case 35667:case 35671:return gg;case 35668:case 35672:return _g;case 35669:case 35673:return vg;case 5125:return yg;case 36294:return bg;case 36295:return xg;case 36296:return Sg;case 35678:case 36198:case 36298:case 36306:case 35682:return Cg;case 35679:case 36299:case 36307:return wg;case 35680:case 36300:case 36308:case 36293:return Tg;case 36289:case 36303:case 36311:case 36292:return Eg}}(t.type)}},n_=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},r_=/(\w+)(\])?(\[|\.)?/g;function i_(e,t){e.seq.push(t),e.map[t.id]=t}function a_(e,t,n){let r=e.name,i=r.length;for(r_.lastIndex=0;;){let a=r_.exec(r),o=r_.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){i_(n,l===void 0?new e_(s,e,t):new t_(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new n_(s),i_(n,e)),n=e}}}var o_=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);a_(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function s_(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var c_=37297,l_=0,u_=new H;function d_(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var f_={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},p_=new V;function m_(e){return e!==``}function h_(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function g_(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var __=/^[ \t]*#include +<([\w\d./]+)>/gm;function v_(e){return e.replace(__,y_)}function y_(e,t){let n=G[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return v_(n)}var b_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function x_(e){return e.replace(b_,S_)}function S_(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function C_(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var w_={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},T_={302:`ENVMAP_MODE_REFRACTION`},E_={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function e1(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return w_[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:T_[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:E_[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(m_).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(m_).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(m_).join(`
`)).length>0&&(g+=`
`)):(h=[C_(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(m_).join(`
`),g=[C_(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:G.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=f_[t];return n===void 0?(R(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,G.colorspace_pars_fragment,function(e,t){let n=function(e){sr._getMatrix(u_,sr.workingColorSpace,e);let t=`mat3( ${u_.elements.map(e=>e.toFixed(4))} )`;switch(sr.getTransfer(e)){case on:return[t,`LinearTransferOETF`];case sn:return[t,`sRGBTransferOETF`];default:return R(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(sr.getLuminanceCoefficients(p_),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${p_.x.toFixed(4)}, ${p_.y.toFixed(4)}, ${p_.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(m_).join(`
`)),o=v_(o),o=h_(o,n),o=g_(o,n),s=v_(s),s=h_(s,n),s=g_(s,n),o=x_(o),s=x_(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=s_(i,i.VERTEX_SHADER,v),x=s_(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=d_(i,b,`vertex`),n=d_(i,x,`fragment`);z(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):R(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new o_(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,c_)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=l_++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var t1=0,n1=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new r1(e),t.set(e,n)),n}},r1=class{constructor(e){this.id=t1++,this.code=e,this.usedTimes=0}};function i1(e,t,n,r,i,a){let o=new si,s=new n1,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&R(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=Sp[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,ee=m.isBatchedMesh===!0,te=!!i.map,ne=!!i.matcap,re=!!x,ie=re&&x.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,P=!!i.displacementMap,le=!!i.emissiveMap,ue=!!i.metalnessMap,de=!!i.roughnessMap,fe=i.anisotropy>0,pe=i.clearcoat>0,me=i.diffuseRoughness>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=fe&&!!i.anisotropyMap,xe=pe&&!!i.clearcoatMap,Se=pe&&!!i.clearcoatNormalMap,Ce=pe&&!!i.clearcoatRoughnessMap,we=me&&!!i.diffuseRoughnessMap,Te=_e&&!!i.iridescenceMap,Ee=_e&&!!i.iridescenceThicknessMap,et=ve&&!!i.sheenColorMap,tt=ve&&!!i.sheenRoughnessMap,nt=!!i.specularMap,rt=!!i.specularColorMap,it=!!i.specularIntensityMap,at=ye&&!!i.transmissionMap,ot=ye&&!!i.thicknessMap,st=!!i.gradientMap,ct=!!i.alphaMap,lt=i.alphaTest>0,ut=!!i.alphaHash,F=!!i.extensions,dt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(dt=e.toneMapping);let ft=ie?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,pt={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:ee,batchingColor:ee&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:sr.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:ne,envMap:re,envMapMode:re&&x.mapping,envMapPMREM:ie,envMapMaxLod:ie?ft.length-1:null,envMapSize:ie?ft[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:P,emissiveMap:le,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ue,roughnessMap:de,anisotropy:fe,anisotropyMap:be,clearcoat:pe,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:me,diffuseRoughnessMap:we,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:Te,iridescenceThicknessMap:Ee,sheen:ve,sheenColorMap:et,sheenRoughnessMap:tt,specularMap:nt,specularColorMap:rt,specularIntensityMap:it,transmission:ye,transmissionMap:at,thicknessMap:ot,gradientMap:st,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ct,alphaTest:lt,alphaHash:ut,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ae&&p(i.aoMap.channel),lightMapUv:oe&&p(i.lightMap.channel),bumpMapUv:se&&p(i.bumpMap.channel),normalMapUv:ce&&p(i.normalMap.channel),displacementMapUv:P&&p(i.displacementMap.channel),emissiveMapUv:le&&p(i.emissiveMap.channel),metalnessMapUv:ue&&p(i.metalnessMap.channel),roughnessMapUv:de&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Te&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:et&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:tt&&p(i.sheenRoughnessMap.channel),specularMapUv:nt&&p(i.specularMap.channel),specularColorMapUv:rt&&p(i.specularColorMap.channel),specularIntensityMapUv:it&&p(i.specularIntensityMap.channel),transmissionMapUv:at&&p(i.transmissionMap.channel),thicknessMapUv:ot&&p(i.thicknessMap.channel),alphaMapUv:ct&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ce||fe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(te||ct),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:dt,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&sr.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:le&&i.emissiveMap.isVideoTexture===!0&&sr.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:F&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(F&&i.extensions.multiDraw===!0||ee)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return pt.vertexUv1s=c.has(1),pt.vertexUv2s=c.has(2),pt.vertexUv3s=c.has(3),c.clear(),pt},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(n.push(t.precision),n.push(t.outputColorSpace),n.push(t.envMapMode),n.push(t.envMapPMREM),n.push(t.envMapMaxLod),n.push(t.envMapSize),n.push(t.mapUv),n.push(t.alphaMapUv),n.push(t.lightMapUv),n.push(t.aoMapUv),n.push(t.bumpMapUv),n.push(t.normalMapUv),n.push(t.displacementMapUv),n.push(t.emissiveMapUv),n.push(t.metalnessMapUv),n.push(t.roughnessMapUv),n.push(t.anisotropyMapUv),n.push(t.clearcoatMapUv),n.push(t.clearcoatNormalMapUv),n.push(t.clearcoatRoughnessMapUv),n.push(t.diffuseRoughnessMapUv),n.push(t.iridescenceMapUv),n.push(t.iridescenceThicknessMapUv),n.push(t.sheenColorMapUv),n.push(t.sheenRoughnessMapUv),n.push(t.specularMapUv),n.push(t.specularColorMapUv),n.push(t.specularIntensityMapUv),n.push(t.transmissionMapUv),n.push(t.thicknessMapUv),n.push(t.combine),n.push(t.fogExp2),n.push(t.sizeAttenuation),n.push(t.morphTargetsCount),n.push(t.numSunLights),n.push(t.numDirLights),n.push(t.numPointLights),n.push(t.numSpotLights),n.push(t.numSpotLightMaps),n.push(t.numHemiLights),n.push(t.numRectAreaLights),n.push(t.numSunLightShadows),n.push(t.numDirLightShadows),n.push(t.numPointLightShadows),n.push(t.numSpotLightShadows),n.push(t.numSpotLightShadowsWithMaps),n.push(t.numLightProbes),n.push(t.numLightProbeGrids),n.push(t.shadowMapType),n.push(t.toneMapping),n.push(t.numClippingPlanes),n.push(t.numClipIntersection),n.push(t.depthPacking),o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),n.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),n.push(o.mask),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=Sp[t];n=md.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new e1(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function a1(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function o1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function s1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function c1(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||o1),r.length>1&&r.sort(t||s1),i.length>1&&i.sort(t||s1)}}}function l1(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new c1,e.set(t,[i])):n>=r.length?(i=new c1,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function u1(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new V,color:new U};break;case`SpotLight`:n={position:new V,direction:new V,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}var d1=0;function f1(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function p1(e){let t=new u1,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new V);let i=new V,a=new Cr,o=new Cr;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(f1);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=K.LTC_FLOAT_1,r.rectAreaLTC2=K.LTC_FLOAT_2):(r.rectAreaLTC1=K.LTC_HALF_1,r.rectAreaLTC2=K.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=d1++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function m1(e){let t=new p1(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function h1(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new m1(e),t.set(n,[a])):r>=i.length?(a=new m1(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var g1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,v1=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],y1=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],b1=new Cr,x1=new V,S1=new V;function C1(e,t,n){let r=new ol,i=new B,a=new B,o=new vr,s=new bd,c=new xd,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new _d({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new B},radius:{value:4}},vertexShader:g1,fragmentShader:_1}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ts;m.setAttribute(`position`,new po(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new vc(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(R(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){R(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){R(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new br(i.x,i.y,{format:pe,type:te,minFilter:T,magFilter:T,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new iu(i.x,i.y,ee),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=le,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=S,d.map.depthTexture.magFilter=S}else l.isPointLight?(d.map=new im(i.x),d.map.depthTexture=new au(i.x,N)):(d.map=new br(i.x,i.y),d.map.depthTexture=new iu(i.x,i.y,N)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=le,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=T,d.map.depthTexture.magFilter=T):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=S,d.map.depthTexture.magFilter=S);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),x1.setFromMatrixPosition(l.matrixWorld),e.position.copy(x1),S1.copy(e.position),S1.add(v1[t]),e.up.copy(y1[t]),e.lookAt(S1),e.updateMatrixWorld(),n.makeTranslation(-x1.x,-x1.y,-x1.z),b1.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(b1,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new br(i.x,i.y,{format:pe,type:te}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function w1(e,t){let n=new function(){let t=!1,n=new vr,r=null,i=new vr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=_n[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new vr().fromArray(te),ie=new vr().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),se(e.DEPTH_TEST),r.setFunc(3),de(!1),fe(1),se(e.CULL_FACE),ue(0);function se(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ce(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let P={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};P[103]=e.MIN,P[104]=e.MAX;let le={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ue(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(ce(e.BLEND),p=!1);else if(p===!1&&(se(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:z(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:z(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:z(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:z(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(P[n],P[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(le[r],le[i],le[o],le[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function de(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function fe(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function pe(t,n,i){t?(se(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):ce(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:se,disable:ce,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ue,setMaterial:function(t,a){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let o=t.side===1;a&&(o=!o),de(o),t.blending===1&&t.transparent===!1?ue(0):ue(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),pe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:de,setCullFace:fe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:pe,setScissorTest:function(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=ee[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},scissor:function(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))},viewport:function(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,ee={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function T1(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new B,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):fn(`canvas`)}function v(e,t,n){let r=1,i=Te(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),R(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&R(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function O(e){return e.generateMipmaps}function k(t){e.generateMipmap(t)}function A(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function j(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];R(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||R(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?on:sr.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function M(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,R(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function N(e,t){return O(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ee(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function te(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function ne(e){ie(e.target)}function re(e){ae(e.target)}function ie(e){e.removeEventListener(`dispose`,ne),te(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&oe(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function ae(t){t.removeEventListener(`dispose`,re),te(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&ie(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function oe(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let se=0;function ce(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)R(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)R(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ge(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function P(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=me(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=sr.getPrimaries(sr.workingColorSpace),r=o.colorSpace===``?null:sr.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=we(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),y=j(o.internalFormat,g,_,o.normalized,o.colorSpace),b=o.isVideoTexture!==!0,x=u.__version===void 0||c===!0,S=l.dataReady,C=N(o,h),w;if(pe(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(y=M(o.format===ue,o.type),x){if(b)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,y,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,h.width,h.height,0,g,_,null)}}else if(f){b&&x&&n.texStorage2D(e.TEXTURE_CUBE_MAP,C,y,h.width,h.height);for(let t=0;t<6;t++){w=m[t].mipmaps;for(let r=0;r<w.length;r++){let i=w[r];o.format===1023?b?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,g,_,i.data):g===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):b?S&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,i.data)}}}else{if(w=o.mipmaps,b&&x){w.length>0&&C++;let t=Te(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,C,y,t.width,t.height)}for(let t=0;t<6;t++)if(p){b?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<w.length;r++){let i=w[r].image[t].image;b?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,y,i.width,i.height,0,g,_,i.data)}}else{b?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,g,_,m[t]);for(let r=0;r<w.length;r++){let i=w[r];b?S&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,y,g,_,i.image[t])}}}O(o)&&o.mipmapsAutoUpdate===!0&&k(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let le={[y]:e.REPEAT,[b]:e.CLAMP_TO_EDGE,[x]:e.MIRRORED_REPEAT},de={[S]:e.NEAREST,[C]:e.NEAREST_MIPMAP_NEAREST,[w]:e.NEAREST_MIPMAP_LINEAR,[T]:e.LINEAR,[E]:e.LINEAR_MIPMAP_NEAREST,[D]:e.LINEAR_MIPMAP_LINEAR},fe={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function pe(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&R(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,le[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,le[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,le[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,de[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,de[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,fe[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function me(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ne),ee(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&oe(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function he(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ge(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=me(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=sr.getPrimaries(sr.workingColorSpace),r=o.colorSpace===``?null:sr.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=we(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=j(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);pe(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,y=f.__version===void 0||l===!0,b=u.dataReady,x=N(o,t);if(o.isDepthTexture)m=M(o.format===ue,o.type),y&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(y&&n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height),b&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=he(n.start,r.width,4),c=he(t.start,r.width,4);n.start<=i+1&&a===c&&he(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(b){if(o.layerUpdates.size>0){let t=yp(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?b&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?b&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,t.width,t.height,t.depth),b){if(o.layerUpdates.size>0){let i=yp(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(y&&n.texStorage3D(e.TEXTURE_3D,x,m,t.width,t.height,t.depth),b&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(y){if(_)n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<x;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&y){let t=Te(g[0]);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(y){let r=Te(t);n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height)}b&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);O(o)&&o.mipmapsAutoUpdate===!0&&k(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function _e(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=j(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Se(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ve(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=M(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Ce(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Se(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Se(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=j(o.internalFormat,c,l,o.normalized,o.colorSpace);Ce(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Se(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Se(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ye(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?P(i.depthTexture,0):ce(i.depthTexture,0);let u=c.__webglTexture,d=Se(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Ce(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function be(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ye(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ye(i.__webglFramebuffer[0],t,0):ye(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ve(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ve(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let xe=[];function Se(e){return Math.min(i.maxSamples,e.samples)}function Ce(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function we(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(sr.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&R(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):z(`WebGLTextures: Unsupported texture color space:`,n)),t}function Te(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=se;return e>=i.maxTextures&&R(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),se+=1,e},this.resetTextureUnits=function(){se=0},this.getTextureUnits=function(){return se},this.setTextureUnits=function(e){se=e},this.setTexture2D=ce,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=P,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&_e(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&be(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,re),ee(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Ce(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=j(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Se(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ve(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),pe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)_e(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else _e(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);O(i)?k(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),pe(c,a),_e(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),O(a)&&k(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),pe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)_e(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else _e(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);O(i)?k(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&be(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(O(a)&&a.mipmapsAutoUpdate===!0){let t=A(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),k(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(Ce(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(xe.length=0,xe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&xe.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,xe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=be,this.setupFrameBufferTexture=_e,this.useMultisampledRTT=Ce,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ae(t):ie(t))}m.clear(),d.clear()}}function E1(e,t){return{convert:function(n,r=``){let i,a=sr.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var e0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,t0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,n0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ou(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new _d({vertexShader:e0,fragmentShader:t0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new vc(new sd(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},r0=class extends vn{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new n0,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new B,C=null,w=null,T=new np;T.viewport=new vr;let E=new np;E.viewport=new vr;let D=[T,E],k=new lp,A=null,j=null;function M(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,M),r.removeEventListener(`selectstart`,M),r.removeEventListener(`selectend`,M),r.removeEventListener(`squeeze`,M),r.removeEventListener(`squeezestart`,M),r.removeEventListener(`squeezeend`,M),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,te);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}A=null,j=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ae.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function te(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ne(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new Ei,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new Ei,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new Ei,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,M),r.addEventListener(`selectstart`,M),r.addEventListener(`selectend`,M),r.addEventListener(`squeeze`,M),r.addEventListener(`squeezestart`,M),r.addEventListener(`squeezeend`,M),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,te),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ue:le,a=_.stencil?ie:N);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new br(d.textureWidth,d.textureHeight,{format:P,type:O,depthTexture:new iu(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new br(f.framebufferWidth,f.framebufferHeight,{format:P,type:O,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ae.setContext(r),ae.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),k.near=E.near=T.near=t,k.far=E.far=T.far=n,(A!==k.near||j!==k.far)&&(r.updateRenderState({depthNear:k.near,depthFar:k.far}),A=k.near,j=k.far),k.layers.mask=e.layers.mask|6,T.layers.mask=k.layers.mask&-5,E.layers.mask=k.layers.mask&-3;let i=e.parent,a=k.cameras;ne(k,i);for(let e=0;e<a.length;e++)ne(a[e],i);k.projectionMatrix.copy(T.projectionMatrix),k.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=xn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,k,i)},this.getCamera=function(){return k},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(k)},this.getCameraTexture=function(e){return g[e]};let re=null,ae=new bp;ae.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==k.cameras.length&&(k.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new np,o.layers.enable(n),o.viewport=new vr,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),i===!0&&k.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new ou,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}re&&re(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){re=e},this.dispose=function(){}}},i0=new Cr,a0=new H;a0.set(-1,0,0,0,1,0,0,0,1);function o0(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(i0.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(a0),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,pd(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function s0(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?R(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):R(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var c0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),l0=null,u0=class{constructor(e={}){let{canvas:t=function(){let e=fn(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=O}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([he,me,fe]),g=new Set([O,N,j,ie,ne,re]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},x=null,S=null,C=[],w=[],E=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let k=this,A=!1,M=null,ee=null,ae=null,oe=null;this._outputColorSpace=rn;let se=0,ce=0,P=null,le=-1,ue=null,de=new vr,ge=new vr,_e=null,ve=new U(0),ye=0,be=t.width,xe=t.height,Se=1,Ce=null,we=null,Te=new vr(0,0,be,xe),Ee=new vr(0,0,be,xe),et=!1,tt=new ol,nt=new cl,rt=!1,it=!1,at=new Cr,ot=new V,st=new vr,ct={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},lt=!1;function ut(){return P===null?Se:1}let F=n;function dt(e,n){return t.getContext(e,n)}let ft,pt,I,mt,L,ht,gt,_t,vt,yt,bt,xt,St,Ct,wt,Tt,Et,en,tn,nn,an,on,sn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,un,!1),t.addEventListener(`webglcontextrestored`,pn,!1),t.addEventListener(`webglcontextcreationerror`,hn,!1),F===null){let t=`webgl2`;if((F=dt(t,e))===null)throw dt(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}cn()}catch(e){throw t.removeEventListener(`webglcontextlost`,un,!1),t.removeEventListener(`webglcontextrestored`,pn,!1),t.removeEventListener(`webglcontextcreationerror`,hn,!1),z(`WebGLRenderer: `+e.message),e}function cn(){ft=new ym(F),ft.init(),an=new E1(F,ft),pt=new nm(F,ft,e,an),I=new w1(F,ft),pt.reversedDepthBuffer&&d&&I.buffers.depth.setReversed(!0),ee=F.createFramebuffer(),ae=F.createFramebuffer(),oe=F.createFramebuffer(),mt=new Sm(F),L=new a1,ht=new T1(F,ft,I,L,pt,an,mt),gt=new vm(k),_t=new xp(F),on=new em(F,_t),vt=new bm(F,_t,mt,on),yt=new wm(F,vt,_t,on,mt),en=new Cm(F,pt,ht),wt=new rm(L),bt=new i1(k,gt,ft,pt,on,wt),xt=new o0(k,L),St=new l1,Ct=new h1(ft),Et=new Ep(k,gt,I,yt,p,s),Tt=new C1(k,yt,pt),sn=new s0(F,mt,pt,I),tn=new tm(F,ft,mt),nn=new xm(F,ft,mt),mt.programs=bt.programs,k.capabilities=pt,k.extensions=ft,k.properties=L,k.renderLists=St,k.shadowMap=Tt,k.state=I,k.info=mt}m!==1009&&(E=new Em(m,t.width,t.height,o,r,i));let ln=new r0(k,F);function un(e){e.preventDefault(),mn(`WebGLRenderer: Context Lost.`),A=!0}function pn(){mn(`WebGLRenderer: Context Restored.`),A=!1;let e=mt.autoReset,t=Tt.enabled,n=Tt.autoUpdate,r=Tt.needsUpdate,i=Tt.type;cn(),mt.autoReset=e,Tt.enabled=t,Tt.autoUpdate=n,Tt.needsUpdate=r,Tt.type=i}function hn(e){z(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function gn(e){let t=e.target;t.removeEventListener(`dispose`,gn),function(e){(function(e){let t=L.get(e).programs;t!==void 0&&(t.forEach(function(e){bt.releaseProgram(e)}),e.isShaderMaterial&&bt.releaseShaderCache(e))})(e),L.remove(e)}(t)}function _n(e,t,n,r){M!==null&&e.isNodeMaterial&&M.setObject(r,e),rt===!0&&wt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,B(e,t,r),e.side=0,e.needsUpdate=!0,B(e,t,r),e.side=2):B(e,t,r)}this.xr=ln,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let e=ft.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ft.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return Se},this.setPixelRatio=function(e){e!==void 0&&(Se=e,this.setSize(be,xe,!1))},this.getSize=function(e){return e.set(be,xe)},this.setSize=function(e,n,r=!0){ln.isPresenting?R(`WebGLRenderer: Can't change size while VR device is presenting.`):(be=e,xe=n,t.width=Math.floor(e*Se),t.height=Math.floor(n*Se),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),E!==null&&E.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(be*Se,xe*Se).floor()},this.setDrawingBufferSize=function(e,n,r){be=e,xe=n,Se=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)z(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){R(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}E.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(de)},this.getViewport=function(e){return e.copy(Te)},this.setViewport=function(e,t,n,r){e.isVector4?Te.set(e.x,e.y,e.z,e.w):Te.set(e,t,n,r),I.viewport(de.copy(Te).multiplyScalar(ut()).round())},this.getScissor=function(e){return e.copy(Ee)},this.setScissor=function(e,t,n,r){e.isVector4?Ee.set(e.x,e.y,e.z,e.w):Ee.set(e,t,n,r),I.scissor(ge.copy(Ee).multiplyScalar(ut()).round())},this.getScissorTest=function(){return et},this.setScissorTest=function(e){I.setScissorTest(et=e)},this.setOpaqueSort=function(e){Ce=e},this.setTransparentSort=function(e){we=e},this.getClearColor=function(e){return e.copy(Et.getClearColor())},this.setClearColor=function(){Et.setClearColor(...arguments)},this.getClearAlpha=function(){return Et.getClearAlpha()},this.setClearAlpha=function(){Et.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(P!==null){let t=P.texture.format;e=h.has(t)}if(e){let e=P.texture.type,t=g.has(e),n=Et.getClearColor(),r=Et.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,F.clearBufferuiv(F.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,F.clearBufferiv(F.COLOR,0,v))}else r|=F.COLOR_BUFFER_BIT}t&&(r|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&F.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),M=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,un,!1),t.removeEventListener(`webglcontextrestored`,pn,!1),t.removeEventListener(`webglcontextcreationerror`,hn,!1),Et.dispose(),St.dispose(),Ct.dispose(),ht.dispose(),L.dispose(),gt.dispose(),yt.dispose(),vt.dispose(),on.dispose(),sn.dispose(),bt.dispose(),ln.dispose(),ln.removeEventListener(`sessionstart`,yn),ln.removeEventListener(`sessionend`,bn),xn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ct);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=ct),ht.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=P===null?k.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:sr.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=gt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(h=k.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=L.get(r),x=S.state.lights;if(rt===!0&&(it===!0||e!==ue)){let t=e===ue&&r.id===le;wt.setState(r,e,t)}let C=!1,w=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==x.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?C=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==wt.numPlanes||v.numIntersection!==wt.numIntersection)?C=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===er(S.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(w=!0):C=!0:C=!0:(C=!0,v.__version=r.version);let E=v.currentProgram;(C===!0||w===!0)&&(E=w===!0?function(e,t,n,r,i){let a=L.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=B(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):B(r,t,i),M&&r.isNodeMaterial&&M.onUpdateProgram(r,E,v));let D=!1,O=!1,A=!1,j=E.getUniforms(),N=v.uniforms;if(I.useProgram(E.program)&&(A=O=D=!0),r.id!==le&&(le=r.id,O=!0),D||ue!==e){I.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),j.setValue(F,`projectionMatrix`,e.projectionMatrix),j.setValue(F,`viewMatrix`,e.matrixWorldInverse);let t=j.map.cameraPosition;t!==void 0&&t.setValue(F,ot.setFromMatrixPosition(e.matrixWorld)),pt.logarithmicDepthBuffer&&j.setValue(F,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&j.setValue(F,`isOrthographic`,e.isOrthographicCamera===!0),ue!==e&&(ue=e,A=O=!0)}if(v.needsLights&&(x.state.sunShadowMap.length>0&&j.setValue(F,`sunShadowMap`,x.state.sunShadowMap,ht),x.state.directionalShadowMap.length>0&&j.setValue(F,`directionalShadowMap`,x.state.directionalShadowMap,ht),x.state.spotShadowMap.length>0&&j.setValue(F,`spotShadowMap`,x.state.spotShadowMap,ht),x.state.pointShadowMap.length>0&&j.setValue(F,`pointShadowMap`,x.state.pointShadowMap,ht)),i.isSkinnedMesh){j.setOptional(F,i,`bindMatrix`),j.setOptional(F,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),j.setValue(F,`boneTexture`,e.boneTexture,ht))}i.isBatchedMesh&&(j.setOptional(F,i,`batchingTexture`),j.setValue(F,`batchingTexture`,i._matricesTexture,ht),j.setOptional(F,i,`batchingIdTexture`),j.setValue(F,`batchingIdTexture`,i._indirectTexture,ht),j.setOptional(F,i,`batchingColorTexture`),i._colorsTexture!==null&&j.setValue(F,`batchingColorTexture`,i._colorsTexture,ht));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&en.update(i,n,E),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,j.setValue(F,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(N.envMapIntensity.value=t.environmentIntensity),N.dfgLUT!==void 0&&(N.dfgLUT.value=(l0===null&&(l0=new bc(c0,16,16,pe,te),l0.name=`DFG_LUT`,l0.minFilter=T,l0.magFilter=T,l0.wrapS=b,l0.wrapT=b,l0.generateMipmaps=!1,l0.needsUpdate=!0),l0)),O){if(j.setValue(F,`toneMappingExposure`,k.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(N,A),a&&r.fog===!0&&xt.refreshFogUniforms(N,a),xt.refreshMaterialUniforms(N,r,Se,xe,S.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of S.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;N.probesSH.value=e.textures,N.probesMin.value=e.min,N.probesMax.value=e.max,N.probesResolution.value=e.resolution}o_.upload(F,tr(v),N,ht)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(o_.upload(F,tr(v),N,ht),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&j.setValue(F,`center`,i.center),j.setValue(F,`modelViewMatrix`,i.modelViewMatrix),j.setValue(F,`normalMatrix`,i.normalMatrix),j.setValue(F,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];sn.update(n,E),sn.bind(n,E)}}return E}(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=vt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;on.setup(i,r,s,n,c);let h,g=tn;if(c!==null&&(h=_t.get(c),(g=nn).setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*ut()),g.setMode(F.LINES)):g.setMode(F.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*ut()),i.isLineSegments?g.setMode(F.LINES):i.isLineLoop?g.setMode(F.LINE_LOOP):g.setMode(F.LINE_STRIP)}else i.isPoints?g.setMode(F.POINTS):i.isSprite&&g.setMode(F.TRIANGLES);if(i.isBatchedMesh){if(ft.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?_t.get(c).bytesPerElement:1,o=L.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(F,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),M!==null&&M.renderStart(e,t,n),S=Ct.get(n),S.init(t),w.push(S),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(S.pushLight(e),e.castShadow&&S.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(S.pushLight(e),e.castShadow&&S.pushShadow(e))}),S.setupLights(),M!==null&&M.updateLights(S.state.lightsArray),it=this.localClippingEnabled,(rt=wt.init(this.clippingPlanes,it))===!0&&wt.setGlobalState(this.clippingPlanes,t),M!==null&&Tt.render(S.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];_n(o,n,t,e),r.add(o)}else _n(i,n,t,e),r.add(i)}}),S=w.pop(),M!==null&&M.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=L.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ft.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let vn=null;function yn(){xn.stop()}function bn(){xn.start()}let xn=new bp;function Sn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)S.pushLight(e),e.castShadow&&S.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?nt:tt;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&st.setFromMatrixPosition(e.matrixWorld).applyMatrix4(at);let i=yt.update(e),a=e.material;a.visible&&x.push(e,i,a,n,st.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?nt:tt;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=yt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),st.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),st.copy(e.boundingSphere.center)),st.applyMatrix4(e.matrixWorld).applyMatrix4(at)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&x.push(e,i,c,n,st.z,s,t)}}else a.visible&&x.push(e,i,a,n,st.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Sn(i[e],t,n,r)}function Cn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;S.setupLightsView(n),rt===!0&&wt.setGlobalState(k.clippingPlanes,n),r&&I.viewport(de.copy(r)),i.length>0&&Tn(i,t,n),a.length>0&&Tn(a,t,n),o.length>0&&Tn(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function wn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[r.id]===void 0){let e=ft.has(`EXT_color_buffer_half_float`)||ft.has(`EXT_color_buffer_float`);S.state.transmissionRenderTarget[r.id]=new br(1,1,{generateMipmaps:!0,type:e?te:O,minFilter:D,samples:Math.max(4,pt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:sr.workingColorSpace})}let a=S.state.transmissionRenderTarget[r.id],o=r.viewport||de;a.setSize(o.z*k.transmissionResolutionScale,o.w*k.transmissionResolutionScale);let s=k.getRenderTarget(),c=k.getActiveCubeFace(),l=k.getActiveMipmapLevel();k.setRenderTarget(a),k.getClearColor(ve),(ye=k.getClearAlpha())<1&&k.setClearColor(0xffffff,.5),k.clear(),lt&&Et.render(n);let u=k.toneMapping;k.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),S.setupLightsView(r),rt===!0&&wt.setGlobalState(k.clippingPlanes,r),Tn(e,n,r),ht.updateMultisampleRenderTarget(a),ht.updateRenderTargetMipmap(a),ft.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,En(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(ht.updateMultisampleRenderTarget(a),ht.updateRenderTargetMipmap(a))}k.setRenderTarget(s,c,l),k.setClearColor(ve,ye),d!==void 0&&(r.viewport=d),k.toneMapping=u}function Tn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&En(o,t,n,s,l,c)}}function En(e,t,n,r,i,a){M!==null&&i.isNodeMaterial&&M.setObject(e,i),e.onBeforeRender(k,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(k,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,k.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,k.renderBufferDirect(n,t,r,i,e,a),i.side=2):k.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(k,t,n,r,i,a)}function er(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function B(e,t,n){t.isScene!==!0&&(t=ct);let r=L.get(e),i=S.state.lights,a=S.state.shadowsArray,o=i.state.version,s=bt.getParameters(e,i.state,a,t,n,S.state.lightProbeGridArray),c=bt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=gt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,gn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return nr(e,s),d}else s.uniforms=bt.getUniforms(e),M!==null&&e.isNodeMaterial&&M.build(e,n,s),e.onBeforeCompile(s,k),d=bt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=wt.uniform),nr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=er(S.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function tr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=o_.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function nr(e,t){let n=L.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function rr(e){let t=L.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=pt.textureFormatReadable(e.format),t.__typeReadable=pt.textureTypeReadable(e.type)),t}xn.setAnimationLoop(function(e){vn&&vn(e)}),typeof self<`u`&&xn.setContext(self),this.setAnimationLoop=function(e){vn=e,ln.setAnimationLoop(e),e===null?xn.stop():xn.start()},ln.addEventListener(`sessionstart`,yn),ln.addEventListener(`sessionend`,bn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){z(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(A===!0)return;M!==null&&M.renderStart(e,t);let n=ln.enabled===!0&&ln.isPresenting===!0,r=E!==null&&(P===null||n)&&E.begin(k,P);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ln.enabled===!0&&ln.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(ln.cameraAutoUpdate===!0&&ln.updateCamera(t),t=ln.getCamera()),e.isScene===!0&&e.onBeforeRender(k,e,t,P),S=Ct.get(e,w.length),S.init(t),S.state.textureUnits=ht.getTextureUnits(),w.push(S),at.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?nt.setFromArrayCamera(t):tt.setFromProjectionMatrix(at,dn,t.reversedDepth),it=this.localClippingEnabled,rt=wt.init(this.clippingPlanes,it),x=St.get(e,C.length),x.init(),C.push(x),this.info.render.frame++,ln.enabled===!0&&ln.isPresenting===!0){let e=k.xr.getDepthSensingMesh();e!==null&&Sn(e,t,-1/0,k.sortObjects)}Sn(e,t,0,k.sortObjects),x.finish(),M!==null&&M.updateLights(S.state.lightsArray),k.sortObjects===!0&&x.sort(Ce,we),(lt=ln.enabled===!1||ln.isPresenting===!1||ln.hasDepthSensing()===!1)&&Et.addToRenderList(x,e),this.info.autoReset===!0&&this.info.reset(),rt===!0&&wt.beginShadows();let i=S.state.shadowsArray;if(Tt.render(i,e,t),rt===!0&&wt.endShadows(),(r&&E.hasRenderPass())===!1){let n=x.opaque,r=x.transmissive;if(S.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)wn(n,r,e,i[t]);lt&&Et.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Cn(x,e,n,n.viewport)}}else r.length>0&&wn(n,r,e,t),lt&&Et.render(e),Cn(x,e,t)}P!==null&&ce===0&&(ht.updateMultisampleRenderTarget(P),ht.updateRenderTargetMipmap(P)),r&&E.end(k),e.isScene===!0&&e.onAfterRender(k,e,t),on.resetDefaultState(),le=-1,ue=null,w.pop(),w.length>0?(S=w[w.length-1],ht.setTextureUnits(S.state.textureUnits),rt===!0&&wt.setGlobalState(k.clippingPlanes,S.state.camera)):S=null,C.pop(),x=C.length>0?C[C.length-1]:null,M!==null&&M.renderEnd()},this.getActiveCubeFace=function(){return se},this.getActiveMipmapLevel=function(){return ce},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(e,t,n){let r=L.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),L.get(e.texture).__webglTexture=t,L.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=L.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){P=e,se=t,ce=n;let r=null,i=!1,a=!1;if(e){let o=L.get(e);if(o.__useDefaultFramebuffer!==void 0){I.bindFramebuffer(F.FRAMEBUFFER,o.__webglFramebuffer),de.copy(e.viewport),ge.copy(e.scissor),_e=e.scissorTest,I.viewport(de),I.scissor(ge),I.setScissorTest(_e),le=-1;return}if(o.__webglFramebuffer===void 0)ht.setupRenderTarget(e);else if(o.__hasExternalTextures)ht.rebindTextures(e,L.get(e.texture).__webglTexture,L.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&L.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);ht.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=L.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&ht.useMultisampledRTT(e)===!1?L.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,de.copy(e.viewport),ge.copy(e.scissor),_e=e.scissorTest}else de.copy(Te).multiplyScalar(Se).floor(),ge.copy(Ee).multiplyScalar(Se).floor(),_e=et;if(n!==0&&(r=ee),I.bindFramebuffer(F.FRAMEBUFFER,r)&&I.drawBuffers(e,r),I.viewport(de),I.scissor(ge),I.setScissorTest(_e),i){let r=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=L.get(e.textures[r]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,t.__webglTexture,n)}le=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){I.bindFramebuffer(F.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let u=rr(o);if(u.__formatReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&F.readPixels(t,n,r,i,an.convert(c),an.convert(l),a)}finally{let e=P===null?null:L.get(P).__webglFramebuffer;I.bindFramebuffer(F.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){I.bindFramebuffer(F.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let d=rr(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,f),F.bufferData(F.PIXEL_PACK_BUFFER,a.byteLength,F.STREAM_READ),F.readPixels(t,n,r,i,an.convert(l),an.convert(u),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let p=P===null?null:L.get(P).__webglFramebuffer;I.bindFramebuffer(F.FRAMEBUFFER,p);let m=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(F,m,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,f),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,a),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(f),F.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;ht.setTexture2D(e,0),F.copyTexSubImage2D(F.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=an.convert(t.format),_=an.convert(t.type),v;t.isData3DTexture?(ht.setTexture3D(t,0),v=F.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(ht.setTexture2DArray(t,0),v=F.TEXTURE_2D_ARRAY):(ht.setTexture2D(t,0),v=F.TEXTURE_2D),I.activeTexture(F.TEXTURE0),I.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(F.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(F.UNPACK_ROW_LENGTH),b=I.getParameter(F.UNPACK_IMAGE_HEIGHT),x=I.getParameter(F.UNPACK_SKIP_PIXELS),S=I.getParameter(F.UNPACK_SKIP_ROWS),C=I.getParameter(F.UNPACK_SKIP_IMAGES);I.pixelStorei(F.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(F.UNPACK_SKIP_PIXELS,l),I.pixelStorei(F.UNPACK_SKIP_ROWS,u),I.pixelStorei(F.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=L.get(e),r=L.get(t),h=L.get(n.__renderTarget),g=L.get(r.__renderTarget);I.bindFramebuffer(F.READ_FRAMEBUFFER,h.__webglFramebuffer),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(e).__webglTexture,i,d+n),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(t).__webglTexture,a,m+n)),F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.DEPTH_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||L.has(e)){let n=L.get(e),r=L.get(t);I.bindFramebuffer(F.READ_FRAMEBUFFER,ae),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,oe);for(let e=0;e<c;e++)w?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,n.__webglTexture,i),T?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,r.__webglTexture,a),i===0?T?F.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):F.copyTexSubImage2D(v,a,f,p,l,u,o,s):F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.COLOR_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?F.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(F.UNPACK_ROW_LENGTH,y),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(F.UNPACK_SKIP_PIXELS,x),I.pixelStorei(F.UNPACK_SKIP_ROWS,S),I.pixelStorei(F.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&F.generateMipmap(v),I.unbindTexture()},this.initRenderTarget=function(e){L.get(e).__webglFramebuffer===void 0&&ht.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?ht.setTextureCube(e,0):e.isData3DTexture?ht.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?ht.setTexture2DArray(e,0):ht.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){se=0,ce=0,P=null,I.reset(),on.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return dn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=sr._getDrawingBufferColorSpace(e),t.unpackColorSpace=sr._getUnpackColorSpace()}},d0=[[-4,1.28,1.12],[-3.2,1.5,1.08],[-1.4,1.64,1.08],[.6,1.62,1.14],[2.2,1.34,1.32],[3.4,.82,1.6],[4.25,.26,1.88],[4.55,.03,2]],q=.62,f0=-3.86,p0=3.5,m0={x:.86,z0:-.22,z1:1.72},h0={x:0,z:-1.5,r:.42},g0={x:0,z:-.5},_0={x:.85,z:-1.5},v0={x:-1.2,z:.35},y0={x:0,z:2.4},b0={x:1.2,z:.6},x0={x:0,y:1.77,z:3};function S0(e){for(let t=0;t+1<d0.length;t++){let[n,r]=d0[t],[i,a]=d0[t+1];if(e<=i)return r+(a-r)*Math.max(0,(e-n)/(i-n))}return 0}var C0=(e,t)=>t>-4.1&&t<4.4&&Math.abs(e)<S0(t)+.08;function w0(e,t){let n=e.x-h0.x,r=e.z-h0.z,i=Math.hypot(n,r)||1e-6,a=h0.r+t;i<a&&(e.x=h0.x+n/i*a,e.z=h0.z+r/i*a);let o=m0.x+t,s=m0.z0-t,c=m0.z1+t;if(Math.abs(e.x)<o&&e.z>s&&e.z<c){let t=o-Math.abs(e.x),n=e.z-s,r=c-e.z;n<=t&&n<=r?e.z=s:r<=t?e.z=c:e.x=Math.sign(e.x||1)*o}let l=!1;e.z<-3.86+t&&(e.z=f0+t,l=!0),e.z>3.5-t&&(e.z=p0-t,l=!0);let u=Math.max(0,S0(e.z)-.03-t);return Math.abs(e.x)>u&&(e.x=Math.sign(e.x)*u,l=!0),l}function T0(e,t,n,r){let i=Math.cos(e.roll),a=Math.sin(e.roll),o=Math.cos(e.pitch),s=Math.sin(e.pitch),c=Math.cos(e.heading),l=Math.sin(e.heading),u=t*i-n*a,d=t*a+n*i,f=d*o-r*s,p=d*s+r*o;return{x:e.x+u*c+p*l,y:e.y+f,z:e.z-u*l+p*c}}function E0(e,t,n,r){let i=Math.cos(e.roll),a=Math.sin(e.roll),o=Math.cos(e.pitch),s=Math.sin(e.pitch),c=Math.cos(e.heading),l=Math.sin(e.heading),u=t-e.x,d=n-e.y,f=r-e.z,p=u*c-f*l,m=u*l+f*c,h=d*o+m*s,g=-d*s+m*o;return{x:p*i+h*a,y:-p*a+h*i,z:g}}function ev(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}var tv=e=>[...e].reduce((e,t)=>Math.imul(e^t.codePointAt(0),16777619)>>>0,0x811c9dc5),nv=[{name:`Candle Rock`,x:-70,z:330,r:18,fog:{x:-70,z:430,r:150}},{name:`Owl Tower`,x:470,z:90,r:18,fog:{x:480,z:90,r:170}},{name:`Whistle Point`,x:-520,z:-60,r:18,fog:{x:-520,z:-60,r:180}},{name:`Moon Skerry`,x:90,z:-620,r:18,fog:{x:90,z:-610,r:200}}];nv[0];var rv=(1<<24)-1,iv=1<<24,av=e=>e.region??0,ov=(e,t)=>e.water===void 0||!!(t>>e.water&1),sv={x:0,z:-36,r:23},cv={x:6.2,z0:-15,z1:5},lv=Array.from({length:9},(e,t)=>({x:cv.x,z:cv.z0+t*2.5,r:1.3})),uv={x:0,z:0,r:10},dv=[{name:`Puffin Isle`,x:132,z:215,r:11},{name:`Kettle Island`,x:-118,z:-62,r:12},{name:`Goat Rock`,x:112,z:-112,r:10},{name:`Far Biscuit`,x:-205,z:215,r:12},{name:`Lost Sock Isle`,x:-150,z:480,r:11,water:0},{name:`Lemon Key`,x:560,z:30,r:11,water:1},{name:`Turnip Island`,x:-600,z:20,r:12,water:2},{name:`Quiet Isle`,x:190,z:-680,r:11,water:3}],J=[{name:`the harbour`,dock:uv},...dv.map((e,t)=>({name:e.name,dock:{x:e.x,z:e.z,r:e.r+12},water:e.water,isle:t})),...nv.map((e,t)=>({name:e.name,dock:{x:e.x,z:e.z,r:e.r+12},water:t,tower:t}))],fv=e=>J.findIndex(t=>t.tower===e),pv=[{x:-118,z:300,r:4},{x:-20,z:300,r:3.5},{x:-130,z:400,r:4},{x:40,z:400,r:4},{x:430,z:50,r:4},{x:440,z:140,r:4.5},{x:520,z:110,r:4},{x:500,z:40,r:4},{x:-470,z:-90,r:4.5},{x:-480,z:-10,r:4},{x:-560,z:-20,r:4},{x:-540,z:-120,r:4},{x:50,z:-570,r:4.5},{x:130,z:-560,r:4},{x:60,z:-670,r:4},{x:150,z:-640,r:4}],mv=[...nv,sv,...lv,...dv,...pv],hv=[{x:-165,z:120},{x:175,z:130},{x:70,z:285},{x:-230,z:-20},{x:215,z:-40},{x:20,z:470,water:0},{x:400,z:170,water:1},{x:-440,z:-150,water:2},{x:-20,z:-540,water:3}],gv=[{x:14,z:60},{x:-22,z:130},{x:12,z:205},{x:-90,z:60},{x:95,z:100},{x:120,z:30},{x:-60,z:215},{x:-120,z:25},{x:-70,z:395,water:0},{x:0,z:400,water:0},{x:470,z:20,water:1},{x:540,z:150,water:1},{x:-450,z:-20,water:2},{x:-590,z:-120,water:2},{x:90,z:-520,water:3},{x:170,z:-570,water:3}],_v=2050,vv=1400,yv=370,bv=e=>({x:Math.round(Math.sin(e*Math.PI/180)*vv),z:Math.round(Math.cos(e*Math.PI/180)*vv),r:yv}),xv=[{name:`Home waters`,x:0,z:0,r:800,rough:0,port:0,lights:[0,1,2,3]},{name:`Amber Reach`,...bv(60),rough:.3,port:0,lights:[]},{name:`Slate Teeth`,...bv(300),rough:.5,port:0,lights:[]},{name:`Whale Deep`,...bv(120),rough:.75,port:0,lights:[]},{name:`Thunder Shelf`,...bv(240),rough:1,port:0,lights:[]},{name:`Frozen North`,...bv(0),rough:.15,port:0,lights:[],ice:!0},{name:`Uncharted waters`,...bv(180),rough:.5,port:0,lights:[]}],Sv=xv.length-1,Cv=[];function wv(e,t,n,r){let i=ev(t),a=[],o={towers:[],isles:[],sites:[],buoys:[],skerries:[],of:{isles:[],sites:[],buoys:[],skerries:[]}},s=Math.atan2(-e.x,-e.z);for(let t=0;t<n;t++){let n=s+[0,1,3,2][t]*(Math.PI/2)+(i()-.5)*.22,r=228+i()*20,c=Math.round(e.x+Math.sin(n)*r),l=Math.round(e.z+Math.cos(n)*r),u={x:Math.round(c+(i()-.5)*30),z:Math.round(l+(i()-.5)*30),r:124};o.towers.push({name:``,x:c,z:l,r:18,fog:u}),a.push({x:c,z:l,r:18,air:16})}let c=(e,t,n,r)=>{let s=null,c=-1e9;for(let l=0;l<240&&c<0;l++){let l=i()*Math.PI*2,u=Math.sqrt(i())*r.r,d=Math.round(r.x+Math.sin(l)*u),f=Math.round(r.z+Math.cos(l)*u),p=0;for(let n of a)p=Math.min(p,Math.hypot(n.x-d,n.z-f)-n.r-e-Math.max(n.air,t));o.towers.forEach((e,t)=>{let r=Math.hypot(e.fog.x-d,e.fog.z-f)-e.fog.r;p=Math.min(p,t===n?-r-10:r-6)}),p>c&&(c=p,s={x:d,z:f,r:e,air:t})}return a.push(s),s},l=(e,t,n,r,i)=>{let a=c(t,n,r,i);o[e].push({x:a.x,z:a.z,r:t}),o.of[e].push(Math.max(0,r))};l(`isles`,12,36,-1,{...e,r:40});let u=(e,t,r)=>n&&e>=r?(e-r)%t+(4-t):-1,d=t=>t<0?e:o.towers[t].fog;for(let e=1;e<r.isles;e++){let t=u(e,3,4);l(`isles`,10+Math.floor(i()*3),36,t,d(t))}for(let e=0;e<r.sites;e++){let t=u(e,3,3);l(`sites`,5,30,t,d(t))}for(let e=0;e<r.buoys;e++){let t=u(e,3,5);l(`buoys`,1,9,t,d(t))}for(let e=0;e<r.skerries;e++){let t=u(e,4,6);l(`skerries`,3.5+Math.round(i()*3)/2,11,t,d(t))}return o}var Tv=[{seed:11,lights:[`Honey Light`,`Marigold Tower`,`Copper Point`,`Old Toffee`],isles:[`Amberport`,`Peach Isle`,`Sandal Key`,`Custard Bank`,`Pancake Isle`,`Lizard Rock`,`Drum Island`]},{seed:12,lights:[`Raven Light`,`Splinter Rock`,`Grey Molar`,`Crooked Candle`],isles:[`Flint Haven`,`Thimble Isle`,`Crow’s Table`,`Button Rock`,`Chimney Isle`,`Old Anvil`,`Pocket Island`]},{seed:13,lights:[`Humpback Light`,`Blue Lantern`,`Barnacle Tower`,`Echo Point`],isles:[`Whale’s Rest`,`Bubble Isle`,`Harp Island`,`Spout Rock`,`Mussel Key`,`Teapot Isle`,`Long Nap`]},{seed:14,lights:[`Drumbeat Light`,`Fork Tower`,`Rumble Point`,`Stormglass`],isles:[`Port Umbrella`,`Soggy Boot`,`Kite Island`,`Weathercock`,`Tin Roof`,`Puddle Isle`,`Loud Rock`]},{seed:15,lights:[`Icicle Light`,`Bear Tower`,`Snowglobe`,`Last Lantern`],isles:[`Mitten Harbour`,`Walrus Rock`,`Sleigh Isle`,`Marshmallow`,`Cold Toe`,`Scarf Island`,`Igloo Isle`]}],Ev={isles:7,sites:6,buoys:11,skerries:14},ey={isles:8,sites:7,buoys:11,skerries:10};Tv.forEach((e,t)=>{let n=t+1,r=xv[n],i=nv.length,a=wv(r,e.seed,4,Ev),o=e=>i+e;if(a.isles.forEach((t,i)=>{let s=dv.length,c={water:o(a.of.isles[i]),region:n};dv.push({name:e.isles[i],...t,...c}),i||(r.port=J.length),J.push({name:e.isles[i],dock:{x:t.x,z:t.z,r:t.r+12},...c,isle:s})}),a.towers.forEach((t,a)=>{let o={water:i+a,region:n};r.lights.push(i+a),nv.push({...t,name:e.lights[a],...o}),J.push({name:e.lights[a],dock:{x:t.x,z:t.z,r:t.r+12},...o,tower:i+a})}),a.sites.forEach((e,t)=>hv.push({x:e.x,z:e.z,water:o(a.of.sites[t]),region:n})),a.buoys.forEach((e,t)=>gv.push({x:e.x,z:e.z,water:o(a.of.buoys[t]),region:n})),a.skerries.forEach(e=>pv.push({...e,region:n})),r.ice){let e=ev(77);for(let t=0;t<9;t++){let n=t/9*Math.PI*2+e()*.4,i=t%2?330+e()*40:130+e()*40;Cv.push({x:Math.round(r.x+Math.sin(n)*i),z:Math.round(r.z+Math.cos(n)*i),r:48+Math.round(e()*22)})}}});var ty=dv.length,ny=J.length,ry=hv.length,iy=gv.length,ay=pv.length,oy=[`Hidden`,`Sleepy`,`Lucky`,`Whistling`,`Velvet`,`Wobbly`,`Golden`,`Forgotten`,`Singing`,`Upside`,`Midnight`,`Marble`,`Tangled`,`Polite`,`Silver`,`Hungry`],sy=[`Parrot`,`Kettle`,`Turtle`,`Slipper`,`Cactus`,`Fiddle`,`Mango`,`Lantern`,`Badger`,`Pebble`,`Comet`,`Pickle`,`Trumpet`,`Otter`,`Compass`,`Muffin`],cy=e=>String(e??``).toUpperCase().replace(/[^A-Z0-9]/g,``).slice(0,10)||`HARBOUR`,ly=``,uy=()=>ly;function dy(e){let t=cy(e);if(t===ly)return;let n=!ly;ly=t;let r=tv(t),i=ev(r^1514),a=wv(xv[Sv],r,0,ey),o={water:24,region:Sv},s=[...oy],c=[...sy],l=e=>e.splice(Math.floor(i()*e.length),1)[0],u=(e,t,r)=>{n?e.push(r):e[t]=r};a.isles.forEach((e,t)=>{let n=`${l(s)} ${l(c)}`;u(dv,ty+t,{name:n,...e,...o}),u(J,ny+t,{name:n,dock:{x:e.x,z:e.z,r:e.r+12},...o,isle:ty+t})}),a.sites.forEach((e,t)=>u(hv,ry+t,{x:e.x,z:e.z,...o})),a.buoys.forEach((e,t)=>u(gv,iy+t,{x:e.x,z:e.z,...o})),a.skerries.forEach((e,t)=>u(pv,ay+t,{...e,...o})),xv[Sv].port=ny,mv.splice(0,mv.length,...nv,sv,...lv,...dv,...pv)}dy(`HARBOUR`);var fy=e=>xv.findIndex(t=>Math.hypot(e.x-t.x,e.z-t.z)<t.r+(t===xv[0]?0:60)),py=(e,t)=>xv[e].lights.filter(e=>t>>e&1).length,my=e=>Cv.reduce((t,n)=>Math.max(t,Math.min(1,Math.max(0,(n.r-Math.hypot(e.x-n.x,e.z-n.z))/14))),0),hy=9.81,gy=[[20,62,.5,1],[58,35,.27,.85],[-28,19,.14,.6],[83,11,.07,.35],[-64,6.5,.035,.2]].map(([e,t,n,r])=>{let i=2*Math.PI/t,a=e*Math.PI/180;return{kx:Math.sin(a)*i,kz:Math.cos(a)*i,w:Math.sqrt(hy*i),amp:n,len:t,grow:r}}),_y=.9,vy=1.5,yy=260;gy.reduce((e,t)=>e+t.amp*(1+t.grow*vy),0);var by={swell:xv.map(e=>e.rough),storm:0},xy=0;function Sy(e,t){by.storm=t,e!==xy&&(xy=e,xv.forEach((t,n)=>{by.swell[n]=t.rough*(1-(t.lights.length?.8*py(n,e)/t.lights.length:0))}))}function Cy(e,t){let n=by.storm*_y;for(let r=1;r<xv.length;r++){let i=xv[r],a=e-i.x,o=t-i.z,s=a*a+o*o,c=i.r+yy;if(s>c*c)continue;let l=Math.min(1,(c-Math.sqrt(s))/yy);n+=by.swell[r]*l*l*(3-2*l)}return Math.min(vy,n)}function wy(e,t,n){let r=Cy(e,t),i=0;for(let a of gy)i+=a.amp*(1+a.grow*r)*Math.sin(a.kx*e+a.kz*t-a.w*n);return i}var Ty=e=>e.toFixed(6),Ey=xv.length,e2=`
uniform vec4 uSwell[${Ey}]; uniform float uStorm;
float roughAt(vec2 p) {
  float s = uStorm * ${Ty(_y)};
  for (int i = 1; i < ${Ey}; i++) { float k = clamp((uSwell[i].z + ${Ty(yy)} - distance(p, uSwell[i].xy)) / ${Ty(yy)}, 0.0, 1.0); s += uSwell[i].w * k * k * (3.0 - 2.0 * k); }
  return min(${Ty(vy)}, s);
}
vec3 waveAt(vec2 p, float t, float d, float rough) {
  vec3 r = vec3(0.0); float ph, a;
${gy.map(e=>`  ph = ${Ty(e.kx)} * p.x + ${Ty(e.kz)} * p.y - ${Ty(e.w)} * t; a = ${Ty(e.amp)} * (1.0 + ${Ty(e.grow)} * rough) * (1.0 - smoothstep(${Ty(e.len*6)}, ${Ty(e.len*18)}, d));
  r += a * vec3(sin(ph), ${Ty(e.kx)} * cos(ph), ${Ty(e.kz)} * cos(ph));`).join(`
`)}
  return r;
}`,t2={roll:0,pitch:0,sink:0},n2=1/60,r2=.4,i2=3.2,a2=.62,o2=3.2,s2=(e,t,n)=>Math.min(n,Math.max(t,e));function c2(e=0,t=0,n=0){return{x:e,z:t,heading:n,u:0,v:0,yaw:0,power:0,y:wy(e,t,0),vy:0,pitch:0,vpitch:0,roll:0,vroll:0}}function l2(e,t,n,r=mv,i=t2,a=1,o={turn:1,brake:1}){let s=n2,c=s2(t.throttle,-1,1),l=s2(t.steer,-1,1);e.power+=(c-e.power)*(1-Math.exp(-.05));let u=(e.power<0?e.u<.5?r2:o.brake:1)*e.power*i2*a;e.u+=(u-i2*(.35*e.u/11+.65*e.u*Math.abs(e.u)/121))*s;let d=s2(e.u/5,-1,1)+.3*Math.max(0,e.power)*(1-s2(Math.abs(e.u)/5,0,1));e.yaw+=(-l*a2*o.turn*d-e.yaw)*(1-Math.exp(-.043333333333333335)),e.v+=(e.yaw*e.u*.55-e.v*1.6)*s,e.heading+=e.yaw*s;let f=Math.sin(e.heading),p=Math.cos(e.heading),m=e.u*f-e.v*p,h=e.u*p+e.v*f,g=0;for(let t of r){let n=e.x-t.x,r=e.z-t.z;if(n>40||n<-40||r>40||r<-40)continue;let i=Math.hypot(n,r)||1e-6,a=t.r+o2;if(i>=a)continue;let o=n/i,s=r/i,c=-(m*o+h*s);e.x=t.x+o*a,e.z=t.z+s*a,c>0&&(g=Math.max(g,c),m+=o*c*1.35,h+=s*c*1.35,e.u=m*f+h*p,e.v=-m*p+h*f)}e.x+=m*s,e.z+=h*s;let _=Math.hypot(e.x,e.z);if(_>2050){let t=Math.min(1,(_-_v)/60)*15*s;e.x-=e.x/_*t,e.z-=e.z/_*t}let v=wy(e.x+f*3.2,e.z+p*3.2,n),y=wy(e.x-f*3.2,e.z-p*3.2,n),b=wy(e.x+p*1.5,e.z-f*1.5,n),x=wy(e.x-p*1.5,e.z+f*1.5,n),S=(v+y+b+x)/4-i.sink,C=-Math.atan((v-y)/6.4)-.055*s2(e.u/11,0,1)-.05*(e.power-e.u/11)+i.pitch,w=Math.atan((b-x)/3)+e.yaw*e.u*.028+i.roll;return e.vy+=((S-e.y)*40-e.vy*8)*s,e.y+=e.vy*s,e.vpitch+=((C-e.pitch)*22-e.vpitch*5.5)*s,e.pitch+=e.vpitch*s,e.vroll+=((w-e.roll)*18-e.vroll*3.6)*s,e.roll+=e.vroll*s,g}var u2={piano:{name:`Grand piano`,mass:1.7,value:140,r:.62,h:.95},safe:{name:`Locked safe`,mass:2,value:160,r:.48,h:.95},bell:{name:`Ship’s bell`,mass:1.3,value:95,r:.46,h:.95},goose:{name:`Golden goose`,mass:1.2,value:120,r:.45,h:1.05},tub:{name:`Bathtub`,mass:1,value:75,r:.6,h:.65},oranges:{name:`Crate of oranges`,mass:.8,value:60,r:.46,h:.7},gramophone:{name:`Gramophone`,mass:.6,value:85,r:.4,h:1},rum:{name:`Barrel of ginger beer`,mass:.9,value:65,r:.4,h:.9},chest:{name:`Sea chest`,mass:1.8,value:240,r:.52,h:.8,deep:5},statue:{name:`Marble mermaid`,mass:2.1,value:280,r:.46,h:1.35,deep:6},cannon:{name:`Bronze cannon`,mass:2.2,value:260,r:.6,h:.7,deep:7},medicine:{name:`Medicine`,mass:.6,value:110,r:.42,h:.75},blankets:{name:`Warm blankets`,mass:.5,value:90,r:.46,h:.7},soup:{name:`Pot of soup`,mass:.9,value:100,r:.42,h:.85},lens:{name:`Lighthouse lens`,mass:.9,value:90,r:.42,h:1},oil:{name:`Lamp oil`,mass:1.1,value:50,r:.4,h:.95},gear:{name:`Clockwork`,mass:1,value:60,r:.45,h:.75}},d2=[`piano`,`safe`,`bell`],f2=[`goose`,`tub`,`oranges`,`gramophone`,`rum`],p2=[`chest`,`statue`,`cannon`],m2=[`medicine`,`blankets`,`soup`],h2=[{name:`Old lugger`,cost:0,rank:0,note:`Small, brave, and yours`,push:1,sea:.15,tow:.62,ice:.3},{name:`Tugboat`,cost:4e3,rank:3,note:`Tows with ease and shrugs off a swell`,push:1.12,sea:.5,tow:.95,ice:.42},{name:`Cutter`,cost:12e3,rank:5,note:`A quarter faster, even in rough water`,push:1.6,sea:.9,tow:.85,ice:.5},{name:`Icebreaker`,cost:25e3,rank:6,note:`Nothing slows it, not even the frozen north`,push:1.75,sea:1.6,tow:1,ice:1}],g2=[`courier`,`repair`,`salvage`,`bigwreck`,`relight`,`rescue`,`deep`,`storm`,`double`],_2=q+3.15,v2=1.05,y2=4.4,b2=.95,x2=2.05,S2=2.5,C2=.24,w2=.36,T2=9.81,E2=2.4,e4=(e,t,n)=>Math.min(n,Math.max(t,e));function t4(e,t=`salvage`,n=0,r=0){let i=ev(e*7919+13);if(t===`courier`||t===`repair`)return s4(e,t,n,r,i);if(t===`double`)return function(e,t,n,r){let i=s4(e,`courier`,t,n,r),a=s4(e,`repair`,t,n,r);return{...i,kind:`double`,lamps:a.lamps,bottles:[...i.bottles,...a.bottles].slice(0,5)}}(e,n,r,i);if(t===`storm`)return function(e,t,n,r){let i=J[t].dock,a=e=>Math.hypot(J[e].dock.x-i.x,J[e].dock.z-i.z),o=J.map((e,t)=>t).filter(e=>e!==t&&J[e].tower===void 0&&ov(J[e],n)&&a(e)<2100).sort((e,t)=>a(t)-a(e)),s=o[Math.floor(r()*Math.max(1,Math.floor(o.length/2)))],c=J[s].dock,l=e=>Math.hypot(J[e].dock.x-c.x,J[e].dock.z-c.z),u=o.filter(e=>e!==s).sort((e,t)=>l(t)-l(e)),d=u.find(e=>l(e)<2300)??u[0],f=[s,d,u.filter(e=>e!==d).sort((e,t)=>a(e)-a(t))[0]];return{...n4,kind:`storm`,seed:e,from:t,bottles:[],wreck:null,lamps:[],waters:n,loads:m2.map((e,t)=>({kind:e,at:`quay`,to:f[t],x:0,z:0,vx:0,vz:0,face:r()*6,knocks:0}))}}(e,n,r,i);if(t===`relight`)return function(e,t,n,r){let i=i4(e),a=fv(i);return{...n4,kind:`relight`,seed:e,from:t,bottles:r4(nv[i],r,t),wreck:null,lamps:[],tower:i,waters:n,loads:[`lens`,`oil`,`gear`].map(e=>({kind:e,at:`quay`,to:a,x:0,z:0,vx:0,vz:0,face:r()*6,knocks:0})),mirrors:[0,1,2].map(()=>({a:0,want:(r()<.5?-1:1)*(.3+r()*.6),set:!1}))}}(e,n,r,i);let a=av(J[n]),o=hv.filter(e=>ov(e,r)&&av(e)===a);if(!o.length)throw Error(`nothing to find here`);if(t===`rescue`)return function(e,t,n,r,i){let a=J[t].dock,o=e=>Math.hypot(e.x-a.x,e.z-a.z),s=[...r].sort((e,t)=>o(t)-o(e))[0];for(let e=0;e<60;e++){let e=i()*Math.PI*2,t=650+i()*300,r=Math.round(a.x+Math.sin(e)*t),o=Math.round(a.z+Math.cos(e)*t);if(Math.hypot(r,o)<1900&&mv.every(e=>Math.hypot(e.x-r,e.z-o)>e.r+25)&&nv.every((e,t)=>n>>t&1||Math.hypot(e.fog.x-r,e.fog.z-o)>e.fog.r+20)){s={x:r,z:o};break}}return{...n4,kind:`rescue`,seed:e,from:t,bottles:r4(s,i,t),wreck:null,loads:[],lamps:[],waters:n,tow:{x:s.x,z:s.z,face:i()*6,on:!1,slack:!0,snaps:0,early:!1,due:Math.round(o(s)/6+45)}}}(e,n,r,o,i);let s=o[Math.floor(i()*o.length)],c=[...f2],l=()=>c.splice(Math.floor(i()*c.length),1)[0],u=t===`deep`?[...p2]:[d2[Math.floor(i()*d2.length)],l(),l()];t===`bigwreck`&&u.push(d2.filter(e=>e!==u[0])[Math.floor(i()*2)]);let d=i()*7;return{kind:t,seed:e,from:n,bottles:r4(s,i,n),wreck:s,lamps:[],...n4,waters:r,loads:u.map((e,t)=>{let r=d+t*Math.PI*2/u.length+(i()-.5)*.7,a=13+i()*5;return{kind:e,at:`sunk`,to:n,x:s.x+Math.sin(r)*a,z:s.z+Math.cos(r)*a,vx:0,vz:0,face:i()*6,knocks:0}})}}var n4={tower:-1,mirrors:[],shining:!1,clean:0,seconds:0,unload:0,done:!1,tow:null,water:0};function r4(e,t,n){let{x:r,z:i}=J[n].dock,a={x:e.x-r,z:e.z-i},o=Math.hypot(a.x,a.z)||1,s=[];for(let e=0;e<4;e++){let n=.24+e*.19+t()*.08,c=(e%2?1:-1)*(12+t()*20),l=r+a.x*n+a.z/o*c,u=i+a.z*n-a.x/o*c;mv.every(e=>Math.hypot(e.x-l,e.z-u)>e.r+9)&&s.push({x:l,z:u,at:`hidden`,lit:0})}return s}var i4=e=>Math.abs(e)<a4?Math.abs(e)%4:(Math.abs(e)-a4)%24,a4=1e6,o4=(e,t)=>a4+t%4e4*24+e;function s4(e,t,n,r,i){let a=av(J[n]),o=J[n].dock,s=[...f2],c=J.map((e,t)=>t).filter(e=>e!==n&&J[e].tower===void 0&&av(J[e])===a&&ov(J[e],r)),l=gv.map((e,t)=>t).filter(e=>av(gv[e])===a&&ov(gv[e],r));if((t===`courier`?c:l).length<3)throw Error(`too few places here`);let u=null,d=(e,t)=>{if(r&&u){let n=u;e.sort((e,r)=>Math.hypot(t(e).x-n.x,t(e).z-n.z)-Math.hypot(t(r).x-n.x,t(r).z-n.z))}let n=e.splice(Math.floor(i()*(r&&u?Math.min(3,e.length):e.length)),1)[0];return u=t(n),n},f=t===`courier`,p=[0,1,2],m=f?p.map(()=>({kind:(e=>e.splice(Math.floor(i()*e.length),1)[0])(s),at:`quay`,to:d(c,e=>J[e].dock),x:0,z:0,vx:0,vz:0,face:i()*6,knocks:0})):[],h=f?[]:p.map(()=>d(l,e=>gv[e])).sort((e,t)=>Math.hypot(gv[e].x-o.x,gv[e].z-o.z)-Math.hypot(gv[t].x-o.x,gv[t].z-o.z)).map(e=>({...gv[e],buoy:e,fix:0})),g=[J[n].dock,...f?m.map(e=>J[e.to].dock):h],_=[];for(let e=0;e+1<g.length;e++){let t=g[e],n=g[e+1],r=.35+i()*.3,a=t.x+(n.x-t.x)*r+(i()-.5)*30,o=t.z+(n.z-t.z)*r+(i()-.5)*30;mv.every(e=>Math.hypot(e.x-a,e.z-o)>e.r+9)&&_.push({x:a,z:o,at:`hidden`,lit:0})}return{...n4,kind:t,seed:e,from:n,bottles:_,wreck:null,loads:m,lamps:h,waters:r}}var c4=(e,t=0)=>J.reduce((n,r,i)=>r.tower===void 0&&ov(r,t)&&ov(J[xv[av(r)].port],t)&&Math.hypot(r.dock.x-e.x,r.dock.z-e.z)<Math.hypot(J[n].dock.x-e.x,J[n].dock.z-e.z)?i:n,0),l4=(e,t=0)=>xv.map(e=>e.port).filter(e=>ov(J[e],t)).reduce((t,n)=>Math.hypot(J[n].dock.x-e.x,J[n].dock.z-e.z)<Math.hypot(J[t].dock.x-e.x,J[t].dock.z-e.z)?n:t,0),u4=(e,t)=>{let n=J[t].dock;return Math.hypot(e.x-n.x,e.z-n.z)<n.r&&Math.abs(e.u)<1.5},d4=(e,t=``,n=0,r=`walk`)=>({id:e,name:t,coat:n,post:r,x:r===`helm`?g0.x:n%2?.8:-.8,z:r===`helm`?g0.z:-2.6-(n>1?.6:0),face:0,speed:0,skill:[0,0,0],busy:0,hull:0});function f4(e=`me`){let t=c2(),n={t:0,boat:t,crew:[d4(e,``,0,`helm`)],engine:{heat:0,steam:0},lamp:{x:0,z:26,on:!1},crane:{x:0,z:-3.1,rope:v2,moving:`no`,load:-1,px:0,pz:0,vx:0,vz:0},job:null,lit:0,storm:0,rocks:mv,events:[]},r=T0(t,0,_2,-3.1);return n.crane.px=r.x,n.crane.pz=r.z,n}function p4(e,t,n=`salvage`){for(let t of e.crew)t.post===`mend`?u3(e,t):(t.post===`climb`||t.post===`lens`)&&l3(t);m4(e,t4(t,n,n===`courier`?c4(e.boat,e.lit):l4(e.boat,e.lit),e.lit)),e.crane.load=-1,e.crane.moving=`up`}function m4(e,t){e.job=t,e.rocks=t?.wreck?[...mv,{...t.wreck,r:5}]:mv}var h4=(e,t)=>wy(e.x,e.z,t)-(u2[e.kind].deep??1),g4=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),_4=(e,t)=>e.crew.find(e=>e.id===t),v4=e=>e.job&&!e.job.done&&Math.abs(e.boat.u)<2?e.job.lamps.findIndex(t=>t.fix<1&&Math.hypot(t.x-e.boat.x,t.z-e.boat.z)<9):-1,y4=e=>{let t=e/1.7%1;return t<.5?t*2:2-t*2},b4=[.36,.64],x4=(e,t)=>Math.max(0,...e.crew.map(e=>e.skill[t]??0)),S4=e=>x4(e,1)>=3?[.29,.71]:b4,C4=e=>!!e.job&&e.job.tower>=0&&!e.job.done&&e.job.loads.every(e=>e.at===`home`)&&u4(e.boat,fv(e.job.tower)),w4=e=>{let t=Math.abs(e.a-e.want);return .5*(1-t/2)+.5*Math.exp(-((t/.12)**2))},T4=.64,E4=.9,e3=e=>e.job.mirrors.findIndex((t,n)=>!t.set&&!e.crew.some(e=>e.post===`lens`&&e.x===n)),t3=e=>Math.max(0,...e.crew.map(e=>e.hull)),n3=e=>{let t=e.job?.tow;return!!t&&!t.on&&!e.job.done&&Math.abs(e.boat.u)<2.5&&Math.hypot(t.x-e.boat.x,t.z-e.boat.z)<15},r3=1/24,i3=[-2.4,-3.1,-1.7,2.3],a3=(e,t)=>e.crew.find(e=>e.post===t),o3=[[`helm`,`steer`,g0],[`winch`,`crane`,_0],[`engine`,`engine`,v0],[`lamp`,`lamp`,y0],[`pump`,`bail`,b0]];function s3(e,t=e.crew[0].id,n=.75){let r=_4(e,t);if(!r)return null;if(r.post===`helm`)return n3(e)?`tow`:v4(e)>=0?`mend`:C4(e)&&!e.job.shining?`climb`:`walk`;if(r.post===`climb`)return r.z<1||!e.job||e.job.shining?null:e.job.mirrors.every(e=>e.set)?`ignite`:e3(e)>=0?`tune`:null;if(r.post===`lens`)return`lock`;if(r.post===`lamp`)return`walk`;if(r.post===`pump`)return r.busy>0||!e.job||e.job.done||e.job.water<.01?null:`pump`;if(r.post===`mend`)return r.busy>0||v4(e)<0?null:`strike`;if(r.post===`winch`)return e.crane.moving===`down`?`raise`:e.crane.moving===`up`?null:`lower`;if(r.post===`engine`)return e.engine.steam>0?null:`stoke`;let i=null,a=n;for(let[t,n,o]of o3)(t!==`pump`||e.job?.kind===`storm`)&&g4(r,o)<a&&!a3(e,t)&&(i=n,a=g4(r,o));return i??(n3(e)?`tow`:v4(e)>=0?`mend`:C4(e)&&!e.job.shining?`climb`:null)}function c3(e,t=e.crew[0].id,n=s3(e,t)){let r=_4(e,t);if(r&&n){if(n.startsWith(`job:`)){let[,t,r]=n.split(`:`),i=Number(r);g2.includes(t)&&Number.isSafeInteger(i)&&!(t===`relight`&&e.lit>>i4(i)&1)&&(!e.job||e.job.done||e.crew.length===1)&&(p4(e,i,t),e.events.push({is:`job`}))}else if(n.startsWith(`sea:`)){if(e.job&&!e.job.done&&e.crew.length>1)return;let t=uy();if(dy(n.slice(4)),uy()===t)return;e.job&&[e.job.from,...e.job.loads.map(e=>e.to)].some(e=>J[e].water===24)?m4(e,null):m4(e,e.job),e.events.push({is:`sea`})}else if(n===`leave`)u3(e,r);else if(s3(e,t,1.3)===n){if(n===`walk`)u3(e,r);else if(n===`tow`){let t=e.job.tow;t.on=t.slack=!0,e.storm<.05&&e.job.seconds<t.due&&(t.early=!0),e.events.push({is:`tow`})}else if(n===`pump`){let t=e.job;t.water=Math.max(0,t.water-(x4(e,1)>=5?.075:.05)),r.busy=.22,e.events.push({is:t.water<.01?`dry`:`pump`})}else if(n===`lower`)e.crane.moving=`down`;else if(n===`raise`)e.crane.moving=`up`;else if(n===`stoke`)e.engine.heat+=.16,e.events.push({is:`stoke`}),e.engine.heat>1&&x4(e,2)>=6&&(e.engine.heat=1),e.engine.heat>1&&(e.engine.heat=.25,e.engine.steam=x4(e,2)>=5?1:x4(e,2)>=2?2.5:5,e.events.push({is:`steam`}));else if(n===`mend`){let t=e.job.lamps[v4(e)],n=E0(e.boat,t.x,e.boat.y,t.z).x<0?-1:1;r.post=`mend`,r.x=n*1.15,r.z=i3[r.coat%4],r.speed=0,r.busy=0,r.face=n*Math.PI/2}else if(n===`strike`){let t=v4(e),n=e.job.lamps[t],i=y4(e.t),a=S4(e),o=i>a[0]&&i<a[1];if(n.fix=Math.min(1,n.fix+(o?.17:.06)),n.fix>.995&&(n.fix=1),r.busy=o?.35:.8,o&&e.job.clean++,e.events.push({is:`strike`,lamp:t,good:o}),n.fix===1){e.events.push({is:`mended`,lamp:t});for(let t of e.crew)t.post===`mend`&&(t.post=`walk`,t===r&&!a3(e,`helm`)&&Object.assign(t,{post:`helm`,...g0,face:0}))}}else if(n===`climb`)Object.assign(r,{post:`climb`,x:0,z:0,speed:0});else if(n===`tune`)Object.assign(r,{post:`lens`,x:e3(e),z:1,speed:0});else if(n===`lock`){let t=e.job,n=t.mirrors[r.x],i=w4(n),a=i>=E4;if(i<.64){e.events.push({is:`dim`});return}n.set=!0,a&&t.clean++,Object.assign(r,{post:`climb`,x:0,z:1}),e.events.push({is:`lock`,mirror:t.mirrors.indexOf(n),good:a})}else if(n===`ignite`){let t=e.job;t.shining=!0,t.unload=8,e.lit|=1<<t.tower,e.events.push({is:`light`,tower:t.tower})}else{let[e,,t]=o3.find(e=>e[1]===n);r.post=e,r.x=t.x,r.z=t.z,r.speed=0,r.face=e===`winch`?-2.2:e===`engine`?Math.PI/2:0}}}}function l3(e){let{x:t,z:n}=d4(``,``,e.coat);Object.assign(e,{post:`walk`,x:t,z:n,speed:0})}function u3(e,t){t.post===`lens`?Object.assign(t,{post:`climb`,x:0,z:1}):t.post===`climb`?l3(t):(t.post===`helm`&&(t.face=Math.PI),t.post===`winch`&&e.crane.moving===`down`&&(e.crane.moving=`up`),t.post=`walk`,t.speed=0)}var d3=e=>T0(e.boat,e.crane.x,_2,e.crane.z).y-e.crane.rope;function f3(e){let t=-1,n=1e9;if(e.job){let r=T0(e.boat,h0.x,0,h0.z);e.job.loads.forEach((e,i)=>{let a=Math.hypot(e.x-r.x,e.z-r.z);e.at===`sunk`&&a<n&&(n=a,t=i)})}return{i:t,d:n}}var p3=e=>e.engine.steam>0?.5:1+(x4(e,2)>=4?1.1:x4(e,2)>=3?.9:.7)*e.engine.heat,m3={x:0,y:0},h3={throttle:0,steer:0};function g3(e,t){for(let n of[...e.crew]){let r=t[n.id]?.press;r&&c3(e,n.id,r)}let n=n=>{let r=a3(e,n);return r&&t[r.id]},r=n2,i=e.boat,a=e.crane,o=e.job?.loads??[];e.t+=r;let s=e.job&&!e.job.done?e.job.kind===`storm`?1:e.job.tow&&e.job.seconds>e.job.tow.due?.6:0:0;s>.5&&!e.storm&&e.events.push({is:`weather`}),e.storm=s>e.storm?Math.min(s,e.storm+r/40):Math.max(s,e.storm-r/15),Sy(e.lit,e.storm);let c={roll:0,pitch:0,sink:0},l=(e,t,n)=>{c.roll-=e*t*.03,c.pitch+=e*n*.012,c.sink+=e*.03};for(let e of o)e.at===`deck`&&l(u2[e.kind].mass,e.x,e.z);e.job&&(c.sink+=e.job.water*.22),a.load>=0&&l(u2[o[a.load].kind].mass*(d3(e)<wy(a.px,a.pz,e.t)?.45:1),a.x,a.z);let u=n(`helm`)?.steer??h3,d=e.engine;d.steam=Math.max(0,d.steam-r),d.heat=Math.max(0,d.heat-(x4(e,2)>=1?.033:.05)*r);let f=i.u;if(!a3(e,`helm`)||a3(e,`winch`)&&!u.throttle&&!u.steer){let t=Math.exp(-r*1.3);i.u*=t,i.v*=t,i.yaw*=t;let n=f3(e),s=v4(e),c=s>=0?e.job.lamps[s]:n.d<10?o[n.i]:null;if(c&&Math.abs(i.u)<1.2&&a.load<0&&a.moving===`no`){let e=E0(i,c.x,i.y,c.z),t=e.x<0?-1:1,n=e.x-t*3.1,a=e.z+1.9,o=Math.hypot(n,a);if(o>.25){let e=Math.min(1.1,o)*r/o,t=i.heading;i.x+=(n*Math.cos(t)+a*Math.sin(t))*e,i.z+=(-n*Math.sin(t)+a*Math.cos(t))*e}}}let p=l2(i,u,e.t,e.rocks,c,function(e){let t=h2[t3(e)],n=e.boat,r=Math.min(1,Math.max(0,Cy(n.x,n.z)-t.sea-(x4(e,0)>=5?.3:0))),i=my(n);return p3(e)*t.push*(x4(e,0)>=4?1.12:1)*(1-.45*r)*(1-i*(1-t.ice)*.95)*(e.job?.tow?.on?t.tow:1)*(1-.6*Math.max(0,(e.job?.water??0)-.35))}(e),{turn:x4(e,0)>=1?1.18:1,brake:x4(e,0)>=2?1.6:1});p>1.2&&e.events.push({is:`hit`,force:p}),e.job&&!e.job.done&&(e.job.tow&&function(e,t){let n=e.boat;if(!t.on)return;let r=n.x-Math.sin(n.heading)*4,i=n.z-Math.cos(n.heading)*4,a=r-t.x,o=i-t.z,s=Math.hypot(a,o)||1e-6;if(s>13){let r=s-13,i=r/n2,c=a/s,l=o/s;if(t.slack&&i>3.4*(x4(e,0)>=6?2:1)){t.on=!1,t.snaps++,n.u*=.6,e.events.push({is:`snap`});return}t.slack=!1,t.x+=c*r,t.z+=l*r;let u=Math.atan2(c,l),d=Math.atan2(Math.sin(u-t.face),Math.cos(u-t.face));t.face+=d*Math.min(1,r*.35)}else s<11.8&&(t.slack=!0);for(let n of e.rocks){let e=t.x-n.x,r=t.z-n.z,i=Math.hypot(e,r)||1e-6;i<n.r+2&&(t.x=n.x+e/i*(n.r+2),t.z=n.z+r/i*(n.r+2))}}(e,e.job.tow),e.job.kind===`storm`&&function(e,t){let n=t.water,r=Cy(e.boat.x,e.boat.z);t.water=Math.min(1,t.water+n2*Math.min(1.4,r)*(.0025+.0035*Math.min(1,Math.abs(e.boat.u)/11))),n<.7&&t.water>=.7&&e.events.push({is:`swamped`})}(e,e.job));for(let n of e.crew)_3(e,n,t[n.id]?.move??m3);(function(e,t){let n=n2,r=e.boat,i=e.crane,a=e.job?.loads??[],o=i.load>=0?a[i.load]:null,s=o&&u2[o.kind],c=!!a3(e,`winch`);if(c&&i.moving===`no`){let r=(o?1.7:2.4)*(x4(e,1)>=1?1.25:1)*n;i.x-=t.x*r,i.z+=t.y*r}else!c&&!o&&i.moving===`no`&&(i.x+=(0-i.x)*n*1.5,i.z+=(-3.1-i.z)*n*1.5);let l=i.x-h0.x,u=i.z-h0.z,d=e4(Math.hypot(l,u),b2,y2),f=e4(Math.atan2(l,-u),-2.05,x2);i.x=h0.x+Math.sin(f)*d,i.z=h0.z-Math.cos(f)*d;let p=T0(r,i.x,_2,i.z),m=T2/Math.max(1.2,i.rope),h=p.y-i.rope<wy(i.px,i.pz,e.t);i.vx+=(-(i.px-p.x)*m-i.vx*(h?3.5:1.3))*n,i.vz+=(-(i.pz-p.z)*m-i.vz*(h?3.5:1.3))*n,i.px+=i.vx*n,i.pz+=i.vz*n;let g=i.px-p.x,_=i.pz-p.z,v=Math.hypot(g,_),y=Math.min(i.rope*.7,1.6);if(v>y&&(i.px=p.x+g/v*y,i.pz=p.z+_/v*y,i.vx=r.u*Math.sin(r.heading),i.vz=r.u*Math.cos(r.heading)),i.moving===`up`){i.rope-=(x4(e,1)>=1?2.4:1.9)/(1+(x4(e,1)>=4?.1:.3)*(s?.mass??0))*n,i.rope<=1.05&&(i.rope=v2,i.moving=`no`);return}if(i.moving!==`down`)return;let b=p.y-i.rope;i.rope+=2.1*n;let x=p.y-i.rope,S=wy(i.px,i.pz,e.t),C=E0(r,i.px,x,i.pz);if(b>S&&x<=S&&!C0(C.x,C.z)&&e.events.push({is:`splash`,force:o?2:.7}),o&&s){if(C0(C.x,C.z)){if(C.y-s.h>.62)return;Object.assign(o,{at:`deck`,x:C.x,z:C.z,vx:0,vz:0,face:o.face-r.heading}),w0(o,s.r),i.load=-1,i.moving=`up`,e.events.push({is:`thud`,force:1+s.mass},{is:`aboard`,load:a.indexOf(o)})}else x<S-1&&(Object.assign(o,{at:`sunk`,x:i.px,z:i.pz}),i.load=-1,i.moving=`up`);return}let w=1;for(let[t,o]of a.entries()){if(o.at!==`sunk`&&o.at!==`deck`)continue;let a=o.at===`sunk`?{x:o.x,y:h4(o,e.t),z:o.z}:T0(r,o.x,q+u2[o.kind].h,o.z),s=a.x-i.px,c=a.z-i.pz,l=Math.hypot(s,c),u=u2[o.kind].r+(x4(e,1)>=2?.8:.5);if(l<u+.4&&x-a.y<(o.at===`sunk`?1+(u2[o.kind].deep??1):2)&&(w=Math.max(w,u2[o.kind].deep??1),i.px+=s*n*4,i.pz+=c*n*4),l<u&&x<=a.y+.1){o.at===`deck`&&(o.face+=r.heading),o.at=`hook`,i.load=t,i.moving=`up`,e.events.push({is:`grab`,load:t});return}}(C0(C.x,C.z)?C.y<=.72:x<S-1.6-w)&&(i.moving=`up`,e.events.push({is:`miss`}))})(e,n(`winch`)?.move??m3),function(e,t){let n=e.lamp;if(n.on=!!a3(e,`lamp`),n.on){n.x-=t.x*30*n2,n.z+=t.y*30*n2;let e=e4(Math.atan2(n.x,n.z),-2.2,2.2),r=e4(Math.hypot(n.x,n.z),12,62);n.x=Math.sin(e)*r,n.z=Math.cos(e)*r}let r=e.boat,i=Math.sin(r.heading),a=Math.cos(r.heading),o=r.x+n.x*a+n.z*i,s=r.z-n.x*i+n.z*a;for(let[t,i]of(e.job?.bottles??[]).entries())i.at!==`taken`&&(Math.hypot(i.x-r.x,i.z-r.z)<5?(i.at=`taken`,e.events.push({is:`bottle`,bottle:t})):i.at===`hidden`&&(i.lit=n.on&&Math.hypot(i.x-o,i.z-s)<8?i.lit+n2:0,i.lit>.4&&(i.at=`found`,e.events.push({is:`found`,bottle:t}))))}(e,n(`lamp`)?.move??m3);let m=-9.81*Math.sin(i.roll)-i.u*i.yaw,h=T2*Math.sin(i.pitch)-(p>0?0:(i.u-f)/r),g=Math.hypot(m,h),_=o.filter(e=>e.at===`deck`),v=w2*(x4(e,0)>=3?1.25:1)*(e.job?.kind===`storm`?1.7:1);for(let e of _){if(p>2&&(e.vz+=p*.35),g>v*T2){let t=(1-v*.8*T2/g)*r;e.vx+=m*t,e.vz+=h*t}else{let t=Math.hypot(e.vx,e.vz),n=t>0?Math.max(0,t-5*r)/t:0;e.vx*=n,e.vz*=n}e.x+=e.vx*r,e.z+=e.vz*r}for(let[e,t]of _.entries())for(let n of _.slice(e+1)){let e=n.x-t.x,r=n.z-t.z||1e-4,i=Math.hypot(e,r),a=u2[t.kind].r+u2[n.kind].r;if(i>=a)continue;let o=(a-i)/i/2;t.x-=e*o,t.z-=r*o,n.x+=e*o,n.z+=r*o;let s=(t.vx+n.vx)/2,c=(t.vz+n.vz)/2;t.vx=n.vx=s,t.vz=n.vz=c}for(let t of _){let n=t.x,r=t.z,a=w0(t,u2[t.kind].r),s=t.x-n,c=t.z-r,l=Math.hypot(s,c);if(l<1e-5)continue;let u=-(t.vx*s+t.vz*c)/l;if(!(u<=0)){if(a&&u>E2*(e.job?.kind===`storm`?1.6:1)){let n=T0(i,t.x+Math.sign(t.vx)*2.4,0,t.z-(t.vz<0&&t.z<-3?1.5:0));Object.assign(t,{at:`sunk`,x:n.x,z:n.z,vx:0,vz:0}),t.knocks++,e.events.push({is:`splash`,force:3},{is:`lost`,load:o.indexOf(t)})}else u>(x4(e,1)>=6?1.8:1.1)&&(t.knocks++,e.events.push({is:`thud`,force:u})),t.vx+=s/l*u,t.vz+=c/l*u}}e.job&&!e.job.done&&function(e,t){t.seconds+=n2;let n=e.boat;t.unload=Math.max(0,t.unload-n2);let r=t.loads.findIndex(e=>e.at===`quay`),i=t.loads.findIndex(e=>e.at===`deck`&&u4(n,e.to));if(!t.unload&&r>=0&&u4(n,t.from)){let n=t.loads[r],[i,a]=y3[r];Object.assign(n,{at:`deck`,x:i,z:a,vx:0,vz:0}),w0(n,u2[n.kind].r),t.unload=.75,e.events.push({is:`stowed`,load:r})}else!t.unload&&i>=0&&(t.loads[i].at=`home`,t.unload=.75,e.events.push({is:`home`,load:i}));if(t.loads.every(e=>e.at===`home`)&&t.lamps.every(e=>e.fix===1)&&(t.tower<0||t.shining)&&(!t.tow||v3(e,t,t.tow))&&!t.unload){t.done=!0;for(let t of e.crew)(t.post===`climb`||t.post===`lens`)&&(l3(t),a3(e,`helm`)||Object.assign(t,{post:`helm`,...g0,face:0}));e.events.push({is:`done`})}}(e,e.job)}function _3(e,t,n){if(t.busy=Math.max(0,t.busy-n2),t.post===`pump`&&(e.job?.kind!==`storm`||e.job.done)&&u3(e,t),t.post===`climb`){t.speed=Math.abs(n.y)*2,t.z=e4(t.z+n.y*r3*n2,0,1),t.z>.9995&&(t.z=1);return}if(t.post===`lens`){let r=e.job?.mirrors[t.x];r&&!r.set&&(r.a=e4(r.a+n.x*.5*n2,-1,1)),t.speed=0;return}if(t.post!==`walk`){t.speed=0;return}let r=Math.min(1,Math.hypot(n.x,n.y));if(t.speed+=(r*S2-t.speed)*(1-Math.exp(-n2*12)),r>.05){let e=Math.atan2(-n.x,n.y),r=Math.atan2(Math.sin(e-t.face),Math.cos(e-t.face));t.face+=r*(1-Math.exp(-n2*14)),t.x-=n.x/Math.hypot(n.x,n.y)*t.speed*n2,t.z+=n.y/Math.hypot(n.x,n.y)*t.speed*n2}for(let n of e.job?.loads??[])if(n.at===`deck`){let e=t.x-n.x,r=t.z-n.z,i=Math.hypot(e,r)||1e-6,a=u2[n.kind].r*.85+C2;if(i<a){let o=a-i;t.x+=e/i*o*.6,t.z+=r/i*o*.6,n.x-=e/i*o*.4,n.z-=r/i*o*.4}}w0(t,C2)}var v3=(e,t,n)=>{let r=J[t.from].dock;return n.on&&Math.abs(e.boat.u)<2&&Math.hypot(n.x-r.x,n.z-r.z)<r.r+18},y3=[[-.75,-2.9],[.75,-2.9],[-.95,-1.6]],b3=(e,t)=>Math.round(Math.round(u2[t.kind].value*Math.max(.5,1-.1*t.knocks))*(e.kind===`courier`||e.kind===`double`?.6:e.kind===`storm`?1.5:1));function x3(e){let t=e.loads.filter(e=>e.at===`home`).map(t=>({name:u2[t.kind].name,note:t.knocks?`${t.knocks} ${t.knocks>1?`knocks`:`knock`}`:`Perfect condition`,coins:b3(e,t)})),n=e.lamps.filter(e=>e.fix===1).length;return n&&t.push({name:`Buoys lit again`,note:`${n} of ${e.lamps.length}`,coins:n*40}),e.tow&&e.done&&(t.push({name:`Boat and crew saved`,note:`Home to ${J[e.from].name}`,coins:260}),e.tow.early&&t.push({name:`Before the weather turned`,note:`Line made fast in time`,coins:60}),e.tow.snaps||t.push({name:`A steady hand`,note:`The line never broke`,coins:40})),e.shining&&t.push({name:`The light of ${nv[e.tower].name}`,note:`It shines for good`,coins:300}),e.clean&&e.tower>=0?t.push({name:`Perfect mirrors`,note:`${e.clean} of 3`,coins:e.clean*20}):e.clean&&t.push({name:`Clean hits`,note:`${e.clean} in the green`,coins:e.clean*3}),T3(e)&&t.push({name:`Messages in bottles`,note:`Found at sea`,coins:T3(e)}),t}var S3=e=>x3(e).reduce((e,t)=>e+t.coins,0),C3=e=>e.tow?!e.tow.snaps&&e.tow.early:e.lamps.length?e.clean>=e.lamps.length*5:e.clean>=e.mirrors.length&&e.loads.every(e=>!e.knocks);function w3(e){let t=e.job,n=e.boat;if(!t||t.done)return null;if(t.tow)return t.tow.on?J[t.from].dock:t.tow;let r=e=>e.reduce((e,t)=>!e||Math.hypot(t.x-n.x,t.z-n.z)<Math.hypot(e.x-n.x,e.z-n.z)?t:e,null);if(t.loads.some(e=>e.at===`quay`))return J[t.from].dock;if(t.lamps.some(e=>e.fix<1))return r([...t.lamps.filter(e=>e.fix<1),...t.loads.filter(e=>e.at===`deck`).map(e=>J[e.to].dock)]);if(t.tower>=0&&t.loads.every(e=>e.at===`home`))return J[fv(t.tower)].dock;let i=f3(e);return i.i>=0?t.wreck&&Math.hypot(n.x-t.wreck.x,n.z-t.wreck.z)>45&&i.d>45?t.wreck:{x:t.loads[i.i].x,z:t.loads[i.i].z}:r(t.loads.filter(e=>e.at===`deck`).map(e=>J[e.to].dock))}var T3=e=>e.bottles.filter(e=>e.at===`taken`).length*20;function E3(e,t=e.crew[0].id){let n=e.job,r=e.boat,i=_4(e,t)?.post??`walk`,a=a3(e,`helm`),o=a3(e,`winch`);if(!n||n.done)return{text:`No job. Sail as you like`,to:null};let s=w3(e);if(i===`mend`)return{text:`Hit when the needle is in the green`,to:null};if(i===`climb`||i===`lens`){let r=_4(e,t),a=n.mirrors.filter(e=>!e.set).length;return i===`lens`?{text:w4(n.mirrors[r.x])>=.64?`Bright! Lock it`:`Turn left or right until it is bright`,to:null}:{text:n.shining?`It shines again!`:r.z<1?`Push up to climb`:a?e3(e)>=0?`Set the mirrors: ${a} to go`:`Your friends set the mirrors`:`All set. Light it!`,to:null}}if(n.tower>=0&&n.loads.every(e=>e.at===`home`)&&i!==`engine`&&i!==`lamp`)return n.shining?{text:`It shines again!`,to:null}:C4(e)?{text:i===`helm`?`Tap Climb to go up the tower`:`Step away from the stations, then Climb`,to:null}:{text:`Stop close to ${nv[n.tower].name}`,to:s};if(i===`pump`)return{text:n.water>.7?`Quick! Pump it out`:n.water<.01?`Dry! Back to the wheel`:`Tap to pump the water out`,to:s};if(n.kind===`storm`&&n.water>.55&&i!==`engine`&&i!==`lamp`&&!a3(e,`pump`))return{text:i===`helm`&&e.crew.length>1?`Water in the boat! Someone to the pump`:i===`helm`?`Water in the boat! Walk to the pump`:`Go to the pump, beside the wheelhouse`,to:s};if(n.tow&&i!==`engine`&&i!==`lamp`){let t=n.tow,o=Math.hypot(t.x-r.x,t.z-r.z);if(t.on){let e=J[n.from].dock;return{text:i===`helm`?Math.hypot(r.x-e.x,r.z-e.z)<e.r+40?`Slow down and stop at the harbour`:t.slack?`Gently now, until the line is tight`:`Tow it to ${J[n.from].name}`:a?`Keep an eye on the line`:`Go to the wheel to sail`,to:s}}return n3(e)?{text:i===`helm`?`Tap Tow to throw the line`:`Step away from the stations, then Tow`,to:s}:{text:i!==`helm`&&!a?`Go to the wheel to sail`:o<40?`Stop beside the boat`:n.seconds<t.due?`Hurry, before the weather turns`:`They still wait for you. Go on`,to:s}}if(n.lamps.some(e=>e===s)&&i!==`engine`&&i!==`lamp`){let t=s?Math.hypot(s.x-r.x,s.z-r.z):0;return v4(e)>=0?{text:i===`helm`?`Tap Repair to fix the lamp`:`Step away from the stations, then Repair`,to:s}:{text:i===`helm`?t<25?`Stop beside the dark buoy`:`Sail to the dark buoy`:a?`Stoke, or take the light`:`Go to the wheel to sail`,to:s}}if(n.loads.some(e=>e.at===`quay`)&&i!==`engine`&&i!==`lamp`)return{text:u4(r,n.from)?`Hold still, it is coming aboard`:`Fetch ${n.tower>=0?`the parts`:`the post`} at ${J[n.from].name}`,to:u4(r,n.from)?null:s};let c=n.loads.filter(e=>e.at===`sunk`).length,l=n.loads.filter(e=>e.at===`deck`).length,u=f3(e),d=u.i>=0?{x:n.loads[u.i].x,z:n.loads[u.i].z}:null,f=!c&&l>0&&e.crane.load<0,p=f||!d?s:d,m=J.find(e=>e.dock===p);if(i===`engine`)return{text:e.engine.steam>0?`Too hot! Let it cool`:e.engine.heat>.72?`Careful, nearly too hot`:`Stoke, but mind the red`,to:p};if(i===`lamp`)return{text:n.bottles.some(e=>e.at===`found`)?`Point the way to the bottle`:n.bottles.some(e=>e.at===`hidden`)?`Sweep the sea for bottles`:`Bottles found. Light the way`,to:p};if(e.crane.load>=0)return{text:i===`winch`?`Swing it over the deck, then lower`:o?`Hold still, the crane is lifting`:`Something is still on the hook`,to:null};if(f){if(i!==`helm`)return{text:a?`All aboard! Under way`:`All aboard! Back to the wheel`,to:null};let e=!!p&&Math.hypot(r.x-p.x,r.z-p.z)<(m?.dock.r??0)+25;return p!==uv||n.kind===`courier`||n.kind===`double`?{text:e?p===uv?`Stop at the quay`:`Stop close to the shore`:`Next stop: ${m?.name}`,to:p}:e?{text:`Stop at the quay to unload`,to:p}:{text:`Take it home. Turn gently`,to:p}}return i===`winch`?{text:u.d<7?`Hook over the glow, then lower`:a?`Wait for a glow to come close`:`Too far. Sail closer to a glow`,to:p}:u.d<11?i===`walk`?{text:o?`Tap the sea to point the way`:`Walk to the crane`,to:null}:{text:Math.abs(r.u)>2?`Slow down beside the glow`:o?`Hold still for the crane`:e.crew.length>1?`Hold here for the crane`:`Leave the wheel and go to the crane`,to:p}:i===`walk`?{text:a?`Stoke, or take the light`:`Go to the wheel to sail`,to:p}:{text:u.d>60&&n.wreck?`Sail to the wreck`:`Stop beside a glow`,to:p}}function e6(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new ts;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=t6(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=t6(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function t6(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new po(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var n6=[{name:`Deckhand`,xp:0,opens:`Post rounds, buoy repairs and wrecks`},{name:`Bosun’s Mate`,xp:200,opens:`Big wrecks, and a mate’s cap`},{name:`Bosun`,xp:900,opens:`The dark lighthouses, and a bosun’s hat`},{name:`Skipper`,xp:2700,opens:`Rescues, the tugboat, Moon Skerry and Amber Reach`},{name:`Salvor`,xp:6750,opens:`Deep wrecks, storm runs and Slate Teeth`},{name:`Captain`,xp:13500,opens:`The cutter, two jobs in one trip, Whale Deep and Thunder Shelf`},{name:`Master`,xp:27e3,opens:`The icebreaker and the Frozen North`},{name:`Harbourmaster`,xp:45e3,opens:`Your own harbour, and the uncharted waters`}],r6=n6.length-1,i6={courier:30,repair:30,salvage:70,bigwreck:110,relight:200,rescue:65,deep:115,storm:100,double:65},a6={courier:0,repair:0,salvage:0,bigwreck:1,relight:2,rescue:3,deep:4,storm:4,double:5},o6=e=>n6.reduce((t,n,r)=>e>=n.xp?r:t,0),s6=[2,2,2,3,...[3,4,5,5,6].flatMap(e=>[e,e,e,e])],c6=xv.map((e,t)=>t?s6[e.lights[0]]??r6:0),l6=e=>e.lit|(o6(e.xp)>=r6?iv:0),u6=e=>nv.findIndex((t,n)=>!(e>>n&1)),d6=[{name:`Helm`,levels:[`The boat turns tighter`,`The brake bites harder`,`Cargo holds better on deck`,`The boat runs faster`,`Rough water slows it less`,`A tow line takes twice the jerk`]},{name:`Deck`,levels:[`The crane works faster`,`The hook grabs from further away`,`A wider green when mending`,`Heavy loads come up faster`,`The pump throws out more`,`Cargo takes small bumps without harm`]},{name:`Engine`,levels:[`The fire burns longer`,`Too hot? Steam is back twice as soon`,`A full fire pushes harder`,`And harder still`,`Steam is back in a second`,`The fire never gets too hot`]}],f6=[1,1,1,4,8,15],p6=e=>e.skill.reduce((e,t)=>e+f6.slice(0,t).reduce((e,t)=>e+t,0),0),m6=e=>Math.min(d6.length*f6.reduce((e,t)=>e+t,0),Math.floor(e/500)),h6=e=>m6(e.xp)-p6(e);function g6(e,t,n){let r=e.skill[t]+n;r>=0&&r<=d6[t].levels.length&&(n<0||h6(e)>=f6[e.skill[t]])&&(e.skill[t]=r)}var _6=[{name:`Quay lanterns`,cost:300,note:`Warm lights along the water`},{name:`Café`,cost:800,note:`Parasols and warm windows on the quay`},{name:`Workshop`,cost:1600,note:`Smoke from the chimney again`},{name:`Music hall`,cost:3e3,note:`A little tune when you are near`},{name:`Big wheel`,cost:5e3,note:`You will see it from far away`},{name:`Shipyard`,cost:1e4,note:`A slipway with a boat of its own`,rank:4},{name:`House on the hill`,cost:2e4,note:`A home of your own, with your flag on the roof`,rank:7}],v6=(e,t)=>!!(e>>t&1),y6=e=>String(e??``).replace(/[^\p{L}\p{M}\p{N} .,'’!&-]+/gu,` `).replace(/\s+/g,` `).trim().slice(0,18),b6=[`paint`,`flag`,`hat`,`horn`,`pet`],x6=(e,t)=>t.map(([t,n,r],i)=>({id:e+i,slot:e,n:i,name:t,rarity:n,colors:r})),S6={paint:x6(`paint`,[[`Harbour blue`,`start`,[`#7c2f2a`,`#8d3630`,`#1f5673`,`#f1e2c3`,`#1f5673`]],[`Tomato red`,`common`,[`#2f3a44`,`#3a4752`,`#c8452f`,`#f1e2c3`,`#c8452f`]],[`Moss green`,`common`,[`#5b3a26`,`#6b4630`,`#4f7a4a`,`#f1e2c3`,`#3f6540`]],[`Sunflower`,`common`,[`#26415a`,`#2f4d69`,`#e9b23a`,`#fff3dc`,`#26415a`]],[`Raspberry`,`common`,[`#3b2a44`,`#4a3555`,`#b83e72`,`#ffe3ea`,`#8d2d58`]],[`Black and gold`,`rare`,[`#5a3a1a`,`#7a4f22`,`#1c2026`,`#e8b84a`,`#1c2026`]],[`Firefly glow`,`legendary`,[`#1a6f6a`,`#22908a`,`#3fd6c2`,`#d8fff2`,`#3fd6c2`]]]),flag:x6(`flag`,[[`Harbour red`,`start`,[`#c8452f`,`#f3e6cc`]],[`Sea stripes`,`common`,[`#2f6f9f`,`#f3f6f8`,`#2f6f9f`]],[`Lemon and mint`,`common`,[`#f2d14a`,`#7fce8c`]],[`Black and white`,`common`,[`#22262c`,`#f3f6f8`,`#22262c`]],[`Sunset`,`common`,[`#7a3f8a`,`#e8694c`,`#ffc873`]]]),hat:x6(`hat`,[[`Rain hood`,`start`],[`Straw hat`,`uncommon`],[`Bobble hat`,`uncommon`],[`Cook’s hat`,`uncommon`],[`Mate’s cap`,`rank`],[`Bosun’s hat`,`rank`],[`Skipper’s hat`,`rank`],[`Salvor’s helmet`,`rank`],[`Captain’s hat`,`rank`],[`Master’s fur hat`,`rank`],[`Harbourmaster’s crown`,`rank`]]),horn:x6(`horn`,[[`Harbour horn`,`start`],[`Goose honk`,`uncommon`],[`Grand liner`,`uncommon`]]),pet:x6(`pet`,[[`No pet`,`start`],[`Ship’s cat`,`rare`],[`Friendly whale`,`legendary`]])},C6=b6.flatMap(e=>S6[e]),w6=e=>C6.find(t=>t.id===e),T6=[[`legendary`,.01],[`rare`,.07],[`uncommon`,.22],[`common`,.7]],E6=()=>({paint:0,flag:0,hat:0,horn:0,pet:0}),eb=e=>{let t=E6();return Array.isArray(e)&&b6.forEach((n,r)=>{S6[n][e[r]]&&(t[n]=e[r])}),t},tb=e=>{let t=(t,n)=>{let r=Array.isArray(e)?e[t]:0;return Number.isInteger(r)&&r>=0&&r<=n?r:0};return{wear:eb(e),skill:[t(5,6),t(6,6),t(7,6)],town:t(8,(1<<_6.length)-1),hull:t(9,h2.length-1),rank:t(10,r6),home:y6(Array.isArray(e)?e[11]:``)}},nb=e=>[...(e=>b6.map(t=>e[t]))(e.wear),...e.skill,e.town,e.hull,e.rank,e.home],rb=()=>({v:1,coins:0,xp:0,jobs:0,dry:0,has:[],wear:E6(),tips:[],skill:[0,0,0],lit:0,town:0,oil:0,hull:0,home:``,sea:``}),ib=e=>typeof e==`number`&&Number.isFinite(e)&&e>0?Math.floor(e):0;function ab(e){let t;try{t=JSON.parse(e??``)}catch{return rb()}if(!t||typeof t!=`object`)return rb();let n={v:1,coins:ib(t.coins),xp:ib(t.xp),jobs:ib(t.jobs),dry:ib(t.dry),has:[],wear:E6(),tips:Array.isArray(t.tips)?t.tips.filter(e=>typeof e==`string`):[],skill:[0,0,0],lit:ib(t.lit)&rv,town:ib(t.town)&(1<<_6.length)-1,oil:Math.min(3,ib(t.oil)),hull:Math.min(h2.length-1,ib(t.hull)),home:y6(t.home),sea:t.sea?cy(t.sea):``};Array.isArray(t.skill)&&t.skill.slice(0,3).forEach((e,t)=>{for(let r=Math.min(ib(e),9);r>0;r--)g6(n,t,1)}),Array.isArray(t.has)&&(n.has=[...new Set(t.has.filter(e=>typeof e==`string`&&w6(e)))]);for(let e of b6){let r=S6[e][t.wear?.[e]];r&&ob(n,r)&&(n.wear[e]=r.n)}return n}var ob=(e,t)=>t.rarity===`start`||e.has.includes(t.id),sb=e=>e.some(e=>e>=r6)&&e.some(e=>e<3);function cb(e,t,n=Math.random,r=!1){let i=m6(e.xp),a=o6(e.xp),o=C3(t),s=Math.round(i6[t.kind]*(o?1.2:1)*(r?1.2:1)),{find:c,again:l}=function(e,t){let n=e.dry>=9?.08:1,r=t()*n,i=`common`;for(let[e,t]of T6){if(r<t){i=e;break}r-=t}let a=C6.filter(e=>e.rarity===i),o=a.filter(t=>!ob(e,t)),s=o.length?o:a;return{find:s[Math.min(s.length-1,Math.floor(t()*s.length))],again:!o.length}}(e,n),u=S3(t);e.coins+=u+(l?25:0),e.xp+=s,e.jobs++,e.dry=c.rarity===`rare`||c.rarity===`legendary`?0:e.dry+1,l||e.has.push(c.id);let d=t.shining&&!(e.lit>>t.tower&1)?t.tower:-1;d>=0?(e.lit|=1<<d,e.oil=0):t.tower<0&&(e.oil=Math.min(3,e.oil+1));let f=o6(e.xp);for(let t=a+1;t<=f;t++){let n=`hat${t+3}`;e.has.includes(n)||e.has.push(n)}return{coins:u,xp:s,clean:o,was:a,rank:f,find:c,again:l,points:m6(e.xp)-i,light:d,taught:r}}function Y(e,t,n=[0,0,0],r=[0,0,0],i=[1,1,1]){let a=e.index?e.toNonIndexed():e.clone();for(let e of Object.keys(a.attributes))e!==`position`&&a.deleteAttribute(e);a.applyMatrix4(new Cr().compose(new V(...n),new tr().setFromEuler(new oi(...r)),new V(...i)));let o=new U(t),s=a.attributes.position.count,c=new Float32Array(s*3);for(let e=0;e<s;e++)o.toArray(c,e*3);return a.setAttribute(`color`,new po(c,3)),a.computeVertexNormals(),a}var X=(e,t,n)=>new su(e,t,n),Z=(e,t,n,r=10)=>new lu(e,t,n,r),lb=(e=.65)=>new yd({vertexColors:!0,flatShading:!0,roughness:e,side:2});function ub(e,t=!0){let n=new vc(e6(e),lb());return n.castShadow=n.receiveShadow=t,n}function db(e=[`#7c2f2a`,`#8d3630`,`#1f5673`,`#f1e2c3`,`#1f5673`],t=`#b98a58`){let n=[],r=(e,t)=>{let n=Math.max(0,e[0]-1.5)*.12;return[[0,-.75+n,e[0]],[e[1]*.72,-.45+n,e[0]],[e[1]*.93,.1,e[0]],[e[1]*.99,e[2]-.34,e[0]],[e[1]*1.03,e[2]-.2,e[0]],[e[1],e[2],e[0]]][t]};e.forEach((e,t)=>{let i=[];for(let e=0;e+1<d0.length;e++)for(let n of[1,-1]){let[a,o,s,c]=[r(d0[e],t),r(d0[e+1],t),r(d0[e+1],t+1),r(d0[e],t+1)].map(e=>[e[0]*n,e[1],e[2]]);i.push(...a,...o,...s,...a,...s,...c)}let a=r(d0[0],t),o=r(d0[0],t+1);i.push(a[0],a[1],a[2],o[0],o[1],o[2],-o[0],o[1],o[2],a[0],a[1],a[2],-o[0],o[1],o[2],-a[0],a[1],a[2]),n.push(Y(new ts().setAttribute(`position`,new go(i,3)),e))});let i=[],a=[];for(let e=0;e+1<d0.length;e++){let[t,n,r]=d0[e],[o,s,c]=d0[e+1],l=n*.97,u=s*.97;i.push(l,q,t,-l,q,t,u,q,o,-l,q,t,-u,q,o,u,q,o);for(let e of[1,-1]){let i=(n+.05)*e,l=Math.max(0,n-.13)*e,u=(s+.05)*e,d=Math.max(0,s-.13)*e;a.push(i,r+.03,t,l,r+.03,t,u,c+.03,o,l,r+.03,t,d,c+.03,o,u,c+.03,o)}}let o=(e,t)=>Y(new ts().setAttribute(`position`,new go(e,3)),t);return n.push(o(i,t),o(a,`#8a5a34`),Y(X(2.6,.07,.2),`#8a5a34`,[0,1.14,-3.98])),n}function fb(){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`rgba(255,255,255,.9)`),n.addColorStop(.25,`rgba(255,255,255,.35)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n,t.fillRect(0,0,64,64),new ru(e)}function pb(e){let t=dv[e],n=Math.hypot(t.x,t.z);return{x:t.x-t.x/n*(t.r-3.5),z:t.z-t.z/n*(t.r-3.5),y:1.75}}function mb(e=`#f2b632`,t=0){let n=new wi,r=new wi,i=`#e3a27a`,a=`#26415a`;r.add(ub([Y(Z(.17,.25,.52,10),e,[0,.62,0]),Y(Z(.255,.26,.05,10),`#d99a1e`,[0,.37,0]),Y(Z(.12,.17,.1,10),a,[0,.91,0]),Y(new W(.17,10,8),i,[0,1.07,0]),Y(new W(.03,6,5),`#d08a62`,[0,1.05,.17]),Y(new W(.022,6,5),`#2b2320`,[.06,1.1,.155]),Y(new W(.022,6,5),`#2b2320`,[-.06,1.1,.155]),...function(e,t){let n=(e,t,n)=>Y(new W(e,9,7),t,n);if(e===1)return[Y(Z(.15,.18,.13,12),`#e8c878`,[0,1.25,0]),Y(Z(.34,.36,.03,14),`#dcb964`,[0,1.18,0]),Y(Z(.183,.186,.045,12),`#c8452f`,[0,1.215,0])];if(e===2)return[Y(new W(.185,10,6,0,7,0,1.5),`#2f6f9f`,[0,1.12,-.005]),Y(Z(.195,.195,.07,12),`#f3f6f8`,[0,1.14,0]),n(.075,`#f3f6f8`,[0,1.35,0])];if(e===3)return[Y(Z(.17,.17,.16,12),`#ffffff`,[0,1.22,0]),n(.15,`#ffffff`,[.07,1.36,.02]),n(.15,`#ffffff`,[-.08,1.36,.03]),n(.15,`#f4f4f4`,[0,1.37,-.08])];if(e===7)return[Y(new W(.215,12,8),`#c98f4a`,[0,1.12,0]),Y(Z(.24,.27,.06,12),`#a8713f`,[0,.95,0]),Y(Z(.11,.11,.05,12),`#23394a`,[0,1.11,.2],[Math.PI/2,0,0]),Y(new cd(.11,.022,6,14),`#e8b84a`,[0,1.11,.215])];if(e===9)return[Y(Z(.21,.21,.16,12),`#6b4630`,[0,1.2,0]),Y(new W(.2,10,5,0,7,0,1.5),`#3f5f8a`,[0,1.26,0]),n(.09,`#6b4630`,[.19,1.03,0]),n(.09,`#6b4630`,[-.19,1.03,0]),n(.035,`#e8b84a`,[0,1.21,.21])];if(e===10)return[Y(Z(.21,.185,.13,12),`#e8b84a`,[0,1.21,0]),...[0,1,2,3,4,5].flatMap(e=>[Y(new uu(.05,.13,5),`#e8b84a`,[Math.sin(e*1.047)*.185,1.33,Math.cos(e*1.047)*.185]),n(.028,e%2?`#4fa3c7`:`#c8452f`,[Math.sin(e*1.047)*.205,1.215,Math.cos(e*1.047)*.205])]),n(.13,`#7a2f3a`,[0,1.27,0])];if(e>=4){let t=e===4?`#f7f3ea`:e===5?`#1f3550`:e===8?`#f6f3ec`:`#7a2f3a`;return[Y(Z(.24,.19,.09,14),t,[0,1.25,0]),Y(Z(.185,.185,.06,12),`#1c2026`,[0,1.18,0]),Y(Z(.17,.17,.02,12),`#1c2026`,[0,1.155,.1]),n(.035,`#e8b84a`,[0,1.21,.185]),...e>4?[Y(Z(.243,.243,.025,14),`#e8b84a`,[0,1.285,0])]:[]]}return[Y(new W(.185,10,6,0,7,0,1.45),t,[0,1.12,-.01]),Y(Z(.2,.29,.05,12),t,[0,1.13,-.04])]}(t,e),Y(X(.03,.03,.02),a,[0,.72,.21]),Y(X(.03,.03,.02),a,[0,.58,.235])]));let o=(e,t,n)=>{let r=new wi;return r.position.set(e,t,0),r.add(ub(n)),r},s=()=>[Y(Z(.075,.075,.26,7),a,[0,-.12,0]),Y(X(.14,.14,.24),`#c8452f`,[0,-.29,.035])],c=()=>[Y(Z(.06,.075,.34,7),e,[0,-.16,0]),Y(new W(.065,7,6),i,[0,-.36,0])],l=o(.1,.36,s()),u=o(-.1,.36,s()),d=o(.22,.83,c()),f=o(-.22,.83,c());r.add(d,f),n.add(r,l,u),n.scale.setScalar(1.12);let p=0,m=0;return{group:n,pose(e,t,n){let i=Math.min(.1,Math.max(0,e-m));m=e,p+=i*t*5.2;let a=Math.min(1,t/2),o=Math.sin(p);l.rotation.x=o*.85*a,u.rotation.x=-o*.85*a,d.rotation.set(-o*.7*a-n*(1.1+Math.sin(e*9)*.35),0,.18),f.rotation.set(o*.7*a-n*(1.1-Math.sin(e*9)*.35),0,-.18),r.position.y=Math.abs(Math.cos(p))*.05*a+Math.sin(e*2.2)*.008,r.rotation.z=o*.06*a,r.rotation.x=.1*a+n*.18}}}var hb=[`#f2b632`,`#e8694c`,`#4fa3c7`,`#7fb069`],gb=[{rock:`#6d6761`,shore:`#e2cf9f`,grass:`#6f8f54`,tree:[`#4f7a4a`,`#5f8a55`],kind:`pine`,stripes:[[`#b8453a`,`#efe4d0`],[`#3c5f86`,`#e9dcc0`],[`#3f7d62`,`#f0ead8`],[`#6a4f8c`,`#ece6f2`]],roofs:[`#c8452f`,`#3f4f63`,`#8d2d58`,`#4f7a4a`],walls:[`#f0e6d0`,`#e9c98c`,`#b9d3d6`,`#f3d9cf`]},{rock:`#a0714a`,shore:`#f3d08a`,grass:`#a9a24e`,tree:[`#5f9a4a`,`#79ab4f`],kind:`palm`,stripes:[[`#d98a2b`,`#fbeecb`],[`#c96a2e`,`#f7dfae`],[`#b8703c`,`#f3e3c2`],[`#e0a838`,`#8a4b2a`]],roofs:[`#d9692f`,`#b8452f`,`#e0a838`,`#8a4b2a`],walls:[`#fff0cf`,`#f7d9a0`,`#f3c9a8`,`#fbe6c4`]},{rock:`#4d525c`,shore:`#7d838c`,grass:`#5c6a5a`,tree:[`#39463f`,`#46564b`],kind:`pine`,stripes:[[`#39414d`,`#cfd6dc`],[`#7a3f3a`,`#c9ced3`],[`#55606d`,`#e6e9ec`],[`#2f3a44`,`#e3b34a`]],roofs:[`#39414d`,`#5a3f4a`,`#2f4a55`,`#6b4630`],walls:[`#b9c0c6`,`#9aa5ad`,`#d3cfc4`,`#a8b3a8`]},{rock:`#44627a`,shore:`#b9d3d6`,grass:`#4f8f86`,tree:[`#2f7a72`,`#46938a`],kind:`pine`,stripes:[[`#1f6f8a`,`#e3f1f2`],[`#2c4f9a`,`#dbe6f5`],[`#3f9a90`,`#f3f6ee`],[`#274a6b`,`#8ed0d8`]],roofs:[`#1f6f8a`,`#e0765a`,`#274a6b`,`#3f9a90`],walls:[`#eaf3f2`,`#cfe3e6`,`#f3e6cc`,`#d9ecdf`]},{rock:`#4f4660`,shore:`#8b7f97`,grass:`#6b6f52`,tree:[`#5a4a45`,`#6b5a50`],kind:`bare`,stripes:[[`#e3b52f`,`#3a3248`],[`#5a3f7d`,`#e9e0f2`],[`#c9503a`,`#3a3248`],[`#3f3a5c`,`#e3b52f`]],roofs:[`#5a3f7d`,`#c9503a`,`#3a3248`,`#e3b52f`],walls:[`#d9cfe3`,`#c2b6cf`,`#e9dcc0`,`#b9b0c2`]},{rock:`#7d92a6`,shore:`#dfeaf2`,grass:`#f4f8fb`,tree:[`#cfe0ea`,`#ffffff`],kind:`pine`,stripes:[[`#c8452f`,`#ffffff`],[`#3b7fb0`,`#ffffff`],[`#7fb6cf`,`#f4f8fb`],[`#2f4a6b`,`#dfeaf2`]],roofs:[`#f4f8fb`,`#ffffff`,`#eaf3f8`,`#f4f8fb`],walls:[`#c8584a`,`#4a7fa0`,`#d9a24a`,`#5f8f7a`]},{rock:`#6b5470`,shore:`#f3d7c4`,grass:`#5fa07a`,tree:[`#e0708f`,`#f3a7b8`],kind:`mushroom`,stripes:[[`#a63f7a`,`#fdeaf0`]],roofs:[`#7d4fa0`,`#e0708f`,`#3f9a90`,`#f2b04a`],walls:[`#fdeaf0`,`#e6f3ea`,`#efe3fa`,`#fff2d6`]}];function _b(e,t,n,r,i){let[a,o]=e.tree,s=[i,i,i];return e.kind===`palm`?[Y(Z(.13,.22,3.6*i,6),`#8a6440`,[t,r+1.7*i,n],[.12,0,.1]),...[0,1,2,3,4].map(e=>Y(new uu(.42,2.3,4),e%2?a:o,[t+Math.sin(e*1.257)*.95*i,r+3.35*i,n+Math.cos(e*1.257)*.95*i],[Math.cos(e*1.257)*1.95,0,-Math.sin(e*1.257)*1.95],[i,i,.35*i]))]:e.kind===`bare`?[Y(Z(.1,.24,2.8*i,6),a,[t,r+1.3*i,n],[.1,0,-.15]),...[0,1,2].map(e=>Y(Z(.04,.1,1.5*i,5),o,[t+Math.sin(e*2.1)*.5*i,r+(2+e*.3)*i,n+Math.cos(e*2.1)*.5*i],[Math.cos(e*2.1)*.8,0,-Math.sin(e*2.1)*.8]))]:e.kind===`mushroom`?[Y(Z(.2,.32,1.9*i,8),`#fff2e6`,[t,r+.9*i,n]),Y(new W(1.2,11,6,0,7,0,1.6),a,[t,r+1.7*i,n],[0,0,0],s),...[0,1,2,3].map(e=>Y(new W(.2*i,6,5),`#fff2e6`,[t+Math.sin(e*1.7)*.75*i,r+2.5*i,n+Math.cos(e*1.7)*.75*i]))]:[Y(Z(.14,.2,1.6*i,6),`#6b4630`,[t,r+.8*i,n]),Y(new uu(1.2,3.2,7),a,[t,r+2.8*i,n],[0,0,0],s),Y(new uu(.85,2.2,7),o,[t,r+4.1*i,n],[0,0,0],s)]}function vb(e){let t=[],n=[],r=gb[e],i=!0;dv.forEach((a,o)=>{if(av(a)!==e)return;let{x:s,z:c,r:l}=a,u=e>0&&i,d=pb(o),f=Math.atan2(-s,-c),p=(e,t)=>[s+Math.sin(f+e)*t,c+Math.cos(f+e)*t],[m,h]=p(.5,l*.22),g=Math.sin(f),_=Math.cos(f);i=!1,t.push(Y(Z(l*.92,l*1.05,4,13),r.rock,[s,-.4,c],[0,o,0]),Y(Z(l*.86,l*.94,.5,13),r.shore,[s,1.5,c],[0,o,0]),Y(Z(l*.42,l*.66,1.5,10),r.grass,[p(Math.PI,l*.16)[0],2.4,p(Math.PI,l*.16)[1]]));let v=(e,i,a,o=2.9,s=1)=>{t.push(Y(X(3.6*s,2.8,3.2),r.walls[a%4],[e,o+1.4,i],[0,f,0]),Y(new uu(3*s,1.9,4),r.roofs[a%4],[e,o+3.7,i],[0,f+Math.PI/4,0]),Y(X(.8,1.6,.1),`#5b3a26`,[e+g*1.63-_*.7,o+.9,i+_*1.63+g*.7],[0,f,0])),n.push(Y(X(.9,.9,.1),`#ffffff`,[e+g*1.63+_*.8,o+1.6,i+_*1.63-g*.8],[0,f,0]))};if(v(m,h,o),t.push(Y(X(2.6,.2,u?9:5.5),`#94683f`,[d.x+g*(u?4.5:3),1.5,d.z+_*(u?4.5:3)],[0,f,0])),u){let[e,i]=p(-.95,l*.5),[a,s]=p(1.75,l*.5),[c,u]=p(-.55,l*.82),[m,h]=p(2.6,l*.35);v(e,i,o+1,1.7),v(a,s,o+2,1.7),t.push(Y(Z(.18,.26,5,7),`#c98a2e`,[c,4,u]),Y(X(.2,.2,4),`#c98a2e`,[c+g*1.4,6.4,u+_*1.4],[0,f,0]),Y(Z(.03,.03,2,4),`#2b2f36`,[c+g*3.2,5.4,u+_*3.2]),Y(Z(.08,.1,7,6),`#f3e6cc`,[m,5.6,h]),Y(X(.06,1.1,1.8),r.stripes[0][0],[m,8.4,h+.9]));for(let e of[2.2,5,7.8])for(let r of[-1.2,1.2]){let i=d.x+g*e+_*r,a=d.z+_*e-g*r;t.push(Y(Z(.09,.12,3.4,5),`#5e4029`,[i,1.4,a])),r>0&&n.push(Y(new W(.2,7,5),`#ffffff`,[i,3.3,a]))}}for(let n of o===2?[2.4]:u?[3.2,4]:[2.2,3.1,4]){let[i,a]=p(n,l*.5);t.push(..._b(r,i,a,2.6,e?.85+(o*7+n*10)%4*.1:1))}let[y,b]=p(-.9,l*.55);u||function(e,t,n,r,i,a,o,s,c,l){if(t===0)for(let t of[0,1,2]){let[s,c]=r(-1.1+t*.35,n*.72);e.push(Y(new W(.34,8,6),`#22262c`,[s,2.2,c],[0,0,0],[.9,1.3,.9]),Y(new W(.27,8,6),`#f7f3ea`,[s+i*.14,2.22,c+a*.14],[0,0,0],[.8,1.2,.8]),Y(new uu(.1,.3,5),`#f08a24`,[s+i*.38,2.52,c+a*.38],[Math.PI/2,0,-o]))}if(t===1&&e.push(Y(new W(1.2,12,9),`#8c98a3`,[s,2.8,c],[0,0,0],[1,.85,1]),Y(Z(.12,.26,1.2,7),`#8c98a3`,[s+1.3,3.1,c],[0,0,-.8]),Y(new cd(.75,.1,6,14,Math.PI),`#2b2f36`,[s,3.6,c]),Y(new W(.2,7,6),`#2b2f36`,[s,3.9000000000000004,c])),t===2)for(let t of[0,1]){let[i,a]=r(-1.2+t*.6,n*.62);e.push(Y(X(.55,.6,1.1),`#f3eee2`,[i,2.6,a],[0,t*1.4,0]),Y(X(.34,.4,.5),`#f3eee2`,[i+Math.sin(t*1.4)*.75,3.05,a+Math.cos(t*1.4)*.75],[0,t*1.4,0]),Y(new uu(.07,.4,5),`#7b6a58`,[i+Math.sin(t*1.4)*.65,3.4000000000000004,a+Math.cos(t*1.4)*.65]),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([e,t])=>Y(X(.12,.55,.12),`#d9d0bd`,[i+e*.2,2.0700000000000003,a+t*.32])))}if(t===3){e.push(Y(Z(1.5,1.5,.45,18),`#c98f4e`,[s,3.2,c],[Math.PI/2-.25,0,-o]));for(let t=0;t<6;t++)e.push(Y(new W(.16,6,5),`#5b3a26`,[s+Math.cos(t*1.05)*.85*a+i*.24,3.2+Math.sin(t*1.05)*.85,c-Math.cos(t*1.05)*.85*i+a*.24]))}if(t===4&&e.push(Y(Z(.55,.55,2.2,9),`#c8452f`,[s,3.5,c]),Y(Z(.57,.57,.4,9),`#f6eedd`,[s,4,c]),Y(Z(.62,.62,.35,9),`#f6eedd`,[s,4.6,c]),Y(new W(.6,9,7),`#c8452f`,[s+i*.5,2.35,c+a*.5],[0,o,0],[1,.9,1.9])),t===5&&e.push(Y(new W(1.2,12,9),`#f5d53c`,[s,2.9000000000000004,c],[0,0,0],[1.3,1,1]),Y(new uu(.35,.6,8),`#f5d53c`,[s+1.65,2.9000000000000004,c],[0,0,-Math.PI/2]),Y(new W(.4,7,5),`#4f7a4a`,[s-1.4,3.5,c],[0,0,.6],[1.5,.25,.7])),t===6&&e.push(Y(new W(1.25,12,9),`#f3e9ea`,[s,2.6,c]),Y(new W(1.27,12,6,0,7,0,1.4),`#a8538f`,[s,2.6,c]),...[-.5,0,.5].map(e=>Y(new uu(.25,1.6,5),`#5f8a55`,[s+e*.8,4.5,c],[0,0,-e]))),t===7&&e.push(Y(X(2,.12,.6),`#94683f`,[s,2.4,c],[0,o,0]),Y(X(2,.7,.1),`#94683f`,[s-i*.32,2.85,c-a*.32],[0,o,0]),Y(new W(.4,9,7),`#8c98a3`,[s,2.7,c],[0,o,0],[1.5,.75,.9])),t<8)return;let u=(t*5+3)%8,d=Math.atan2(i,a);if(u===0){e.push(Y(Z(.9,1.4,4.6,8),`#f3e6cc`,[s,4.1,c]),Y(new uu(1.15,1.2,8),l,[s,7,c]));for(let t=0;t<4;t++)e.push(Y(X(.5,2.6,.08),`#fff8e8`,[s+i*1.15+a*Math.sin(t*1.571+.4)*1.5,6.1+Math.cos(t*1.571+.4)*1.5,c+a*1.15-i*Math.sin(t*1.571+.4)*1.5],[0,d,-(t*1.571+.4)]))}if(u===1&&e.push(Y(Z(.08,.08,3.6,6),`#fff3dc`,[s,3.6,c]),Y(new uu(2.3,1.1,10),l,[s,5.6,c]),Y(new W(.16,7,5),`#e8b84a`,[s,6.2,c]),Y(X(.8,.12,2),`#e9c98c`,[s+1,2.2,c],[.12,d,0])),u===2&&e.push(Y(new W(1.3,12,8),`#e8b84a`,[s,2.8,c],[0,0,0],[1,.85,1]),Y(Z(.12,.3,1.3,7),`#e8b84a`,[s+1.45,3.1,c],[0,0,-.8]),Y(new W(.22,7,6),l,[s,4,c]),Y(new cd(.6,.12,6,12,4),`#c98a2e`,[s-1.4,2.9000000000000004,c],[0,0,1.1])),u===3&&e.push(Y(new uu(1.7,2.6,5),l,[s,3.1,c],[0,d,0]),Y(new uu(.6,1.7,3),`#2b2f36`,[s+i*1.1,2.6,c+a*1.1],[0,d,0],[1,1,.5]),...[0,1,2].map(e=>Y(Z(.09,.09,1.1,5),`#6b4630`,[s+i*3,2.05,c+a*3],[1.4,e*1.05,0]))),u===4&&e.push(Y(X(1.5,2.6,1.3),`#8b8f97`,[s,3,c],[0,d,0]),Y(X(.35,.9,.5),`#7a7e87`,[s+i*.8,3.1,c+a*.8],[0,d,0]),Y(X(1.7,.4,1.5),`#6a6e77`,[s,4.4,c],[0,d,0])),u===5)for(let[t,n]of[[0,.55],[1.15,.55],[.55,1.5]])e.push(Y(Z(.5,.5,1.1,10),t?`#a8713f`:`#c8854a`,[s+t*a,1.8+n,c-t*i],[Math.PI/2,0,-d]));if(u===6&&e.push(Y(new W(.95,10,8),`#ffffff`,[s,2.6,c]),Y(new W(.65,10,8),`#ffffff`,[s,3.8,c]),Y(new W(.45,10,8),`#ffffff`,[s,4.7,c]),Y(new uu(.1,.6,6),`#f08a24`,[s+i*.65,4.7,c+a*.65],[Math.PI/2,0,-d]),Y(Z(.35,.35,.5,9),`#22262c`,[s,5.2,c]),Y(Z(.6,.6,.07,9),l,[s,5,c])),u===7){e.push(Y(Z(.12,.15,3.4,6),`#6b4630`,[s-1.2*a,3.5,c+1.2*i]),Y(Z(.12,.15,3.4,6),`#6b4630`,[s+1.2*a,3.5,c-1.2*i]));for(let t=0;t<5;t++)e.push(Y(X(.42,.5,.04),[l,`#fff3dc`,`#f2d14a`,`#4fa3c7`,l][t],[s+(t-2)*.5*a,4.5-(2-Math.abs(t-2))*.13,c-(t-2)*.5*i],[0,d,0]))}}(t,o,l,p,g,_,f,y,b,r.stripes[0][0])});let a=new wi;return a.add(ub(t,!1),new vc(e6(n),new oc({color:`#ffd08a`}))),a.add(ub(pv.flatMap((t,n)=>av(t)===e?[Y(new od(t.r,1),e?r.rock:`#4a4652`,[t.x,-.6,t.z],[n,n*2,0],[1,e===2?1.7:.85,1]),Y(new od(t.r*.55,1),e===5?`#ffffff`:e?r.shore:`#5c5763`,[t.x+t.r*.4,.4,t.z-t.r*.3],[0,n,0]),Y(new W(.5,7,5),`#e9e6dc`,[t.x,t.r*(e===2?1.6:.8)-.5,t.z],[0,0,0],[1,.3,1])]:[]),!1)),a}var yb=class{group=new wi;made=xv.map(()=>null);word=``;constructor(){this.made[0]=vb(0),this.group.add(this.made[0])}update(e,t){if(t!==this.word){this.word=t;let e=this.made[Sv];e&&(e.removeFromParent(),e.traverse(e=>{e instanceof vc&&(e.geometry.dispose(),e.material.dispose())}),this.made[Sv]=null)}xv.forEach((t,n)=>{let r=Math.hypot(e.x-t.x,e.z-t.z)<t.r+1350;r&&!this.made[n]&&(this.made[n]=vb(n),this.group.add(this.made[n])),this.made[n]&&(this.made[n].visible=r)})}},bb=420,xb=class{mesh;all=[];m=new Cr;q=new tr;e=new oi;v=new V;k=new V;constructor(){let e=ev(4),t=Y(new lu(1,.9,.5,7),`#eef6fb`,[0,.1,0]),n=Y(new lu(.92,.7,.6,7),`#7fb6cf`,[0,-.35,0]),r=Cv.reduce((e,t)=>e+t.r*t.r,0);for(let t of Cv)for(let n=0,i=Math.round(bb*2*t.r*t.r/r);n<i;n++){let n=e()*6.283,r=Math.sqrt(e())*t.r,i=t.x+Math.sin(n)*r,a=t.z+Math.cos(n)*r;dv.some(e=>Math.hypot(e.x-i,e.z-a)<e.r+3)||this.all.push({x:i,z:a,s:1.3+e()*e()*3.6,a:e()*6,dx:0,dz:0})}this.mesh=new nl(e6([t,n]),new yd({vertexColors:!0,flatShading:!0,roughness:.5}),bb),this.mesh.frustumCulled=!1,this.mesh.count=0}update(e,t,n){let r=0;if(Math.hypot(e.x-xv[5].x,e.z-xv[5].z)<900)for(let i of this.all){let a=Math.hypot(i.x-e.x,i.z-e.z);if(a>420||r>=bb)continue;if(a<14){let t=i.x+i.dx-e.x,n=i.z+i.dz-e.z,r=Math.hypot(t,n)||1,a=i.s+2.6;if(r<a){let o=Math.sin(e.heading),s=Math.cos(e.heading),c=t*s-n*o>0?1:-1;i.dx+=s*c*(a-r)*.5,i.dz-=o*c*(a-r)*.5}}else{let e=Math.exp(-n*.15);i.dx*=e,i.dz*=e}let o=i.x+i.dx,s=i.z+i.dz,c=wy(o,s,t);this.e.set((wy(o,s+1,t)-c)*-.8,i.a,(wy(o+1,s,t)-c)*.8),this.m.compose(this.v.set(o,c,s),this.q.setFromEuler(this.e),this.k.set(i.s,Math.min(1.5,.6+i.s*.22),i.s)),this.mesh.setMatrixAt(r++,this.m)}this.mesh.count=r,this.mesh.visible=r>0,r&&(this.mesh.instanceMatrix.needsUpdate=!0)}},Sb=class{lines;u={t:{value:0},a:{value:0},eye:{value:new V}};constructor(){let e=ev(8),t=[];for(let n=0;n<700;n++){let n=e()*50,r=e()*30,i=e()*50;t.push(n,r,i,n,r,i+1e3)}let n=new ts;n.setAttribute(`position`,new go(t,3)),this.lines=new xl(n,new _d({transparent:!0,depthWrite:!1,uniforms:this.u,vertexShader:`uniform float t; uniform vec3 eye; varying float k; void main() { bool low = position.z > 500.0; vec3 p = vec3(position.x + t * 7.0, position.y - t * 26.0, position.z - (low ? 1000.0 : 0.0));
        p = mod(p - eye, vec3(50.0, 30.0, 50.0)) - vec3(25.0, 12.0, 25.0); k = low ? 0.0 : smoothstep(2.0, 5.0, length(p)); if (low) p += vec3(-0.22, 0.85, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p + eye, 1.0); }`,fragmentShader:`uniform float a; varying float k; void main() { gl_FragColor = vec4(0.75, 0.82, 0.88, a * (0.12 + 0.3 * k)); }`})),this.lines.frustumCulled=!1,this.lines.renderOrder=7,this.lines.visible=!1}update(e,t,n){this.lines.visible=t>.25,this.u.a.value=Math.min(1,(t-.25)*2),this.u.t.value=e,this.u.eye.value.copy(n)}},Cb=class{group=new wi;line;flare;arm;sag=new V;last=``;constructor(){let e=`#8a5a34`,t=ub([Y(new W(1,12,6,0,7,Math.PI/2,Math.PI/2),`#3f8f86`,[0,.75,0],[0,0,0],[1.25,1.1,2.9]),Y(Z(1,1,.12,14),e,[0,.7,0],[0,0,0],[1.2,1,2.8]),Y(X(.5,.1,1.9),`#c99860`,[0,.85,-.2],[0,Math.PI/2,0]),Y(Z(.07,.1,3.1,6),e,[0,2.1,.6],[.12,0,.16]),Y(new uu(.75,1.7,3),`#f3e6cc`,[-.35,2.2,.2],[0,.5,.3],[1,1,.12]),Y(Z(.17,.25,.55,9),`#7fb069`,[0,1.15,-1.1]),Y(new W(.17,9,7),`#c98a62`,[0,1.6,-1.1]),Y(new W(.19,9,6,0,7,0,1.5),`#7fb069`,[0,1.65,-1.1]),Y(new W(.2,8,6),`#ffffff`,[.05,1.05,1.3],[0,0,0],[1,1,1.3]),Y(new W(.13,8,6),`#ffffff`,[.05,1.32,1.52])]);this.arm=ub([Y(Z(.05,.07,.6,6),`#7fb069`,[0,.3,0]),Y(X(.5,.35,.03),`#e8453a`,[.22,.62,0])]),this.arm.position.set(.2,1.35,-1.1),this.flare=new Es(new fs({map:fb(),color:`#ff6a4a`,transparent:!0,depthWrite:!1,blending:2,fog:!1})),this.flare.position.set(0,4.2,.6),this.group.add(t,this.arm,this.flare),this.group.visible=!1,this.line=new vc(new ts,new yd({color:`#d9c08c`,roughness:.9})),this.line.visible=!1,this.line.frustumCulled=!1}update(e,t,n){let r=e.job?.tow??null;if(this.group.visible=!!r,this.line.visible=!!r?.on&&!e.job.done,!r)return;let i=wy(r.x,r.z,n),a=Math.sin(r.face),o=Math.cos(r.face),s=wy(r.x+a*2,r.z+o*2,n),c=wy(r.x+o,r.z-a,n);this.group.position.set(r.x,i-.1,r.z),this.group.rotation.set(-Math.atan((s-i)/2),r.face,Math.atan(c-i)+(r.on?0:.2+Math.sin(n*1.3)*.05),`YXZ`),this.arm.rotation.z=r.on?.2:Math.sin(n*6)*.8;let l=.75+.25*Math.sin(n*2.2);if(this.flare.visible=!r.on,this.flare.scale.setScalar(5+5*l),!this.line.visible)return;let u=new V(t.x,t.y,t.z),d=new V(r.x+a*2.7,i+.7,r.z+o*2.7),f=u.distanceTo(d);this.sag.addVectors(u,d).multiplyScalar(.5),this.sag.y-=r.slack?1.3:.15;let p=`${f.toFixed(2)}|${u.x.toFixed(2)}|${u.y.toFixed(2)}|${d.y.toFixed(2)}`;p!==this.last&&(this.last=p,this.line.geometry.dispose(),this.line.geometry=new ld(new id(u,this.sag,d),10,.045,5))}},wb=new V(-.42,.2,.88).normalize(),Tb=new U(`#e0a58a`),Eb=new U(`#a3aebd`).convertLinearToSRGB(),e8={uMist:{value:0},uSee:{value:95},uGrey:{value:Eb},uDark:{value:0}},t8=e=>{let t=new U(e);return`vec3(${t.r.toFixed(4)}, ${t.g.toFixed(4)}, ${t.b.toFixed(4)})`},n8=`
const vec3 SUN = vec3(${wb.x.toFixed(5)}, ${wb.y.toFixed(5)}, ${wb.z.toFixed(5)});
uniform float uDark;
vec3 skyAt(vec3 d) {
  float h = max(d.y, 0.0), s = max(dot(d, SUN), 0.0);
  vec3 low = mix(${t8(`#9a8bb0`)}, ${t8(`#ffb27a`)}, 0.25 + 0.75 * pow(s, 2.0));
  vec3 c = mix(low, ${t8(`#5f86ad`)}, smoothstep(0.0, 0.32, h));
  c = mix(c, ${t8(`#1d3f6b`)}, smoothstep(0.25, 0.95, h));
  c += ${t8(`#ff9a50`)} * (0.32 * pow(s, 14.0));
  return mix(c, mix(${t8(`#77808c`)}, ${t8(`#39434f`)}, smoothstep(0.0, 0.5, h)), uDark * 0.88);
}`,r8=3.2,i8=26,a8=2.6,o8=.13,s8=e=>3.7-(e-r8)/i8*1.5,c8=nv.map(e=>Math.atan2(-e.x,-e.z));function l8(e,t){let n=nv[e],r=Math.min(1,Math.max(0,t)),i=Math.min(1,r/o8),a=Math.max(0,(r-o8)/.87),o=c8[e]+a*a8*Math.PI*2,s=a>0?r8+a*i8:1.75+1.4500000000000002*Math.min(1,i*1.6),c=a>0?s8(s)+.85:15+(s8(r8)+.85-15)*i;return{x:n.x+Math.sin(o)*c,y:s+(a>0?.1:0),z:n.z+Math.cos(o)*c,face:a>0?o+Math.PI/2:o+Math.PI}}var u8=a8*Math.PI*2,d8=(e,t)=>c8[e]+u8+(t-1)*1.15;function f8(e,t){let n=nv[e],r=d8(e,t);return{x:n.x+Math.sin(r)*3.05,y:29.3,z:n.z+Math.cos(r)*3.05,face:r+Math.PI}}var p8=class{group=new wi;towers=nv.map(()=>null);thick=nv.map(()=>1);halos;town=function(){let e=new wi;e.position.set(sv.x,2.2,sv.z);let t=(t,n,r,i=e)=>{let a=ub(t,!1),o=new vc(e6(n),new oc({color:`#ffd08a`}));return i.add(a,o),{stone:a.material,lights:o,spin:r}},n=(e,t,n,r=.22)=>Y(new W(r,8,6),`#ffffff`,[e,t,n]),r=Array.from({length:9},(e,t)=>{let n=-1.05+t*.26;return[Math.sin(n)*20.4,Math.cos(n)*20.4]}).filter(([e])=>Math.abs(e-6)>1.6),i=[t(r.map(([e,t])=>Y(Z(.07,.1,2.6,6),`#2b2f36`,[e,1.3,t])),r.map(([e,t])=>n(e,2.75,t,.28))),t([Y(X(4.6,2.8,3.4),`#f3c9a8`,[14.6,1.4,5]),Y(X(5.2,.3,4),`#a63f34`,[14.6,2.95,5]),Y(X(4.8,.12,1.6),`#fff3dc`,[14.6,2.4,7.4],[.25,0,0]),...[[12.4,9.6,`#e8694c`],[15,9.9,`#f2d14a`]].flatMap(([e,t,n])=>[Y(Z(.05,.05,2.2,5),`#fff3dc`,[e,1.1,t]),Y(new uu(1.2,.6,8),n,[e,2.3,t]),Y(Z(.5,.5,.08,10),`#8a6a48`,[e,.8,t])])],[Y(X(1.2,1.1,.1),`#ffffff`,[13.4,1.4,6.72]),Y(X(1.2,1.1,.1),`#ffffff`,[15.6,1.4,6.72]),n(12.4,1,9.6,.12),n(15,1,9.9,.12)]),t([Y(X(5.4,3.6,4.4),`#8c5a44`,[-16,1.8,3.6],[0,.55,0]),Y(Z(2.75,2.75,5.5,3),`#4d5f74`,[-16,4.3,3.6],[Math.PI/2,0,.55],[1,1,.55]),Y(Z(.45,.6,5,9),`#6b4630`,[-17.6,5,2.6]),Y(new cd(.75,.22,6,10),`#e8b84a`,[-14.75,3.4,5.65],[0,.55,0])],[Y(X(1.6,1.5,.1),`#ffffff`,[-15.6,1.3,5.75],[0,.55,0]),Y(Z(.4,.4,.1,9),`#ffffff`,[-17.6,7.55,2.6])]),t([Y(Z(4.2,4.4,1,18),`#d9cdb8`,[-8,3.4,-3]),...Array.from({length:8},(e,t)=>Y(Z(.28,.32,3.6,8),`#f6eedd`,[-8+Math.sin(t*.785)*3.6,5.6,-3+Math.cos(t*.785)*3.6])),Y(Z(2.6,2.6,3.6,14),`#e3b7a2`,[-8,5.6,-3]),Y(Z(4.2,4.2,.5,18),`#f6eedd`,[-8,7.6,-3]),Y(new W(3.7,16,8,0,7,0,1.57),`#3f8f86`,[-8,7.8,-3]),Y(Z(.06,.06,1.6,5),`#e8b84a`,[-8,12.2,-3]),Y(new W(.4,8,6),`#e8b84a`,[-8.3,11.9,-3])],Array.from({length:4},(e,t)=>Y(X(.9,2,.1),`#ffffff`,[-8+Math.sin(t*.785-1.18)*2.62,5.4,-3+Math.cos(t*.785-1.18)*2.62],[0,t*.785-1.18,0])))],a=new wi,o=[`#e8694c`,`#f2d14a`,`#7fce8c`,`#4fa3c7`];a.position.set(9.5,12.4,-7);let s=ub([-1,1].flatMap(e=>[-1,1].map(t=>Y(Z(.18,.24,11.4,6),`#f6eedd`,[9.5+e*2.6,6.6,-7+t*1.1],[0,0,e*.46]))),!1);e.add(a,s);let c=t([...[-.7,.7].map(e=>Y(new cd(8,.13,5,36),`#f6eedd`,[0,0,e])),...Array.from({length:8},(e,t)=>Y(Z(.07,.07,16,5),`#d9cdb8`,[0,0,t%2?.7:-.7],[0,0,t*Math.PI/8])),Y(Z(.4,.4,2,10),`#e8b84a`,[0,0,0],[Math.PI/2,0,0]),...Array.from({length:12},(e,t)=>Y(new W(.85,9,7),o[t%4],[Math.sin(t*.5236)*8,Math.cos(t*.5236)*8,0],[0,0,0],[1,1,.8]))],Array.from({length:24},(e,t)=>n(Math.sin(t*.2618+.13)*8,Math.cos(t*.2618+.13)*8,.85,.16)),a,a);return i.push(c,t([Y(X(3.4,.4,9),`#94683f`,[-17.6,-.6,11.5],[.22,-.5,0]),Y(new W(1,12,6,0,7,Math.PI/2,Math.PI/2),`#3f8f86`,[-16.6,2.3,9.4],[.22,-.5,0],[1.2,1.5,3]),...[-1,1].flatMap(e=>[0,1,2].map(t=>Y(Z(.09,.09,3.6,5),`#c99860`,[-16.6+e*1.7+(t-1)*-.9,1.6,9.4+e*.8+(t-1)*1.7]))),Y(Z(.2,.25,6.5,7),`#e0a13a`,[-19.4,3.2,7.6]),Y(X(.25,.25,5),`#e0a13a`,[-18.2,6.4,9.4],[0,.55,0])],[n(-19.4,6.8,7.6,.24),n(-17.1,6.1,11.4,.18)]),t([Y(X(6.4,4.4,4.6),`#f3e6cc`,[-1.5,4.8,-12.5]),Y(Z(2.95,2.95,7,3),`#7a2f3a`,[-1.5,7.9,-12.5],[0,0,Math.PI/2],[1,1,1]),Y(Z(1.5,1.7,7.5,9),`#e9d9bd`,[3,6,-12]),Y(new uu(2,2.8,9),`#7a2f3a`,[3,11.1,-12]),Y(X(4,.2,1.4),`#8a5a34`,[-2,5,-9.6]),Y(Z(.07,.07,3.4,5),`#f6eedd`,[3,14,-12]),Y(X(1.9,1,.06),`#e8b84a`,[4,15,-12])],[...[-3.4,-1.5,.4].flatMap(e=>[Y(X(.9,1.1,.1),`#ffffff`,[e,3.9,-10.17]),Y(X(.9,1.1,.1),`#ffffff`,[e,5.9,-10.17])]),Y(X(.8,1.2,.1),`#ffffff`,[3,8.2,-10.42])])),c.legs=s,{group:e,houses:i}}();shown=-1;ready=!1;pale=new U;constructor(){let e=fb();this.halos=nv.map(t=>{let n=new Es(new fs({map:e,color:`#ffe0a0`,transparent:!0,depthWrite:!1,blending:2,fog:!1}));return n.position.set(t.x,30.9,t.z),n.visible=!1,n}),this.group.add(...this.halos,this.town.group)}mistAt(e,t){return this.thick.reduce((n,r,i)=>{let a=nv[i].fog,o=Math.min(1,Math.max(0,(a.r+15-Math.hypot(e-a.x,t-a.z))/55));return Math.max(n,r*o*o*(3-2*o))},0)}update(e,t,n,r){let i=e.job,a=e.boat,o=!1;nv.forEach((t,s)=>{let c=!!(e.lit>>s&1),l=i&&i.tower===s&&!i.done?i:null;this.thick[s]=this.ready?Math.max(0,Math.min(1,this.thick[s]+(c?-r/6:r/2))):+!c;let u=this.thick[s],d=this.halos[s],f=Math.hypot(t.x-a.x,t.z-a.z),p=f<1500;if(d.visible=c,d.scale.setScalar((20+Math.min(1,(1-u)*3)*14+Math.sin(n*2.1)*1.2)*(1+Math.max(0,f-700)/900)),p&&!this.towers[s]&&(!o||f<300)){o=!0;let e={...function(e){let t=nv[e],n=(e=>gb[av(e)])(t),r=av(t),[i,a]=n.stripes[e%4],o=c8[e],s=[],c=(e,t)=>[Math.sin(o+e)*t,Math.cos(o+e)*t];s.push(Y(Z(t.r*.92,t.r*1.06,4,15),r?n.rock:`#5d5863`,[0,-.4,0],[0,e,0]),Y(Z(t.r*.86,t.r*.93,.5,15),r?n.shore:`#8b867f`,[0,1.5,0],[0,e,0]),Y(Z(7.4,11,1.5,12),r?n.grass:`#66804f`,[0,2.45,0],[0,e*2,0]));for(let[e,t,i]of[[2.2,12,3.4],[3.3,13,4.2],[4.3,11.5,2.8]]){let[a,o]=c(e,t);s.push(Y(new od(i,1),r?n.rock:`#4f4b57`,[a,1.6,o],[e,i,0],[1,.8,1]))}for(let e=0;e<6;e++){let t=r8+e*i8/6,n=r8+(e+1)*i8/6;s.push(Y(Z(s8(n),s8(t),i8/6,16),e%2?a:i,[0,(t+n)/2,0]))}{let[e,t]=c(2.6,5.4);s.push(Y(X(4.6,3,3.6),a,[e,4.5,t],[0,o+2.6,0]),Y(new uu(3.6,2,4),i,[e,7,t],[0,o+2.6+Math.PI/4,0]))}{let[e,t]=c(0,15.5);s.push(Y(X(2.6,.2,6),`#94683f`,[e,1.5,t],[0,o,0]))}for(let n=0;n<=78;n++){let r=l8(e,o8+.87*n/78),i=o+n/78*u8,a=r.x-t.x,c=r.z-t.z,l=r.y-.12;s.push(Y(X(1.5,.14,.86),n%2?`#8a6a48`:`#9c7a54`,[a,l,c],[0,i,0])),n%3==0&&s.push(Y(Z(.04,.04,.95,5),`#2b2f36`,[a+Math.sin(i)*.68,l+.5,c+Math.cos(i)*.68]))}s.push(Y(Z(3.7,3,.5,18),`#33363e`,[0,29,0]),Y(new cd(3.6,.05,5,26),`#2b2f36`,[0,30.2,0],[Math.PI/2,0,0]));for(let e=0;e<12;e++)s.push(Y(Z(.04,.04,1,5),`#2b2f36`,[Math.sin(e*.5236)*3.6,29.7,Math.cos(e*.5236)*3.6]));for(let e=0;e<6;e++)s.push(Y(Z(.07,.07,3.2,5),`#20262f`,[Math.sin(o+u8+.575+e*1.047)*1.9,30.8,Math.cos(o+u8+.575+e*1.047)*1.9]));if(s.push(Y(Z(.9,1.1,.7,12),`#20262f`,[0,29.599999999999998,0]),Y(new uu(2.6,2,12),i,[0,33.4,0]),Y(new W(.3,8,6),`#e8b84a`,[0,34.6,0])),e===1)for(let e of[-1,1]){let[t,n]=c(e*.42,2.75);s.push(Y(Z(.72,.72,.2,14),`#fff6dc`,[t,25.56,n],[Math.PI/2,0,-(o+e*.42)]),Y(Z(.34,.34,.3,12),`#22262c`,[t*1.03,25.56,n*1.03],[Math.PI/2,0,-(o+e*.42)]),Y(new uu(.5,1.3,5),i,[c(e*.7,2)[0],33.9,c(e*.7,2)[1]]))}if(e===3&&s.push(Y(new cd(.9,.2,7,16,4.2),`#ffe9a8`,[0,35.8,0],[0,o,1.1])),r){let e=35.7;r===1&&s.push(Y(new W(.6,10,8),`#ffd23f`,[0,e,0]),...[0,1,2,3,4,5,6,7].map(t=>Y(new uu(.14,.7,4),`#f0a030`,[Math.sin(t*.785)*.95*Math.cos(o),e+Math.cos(t*.785)*.95,-Math.sin(t*.785)*.95*Math.sin(o)],[0,o,-t*.785]))),r===2&&s.push(...[-.55,0,.55].map((t,n)=>Y(new uu(.35,n===1?2.2:1.4,5),`#cfd6dc`,[t*Math.cos(o),e+(n===1?.2:-.2),-t*Math.sin(o)]))),r===3&&s.push(Y(new W(.75,11,8),`#3b7fb0`,[0,35.6,0],[0,o,0],[.8,.7,1.4]),...[-1,1].map(e=>Y(new uu(.35,.9,4),`#3b7fb0`,[-Math.sin(o)*1.25+e*.4*Math.cos(o),36.2,-Math.cos(o)*1.25-e*.4*Math.sin(o)],[0,o,-e*.7],[1,1,.35]))),r===4&&s.push(Y(X(.35,1.3,.2),`#ffd23f`,[.22*Math.cos(o),36.300000000000004,-.22*Math.sin(o)],[0,o,-.45]),Y(X(.9,.28,.2),`#ffd23f`,[0,e,0],[0,o,.2]),Y(X(.3,1.3,.2),`#ffd23f`,[-.2*Math.cos(o),35.1,.2*Math.sin(o)],[0,o,-.45])),r===5&&s.push(...[0,1,2].map(e=>Y(X(.18,2.1,.18),`#dff3ff`,[0,36,0],[0,o,e*1.047])),Y(Z(8,10.5,.5,12),`#ffffff`,[0,3.15,0]))}let l=new wi;l.position.set(t.x,0,t.z),l.add(ub(s,!1));let u=new oc({color:`#4a5058`}),d=new vc(Z(.42,.42,1.3,12),u);d.position.y=30.9;let f=[0,1,2].map(t=>{let n=d8(e,t),r=new wi,i=new oc({color:`#66727d`}),a=new vc(new lu(.52,.52,.06,18).rotateX(Math.PI/2),i);return a.scale.y=1.35,r.add(a,ub([Y(new cd(.52,.06,6,20),`#e8b84a`,[0,0,0],[0,0,0],[1,1.35,1]),Y(Z(.05,.05,.9,6),`#8a6a2e`,[0,-1.05,0])],!1)),r.position.set(Math.sin(n)*1.35,31.05,Math.cos(n)*1.35),r.rotation.y=n,l.add(r),{pane:r,face:i,from:n}}),p=e=>new lu(.7,15,460,18,1,!0).translate(0,-230,0).rotateX(e*Math.PI/2),m=new _d({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{a:{value:0}},vertexShader:`varying float d; void main() { d = length(position.xz) / 460.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying float d; uniform float a; void main() { gl_FragColor = vec4(vec3(1.0, 0.85, 0.55) * a * 0.2 * pow(max(0.0, 1.0 - d), 1.6), 1.0); }`}),h=new vc(e6([p(1),p(-1)]),m);return h.position.y=30.9,h.rotation.order=`YXZ`,h.visible=!1,h.renderOrder=3,h.frustumCulled=!1,l.add(d,h),{group:l,mirrors:f,core:u,beam:h,ray:m}}(s),...function(e){let t=nv[e].fog,n=ev(e+5),r=[],i=[],a=[];for(let e=0;e<44;e++){let o=e/44*Math.PI*2*3+n(),s=t.r*(e%3?.8+n()*.18:.25+n()*.5),c=34+n()*26,l=4+n()*14;for(let[e,t]of[[-1,-1],[1,-1],[1,1],[-1,1]])r.push(Math.sin(o)*s,l,Math.cos(o)*s),i.push(e,t,c);a.push(e*4,e*4+1,e*4+2,e*4,e*4+2,e*4+3)}let o=new ts;o.setAttribute(`position`,new go(r,3)),o.setAttribute(`corner`,new go(i,3)),o.setIndex(a),o.boundingSphere=new bo(new V,t.r*1.8);let s=new _d({transparent:!0,depthWrite:!1,uniforms:{a:{value:1},c:{value:Eb}},vertexShader:`attribute vec3 corner; uniform float a; varying vec2 q; varying float k;
      void main() { vec4 p = modelViewMatrix * vec4(position * vec3(1.0 + (1.0 - a) * 0.7, 1.0, 1.0 + (1.0 - a) * 0.7), 1.0); float d = length(p.xyz);
        q = corner.xy; k = a * 0.62 * smoothstep(55.0, 150.0, d) * (1.0 - smoothstep(900.0, 1500.0, d));
        p.xy += corner.xy * vec2(1.35, 0.72) * corner.z * (k > 0.0 ? 1.0 : 0.0); gl_Position = projectionMatrix * p; }`,fragmentShader:`uniform vec3 c; varying vec2 q; varying float k; void main() { float r = max(0.0, 1.0 - dot(q, q)); gl_FragColor = vec4(c, k * r * r); }`}),c=new vc(o,s);return c.position.set(t.x,0,t.z),c.renderOrder=6,{bank:c,puffs:s}}(s)};this.towers[s]=e,this.group.add(e.group,e.bank)}let m=this.towers[s];if(!m)return;m.group.visible=p;let h=1-u;m.bank.visible=p&&u>.01,m.puffs.uniforms.a.value=u,p&&(m.beam.visible=c,m.beam.rotation.y=n*.42+s*1.4,m.ray.uniforms.a.value=Math.min(1,h*2+.15),m.core.color.set(c?`#fff3cf`:`#4a5058`),m.mirrors.forEach((e,t)=>{let n=l?.mirrors[t],r=c||n?.set?1:n?w4(n):.1;e.face.color.set(`#4d5862`).lerp(this.pale.set(`#fff1c4`),r*r),e.pane.rotation.y=e.from+(n&&!n.set?(n.a-n.want)*1.2:0)}))}),t!==this.shown&&(this.shown=t,this.town.houses.forEach((e,n)=>{let r=v6(t,n);e.lights.visible=r;for(let t of[e.stone,e.legs?.material])t?.color.set(r?`#ffffff`:`#8d96a1`)})),this.town.houses.forEach((e,r)=>{e.spin&&v6(t,r)&&(e.spin.rotation.z=-n*.16)}),this.ready=!0}},m8={x:sv.x-17.6,y:10,z:sv.z+2.6},h8={transparent:!0,depthWrite:!1,blending:2,fog:!1};function g8(e,t,n){let r=new vc(new lu(t,t,n,16,1,!0).translate(0,n/2,0),new _d({...h8,side:2,uniforms:{c:{value:new U(e)},h:{value:n},a:{value:.2}},vertexShader:`varying float y; uniform float h; void main() { y = position.y / h; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying float y; uniform vec3 c; uniform float a; void main() { gl_FragColor = vec4(c * a * pow(1.0 - y, 1.8), 1.0); }`}));return r.renderOrder=3,r}function _8(e,t){if(!e)return{x:cv.x,y:1.62,z:cv.z1-2.6-t*1.7};let n=J[e].tower;if(n!==void 0){let e=l8(n,.02+t*.012);return{x:e.x+Math.cos(e.face)*1.7,y:1.75,z:e.z-Math.sin(e.face)*1.7}}let r=pb(J[e].isle);return{x:r.x+(t-1)*.9,y:r.y,z:r.z+(t-1)*.5}}var v8=class{weight;points;bits=[];pos=new Float32Array(360);constructor(e,t,n,r){this.weight=n;let i=new ts;i.setAttribute(`position`,new po(this.pos,3)),this.points=new eu(i,new Sl({color:e,size:t,map:r,transparent:!0,depthWrite:!1,fog:!1})),this.points.frustumCulled=!1,this.points.renderOrder=4}burst(e,t,n,r,i){for(let a=0;a<r&&this.bits.length<120;a++){let r=Math.random()*6.3,a=i*(.3+Math.random()*.7);this.bits.push({x:e,y:t,z:n,vx:Math.sin(r)*a*.6,vz:Math.cos(r)*a*.6,vy:a*(.8+Math.random()),life:.6+Math.random()*.6})}}update(e){this.bits=this.bits.filter(t=>(t.life-=e)>0),this.bits.forEach((t,n)=>{t.vy-=this.weight*e,t.x+=t.vx*e,t.y+=t.vy*e,t.z+=t.vz*e,this.pos[n*3]=t.x,this.pos[n*3+1]=t.y,this.pos[n*3+2]=t.z}),this.points.geometry.setDrawRange(0,this.bits.length),this.points.geometry.attributes.position.needsUpdate=!0,this.points.visible=this.bits.length>0}},y8=class{scene;boat;crane=function(){let e=new wi,t=`#e6a93c`,n=`#2b2f36`,r=ub([Y(X(.13,.15,1),t,[0,0,.5]),Y(X(.18,.2,.06),n,[0,0,.02]),Y(Z(.11,.11,.08,10),n,[0,0,.985],[0,0,Math.PI/2],[1,1,.35])]),i=ub([Y(Z(.13,.16,1.5,8),t,[0,1,0]),Y(Z(.18,.18,.16,10),n,[0,1.75,0])]);return r.position.y=1.75,e.add(i,r),e.position.set(h0.x,q,h0.z),{group:e,rope:new vc(Z(.022,.022,1,5),new yd({color:`#3a3430`})),hook:ub([Y(Z(.09,.09,.16,8),`#c8452f`,[0,.16,0]),Y(new cd(.11,.035,6,10,4.7),`#aab4bd`,[0,0,0],[0,0,2.3])]),aim(t,n){let i=t-h0.x,a=n-h0.z,o=Math.hypot(i,a),s=_2-q-1.75;e.rotation.y=Math.atan2(i,a),r.rotation.x=-Math.atan2(s,o),r.scale.z=Math.hypot(o,s)}}}();sailors=new Map;wreck=function(){let e=new wi,t=ub(db([`#3b3530`,`#453c35`,`#544a41`,`#6b5e50`,`#4a4038`],`#5b4a3a`),!1);return t.scale.setScalar(2.1),t.rotation.set(-.5,.6,.42),t.position.y=-1.6,e.add(t,ub([Y(Z(.12,.2,9,7),`#5b4a3a`,[-1,3.4,.5],[.25,0,.42]),Y(Z(.08,.08,4,6),`#5b4a3a`,[-2.1,5.4,1],[1.2,.3,.2]),Y(X(.05,1.5,1.7),`#b9ab94`,[-2.2,5,1.2],[.2,0,.5])],!1)),e}();cargo=[];job=null;goal=g8(`#ffc268`,3.2,60);whale=function(){let e=`#4a7f9f`,t=new wi;return t.add(ub([Y(new W(1.3,14,9),e,[0,0,.4],[0,0,0],[.9,.75,1.7]),Y(new W(1.2,12,8),`#dbe9ee`,[0,-.25,.6],[0,0,0],[.85,.65,1.6]),Y(new uu(.7,2.4,9),e,[0,.12,-2.3],[-Math.PI/2-.12,0,0]),...[-1,1].flatMap(t=>[Y(new W(.5,8,6),e,[t*.55,.5,-3.5],[0,t*.5,t*.15],[1.2,.16,.7]),Y(new W(.09,6,5),`#14202a`,[t*1.02,.05,1.6]),Y(new W(.5,8,6),e,[t*1.3,-.4,.7],[0,0,-t*.5],[1.1,.16,.55])])],!1)),t.visible=!1,t}();swim={x:0,z:0,face:0,spout:4};light=function(){let e=new wi,t=new vc(new cu(.19,16),new oc({color:`#59616a`}));return t.position.z=.205,e.add(ub([Y(Z(.22,.17,.4,12),`#e6a93c`,[0,0,0],[Math.PI/2,0,0]),Y(Z(.235,.235,.05,14),`#2b2f36`,[0,0,.18],[Math.PI/2,0,0]),Y(X(.05,.3,.05),`#2b2f36`,[0,-.25,0])]),t),e.position.set(x0.x,x0.y,x0.z),{head:e,glass:t}}();ray;pool;fire=new vc(new sd(.6,.42).rotateY(-Math.PI/2),new oc({color:`#ff8a3c`}));bottles=[];lost=new Cb;pump=function(){let e=new wi,t=ub([Y(Z(.035,.035,.9,6),`#8a5a34`,[0,0,.22],[Math.PI/2,0,0]),Y(Z(.04,.04,.4,6),`#e8b84a`,[0,0,.66],[0,0,Math.PI/2])]);return e.add(ub([Y(Z(.11,.14,.75,9),`#c8452f`,[0,.38,0]),Y(Z(.05,.06,.35,7),`#8c98a3`,[.17,.5,0],[0,0,1.2])]),t),t.position.y=.82,{group:e,arm:t}}();stroke=0;pings=[];smoke;puff=0;stack=0;clear=!1;town=0;aimRing;aimLine;drops;sparks;v=new V;q=new tr;up=new V(0,1,0);constructor(e,t){this.scene=e,this.boat=t;let n=fb();this.drops=new v8(`#dff3f6`,.42,9,n),this.sparks=new v8(`#ffe08a`,.55,3,n),this.smoke=new v8(`#cfc6c0`,1.1,-.6,n),this.ray=new vc(new lu(.03,1,1,20,1,!0).translate(0,-.5,0),new _d({...h8,side:2,vertexShader:`varying float y; void main() { y = -position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying float y; void main() { gl_FragColor = vec4(vec3(1.0, 0.86, 0.55) * 0.24 * (1.0 - y), 1.0); }`})),this.pool=new vc(new sd(20.8,20.8).rotateX(-Math.PI/2),new oc({map:n,color:`#ffdf9c`,...h8})),this.ray.renderOrder=this.pool.renderOrder=3,this.fire.position.set(-.99,q+.48,.35),this.aimRing=this.ring(`#ffffff`,.5),this.aimLine=new vc(new lu(.012,.012,1,4),new oc({color:`#fff3dc`,transparent:!0,opacity:.45,fog:!1})),this.pump.group.position.set(1.32,q,1.25),this.pump.group.rotation.y=Math.PI,e.add(this.lost.group,this.lost.line),t.add(this.pump.group,this.crane.group,this.light.head,this.fire),this.wreck.visible=this.goal.visible=!1,e.add(this.whale,this.crane.rope,this.crane.hook,this.wreck,this.goal,this.aimRing,this.aimLine,this.drops.points,this.sparks.points,this.smoke.points,this.ray,this.pool)}ring(e,t){let n=new vc(new cd(t,.05,6,28).rotateX(Math.PI/2),new oc({color:e,transparent:!0,opacity:.9,depthTest:!1,fog:!1}));return n.renderOrder=5,n}splash(e,t,n,r){this.drops.burst(e,wy(e,t,n),t,14+r*8,2+r)}sparkle(e,t,n){this.sparks.burst(e,t,n,26,3.2)}steam(e){let t=T0(e,.5,q+3,.1);this.smoke.burst(t.x,t.y,t.z,60,4)}bottleAt(e){return this.bottles[e].mesh.position}ping(e,t,n){let r=hb[n]??hb[0],i=g8(r,.6,22),a=this.ring(r,1.8);i.material.uniforms.a.value=.45,i.position.set(e,0,t),a.position.set(e,0,t),this.scene.add(i,a),this.pings.push({mesh:i,ring:a,left:5}),this.pings.length>8&&(this.pings[0].left=0)}drop(e){this.scene.remove(e),e.geometry.dispose(),e.material.dispose()}clink(e,t,n,r){this.sparks.burst(e,t,n,r?12:3,r?2.4:1)}at(e){return this.cargo[e].mesh.position}people(e,t,n){for(let[t,n]of this.sailors)e.crew.some(e=>e.s.id===t)||(n.group.removeFromParent(),this.sailors.delete(t));for(let{s:r,x:i,z:a}of e.crew){let o=this.sailors.get(r.id),s=e.hats[r.id]??0,c=`${r.coat}|${s}`;o&&o.coat!==c&&(o.group.removeFromParent(),o=void 0),o||(o={...mb(hb[r.coat],s),coat:c},this.sailors.set(r.id,o),this.boat.add(o.group));let l=(r.post===`climb`||r.post===`lens`)&&t.job&&t.job.tower>=0?r.post===`climb`?l8(t.job.tower,a):f8(t.job.tower,r.x):null,u=l?this.scene:this.boat;if(o.group.parent!==u&&u.add(o.group),o.group.visible=r.post!==`helm`,l){o.group.position.set(l.x,l.y,l.z),o.group.rotation.y=l.face,o.pose(t.t,r.speed,r.post===`lens`?.7:0);continue}o.group.position.set(i,q,a);let d=r.face-o.group.rotation.y;o.group.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-n*18)),o.pose(t.t,r.speed,r.post===`winch`?t.crane.moving===`no`?.45:1:r.post===`engine`?.8:r.post===`pump`?r.busy>0?1.1:.5:r.post===`mend`?r.busy>0?1.2:.5:r.post===`lamp`?.5:0)}}ashore(e){let t=this.sailors.get(e);return t&&t.group.parent===this.scene?t.group.position:null}lights(e,t,n){let r=e.lamp,i=e.engine,a=this.light.head;if(this.ray.visible=this.pool.visible=r.on,a.rotation.y=Math.atan2(r.x,r.z),a.rotation.x=Math.atan2(x0.y,Math.hypot(r.x,r.z)),a.rotation.order=`YXZ`,this.light.glass.material.color.set(r.on?`#fff6d8`:`#59616a`),r.on){let n=T0(t,x0.x,x0.y,x0.z),i=Math.sin(t.heading),a=Math.cos(t.heading),o=t.x+r.x*a+r.z*i,s=t.z-r.x*i+r.z*a,c=wy(o,s,e.t),l=new V(n.x-o,n.y-c,n.z-s),u=l.length();this.ray.position.set(n.x,n.y,n.z),this.ray.scale.set(6.4,u,6.4),this.ray.quaternion.setFromUnitVectors(this.up,l.normalize()),this.pool.position.set(o,c+.7,s)}for(this.fire.material.color.setRGB(.35+i.heat*1.2,.1+i.heat*.45,.04+i.heat*.08).multiplyScalar(i.steam>0?.3:1+Math.sin(e.t*13)*.08),this.puff+=n*(i.steam>0?24:1.5+Math.abs(t.power)*3+i.heat*7);this.puff>1;){this.puff--;let e=T0(t,.5,q+3,.1);this.smoke.burst(e.x,e.y,e.z,1,i.steam>0?2.2:.9)}v6(this.town,2)&&Math.hypot(t.x,t.z)<260&&(this.stack+=n)>.5&&(this.stack=0,this.smoke.burst(m8.x,m8.y,m8.z,1,1.2)),e.job?.bottles.forEach((r,i)=>{let a=this.bottles[i],o=wy(r.x,r.z,e.t),s=Math.hypot(r.x-t.x,r.z-t.z);a.mesh.visible=a.mark.visible=r.at===`found`,a.mesh.position.set(r.x,o+.35,r.z),a.mesh.rotation.set(.5+Math.sin(e.t*1.7+i)*.25,i,Math.cos(e.t*1.3)*.25),a.mark.position.set(r.x,o,r.z),r.at===`hidden`&&s<110&&(a.blink-=n)<0&&(a.blink=2.5+Math.random()*2,this.sparks.burst(r.x,o+.4,r.z,3,1.4))});for(let t of this.pings){t.left-=n;let r=wy(t.ring.position.x,t.ring.position.z,e.t);t.ring.position.y=r+.2,t.ring.scale.setScalar(1+t.left%1*.6),t.mesh.material.uniforms.a.value=Math.min(.45,t.left),t.left<=0&&(this.drop(t.mesh),this.drop(t.ring))}this.pings=this.pings.filter(e=>e.left>0)}load(e){for(let e of this.bottles)this.drop(e.mesh),this.drop(e.mark);this.bottles=(e?.bottles??[]).map((e,t)=>{let n={mesh:function(){let e=`#4fae7b`;return ub([Y(Z(.2,.2,.5,10),e,[0,0,0]),Y(Z(.075,.2,.2,10),e,[0,.35,0]),Y(Z(.075,.075,.2,8),e,[0,.54,0]),Y(Z(.06,.07,.12,8),`#c99860`,[0,.68,0]),Y(X(.24,.26,.42),`#f4e8cc`,[0,0,0])])}(),mark:g8(`#ffd97a`,.8,14),blink:t};return n.mesh.scale.setScalar(1.8),n.mark.material.uniforms.a.value=.35,this.scene.add(n.mesh,n.mark),n}),this.job=e;for(let e of this.cargo){this.scene.remove(e.mesh,e.mark,e.ring);for(let t of[e.mesh,e.mark,e.ring])t.geometry.dispose(),t.material.dispose()}this.cargo=(e?.loads??[]).map(e=>{let t={mesh:function(e){let t=`#a8713f`,n=`#c99860`,r=`#e8b84a`,i=`#26282d`,a=[];if(e===`piano`){a.push(Y(X(.95,.22,.75),i,[0,.52,.02]),Y(Z(.42,.42,.22,14),i,[.12,.52,.3]),Y(X(.9,.05,.2),`#f5efe2`,[0,.6,-.44]),Y(X(.95,.08,.24),i,[0,.54,-.44]),Y(X(.85,.03,.7),`#33363d`,[.05,.8,.2],[0,0,.5]),Y(X(.6,.2,.03),`#33363d`,[0,.74,-.3]));for(let e=0;e<6;e++)a.push(Y(X(.045,.03,.12),i,[-.36+e*.145,.635,-.41]));for(let[e,t]of[[-.38,-.35],[.38,-.35],[.1,.55]])a.push(Y(Z(.045,.06,.42,6),r,[e,.21,t]))}else if(e===`safe`){a.push(Y(X(.78,.86,.72),`#4b5a66`,[0,.5,0]),Y(X(.62,.68,.05),`#5f707d`,[0,.5,-.37]),Y(Z(.12,.12,.07,12),r,[-.1,.55,-.42],[Math.PI/2,0,0]),Y(X(.05,.24,.06),r,[.2,.52,-.42]));for(let e of[-.3,.3])for(let t of[-.26,.26])a.push(Y(X(.12,.1,.12),i,[e,.05,t]))}else if(e===`bell`)a.push(Y(Z(.2,.32,.4,14),r,[0,.42,0]),Y(Z(.32,.45,.2,14),r,[0,.13,0]),Y(new W(.2,12,8,0,7,0,1.6),r,[0,.62,0]),Y(new cd(.08,.03,6,10),`#b98a2e`,[0,.87,0]),Y(Z(.335,.335,.05,14),`#b98a2e`,[0,.25,0]));else if(e===`goose`)a.push(Y(Z(.34,.4,.16,10),`#7b6a58`,[0,.08,0]),Y(new W(.3,10,8),r,[0,.42,.02],[0,0,0],[.85,.8,1.25]),Y(Z(.07,.11,.45,8),r,[0,.74,-.26],[.15,0,0]),Y(new W(.11,8,7),r,[0,.96,-.3]),Y(new uu(.05,.16,6),`#e06a2c`,[0,.95,-.45],[-Math.PI/2,0,0]),Y(new uu(.13,.3,6),r,[0,.52,.42],[1.1,0,0]));else if(e===`tub`){a.push(Y(Z(.42,.3,.45,14),`#f4f1ea`,[0,.38,0],[0,0,0],[.85,1,1.35]),Y(new cd(.42,.045,6,16),`#ffffff`,[0,.6,0],[Math.PI/2,0,0],[.85,1.35,1]),Y(Z(.4,.4,.02,14),`#8ec9d8`,[0,.56,0],[0,0,0],[.85,1,1.35]),Y(new W(.09,8,6),`#ffd23f`,[.08,.62,.1]),Y(Z(.03,.03,.2,6),r,[0,.68,.55]));for(let e of[-.2,.2])for(let t of[-.3,.3])a.push(Y(new W(.07,6,5),r,[e,.07,t]))}else if(e===`oranges`){a.push(Y(X(.74,.5,.66),t,[0,.27,0]));for(let e of[.1,.28,.46])a.push(Y(X(.79,.09,.71),n,[0,e,0]));for(let e=0;e<9;e++)a.push(Y(new W(.11,7,6),e%2?`#f08a24`:`#f7a13a`,[(e%3-1)*.21,.57+(e===4?.06:0),(Math.floor(e/3)-1)*.19]))}else if(e===`gramophone`)a.push(Y(X(.56,.3,.56),t,[0,.15,0]),Y(X(.6,.05,.6),`#6f4526`,[0,.32,0]),Y(Z(.2,.2,.03,14),i,[0,.36,0]),Y(Z(.03,.03,.35,6),r,[0,.5,.2]),Y(new uu(.3,.45,10,1,!0),r,[0,.76,0],[1,0,0]));else if(e===`lens`){a.push(Y(Z(.36,.4,.14,12),t,[0,.07,0]),Y(new W(.34,12,9),`#cdefff`,[0,.52,0],[0,0,0],[1,1.05,.75]));for(let e of[.24,.52,.8])a.push(Y(new cd(e===.52?.37:.27,.03,6,18),r,[0,e,0],[Math.PI/2,0,0],[1,.8,1]))}else if(e===`oil`)a.push(Y(Z(.34,.34,.7,14),`#3f7d62`,[0,.36,0]),Y(Z(.345,.345,.2,14),`#f3e6cc`,[0,.38,0]),Y(Z(.12,.34,.14,14),`#3f7d62`,[0,.78,0]),Y(Z(.07,.07,.12,8),i,[0,.89,0]),Y(new cd(.17,.03,5,10,Math.PI),i,[0,.76,0]));else if(e===`gear`){a.push(Y(X(.8,.14,.6),t,[0,.07,0]));for(let[e,t,n]of[[-.12,.42,.28],[.26,.3,.17]]){a.push(Y(Z(n,n,.12,16),r,[e,t,0],[Math.PI/2,0,0]),Y(Z(n*.3,n*.3,.2,8),i,[e,t,0],[Math.PI/2,0,0]));for(let i=0;i<9;i++)a.push(Y(X(.07,.09,.12),r,[e+Math.sin(i*.698)*(n+.03),t+Math.cos(i*.698)*(n+.03),0],[0,0,-i*.698]))}}else if(e===`chest`){a.push(Y(X(.95,.42,.62),`#6b4326`,[0,.23,0]),Y(Z(.32,.32,.95,12),`#7d5030`,[0,.44,0],[0,0,Math.PI/2],[.9,1,1]),Y(X(.2,.24,.07),r,[0,.42,-.32]));for(let e of[-.34,.34])a.push(Y(Z(.335,.335,.09,12),r,[e,.44,0],[0,0,Math.PI/2],[.9,1,1]),Y(X(.09,.44,.65),r,[e,.23,0]))}else if(e===`statue`){let e=`#e9ecee`;a.push(Y(Z(.4,.44,.2,10),`#b9bfc4`,[0,.1,0]),Y(new uu(.3,.7,9),e,[0,.5,0],[Math.PI,0,0]),Y(Z(.14,.22,.42,9),e,[0,.92,0]),Y(new W(.15,10,8),e,[0,1.24,0]),Y(new W(.19,9,7),`#d3d9dd`,[0,1.2,.08],[0,0,0],[1,1.5,.7]),Y(X(.6,.06,.3),e,[.3,.32,0],[0,.4,.5]),Y(Z(.045,.05,.42,6),e,[-.2,1.05,-.08],[0,0,.7]))}else if(e===`cannon`){let e=`#b07a3a`;a.push(Y(Z(.15,.24,1.25,12),e,[0,.48,-.05],[-Math.PI/2+.12,0,0]),Y(Z(.19,.19,.1,12),`#c98f4a`,[0,.55,-.64],[Math.PI/2,0,0]),Y(new W(.13,8,6),e,[0,.4,.62]),Y(X(.5,.18,.95),t,[0,.25,.1]));for(let e of[-.32,.32])for(let t of[-.22,.42])a.push(Y(Z(.16,.16,.1,10),i,[e,.16,t],[0,0,Math.PI/2]))}else if(e===`medicine`){a.push(Y(X(.72,.6,.56),`#f6f3ec`,[0,.32,0]),Y(X(.76,.07,.6),`#d9d3c4`,[0,.62,0]));for(let e of[-.29,.29])a.push(Y(X(.32,.1,.02),`#2f9a6b`,[0,.33,e]),Y(X(.1,.32,.02),`#2f9a6b`,[0,.33,e]))}else if(e===`blankets`)[`#c8452f`,`#f3e6cc`,`#4fa3c7`,`#e8b84a`].forEach((e,t)=>a.push(Y(X(.84-t*.04,.15,.62-t*.03),e,[t%2*.03,.09+t*.16,0],[0,t*.08,0]))),a.push(Y(X(.07,.68,.66),t,[0,.34,0]));else if(e===`soup`){a.push(Y(Z(.38,.33,.52,14),`#4b5a66`,[0,.3,0]),Y(Z(.4,.4,.05,14),`#8c98a3`,[0,.57,0]),Y(new W(.38,12,5,0,7,0,1.2),`#5f707d`,[0,.48,0]),Y(new W(.07,7,5),`#c8452f`,[0,.88,0]));for(let e of[-.42,.42])a.push(Y(new cd(.09,.03,5,9),i,[e,.42,0]))}else a.push(Y(Z(.3,.27,.45,12),t,[0,.67,0],[Math.PI,0,0]),Y(Z(.3,.27,.45,12),t,[0,.225,0]),Y(Z(.31,.31,.05,12),i,[0,.36,0]),Y(Z(.31,.31,.05,12),i,[0,.55,0]),Y(Z(.25,.25,.02,12),n,[0,.9,0]));return ub(a)}(e.kind),mark:g8(`#7ff0d8`,.75,9),ring:this.ring(`#7ff0d8`,u2[e.kind].r+.35),home:0};return this.scene.add(t.mesh,t.mark,t.ring),t}),this.wreck.visible=!!e?.wreck,e?.wreck&&this.wreck.position.set(e.wreck.x,0,e.wreck.z)}follow(e,t,n,r){let i=this.whale,a=this.swim;if(!r){i.visible=!1;return}let o=e.x+Math.cos(e.heading)*6.5+Math.sin(e.heading)*13,s=e.z-Math.sin(e.heading)*6.5+Math.cos(e.heading)*13;(!i.visible||Math.hypot(o-a.x,s-a.z)>90)&&(a.x=o,a.z=s,a.face=e.heading,i.visible=!0);let c=1-Math.exp(-n*1.4),l=(o-a.x)*c,u=(s-a.z)*c;a.x+=l,a.z+=u;let d=Math.hypot(l,u)>n*.8?Math.atan2(l,u):e.heading;a.face+=Math.atan2(Math.sin(d-a.face),Math.cos(d-a.face))*(1-Math.exp(-n*1.5));let f=Math.sin(t*.55),p=wy(a.x,a.z,t)-.35+f*.75;i.position.set(a.x,p,a.z),i.rotation.set(-Math.cos(t*.55)*.16,a.face,Math.sin(t*.9)*.06,`YXZ`),f>.9&&(a.spout-=n)<0?(a.spout=9,this.drops.burst(a.x+Math.sin(a.face)*1.3,p+1.1,a.z+Math.cos(a.face)*1.3,26,4)):f<0&&(a.spout=Math.min(a.spout,.1))}update(e,t,n,r){let{boat:i,hook:a}=n,o=_4(e,t)?.post;e.job!==this.job&&this.load(e.job);let s=e.t,c=e.crane;this.town=n.town,this.people(n,e,r),this.lights(e,i,r),this.smoke.update(r),this.follow(i,s,r,n.ship.pet===2),this.lost.update(e,T0(i,0,q+.55,-3.7),s);let l=e.crew.find(e=>e.post===`pump`);this.pump.group.visible=e.job?.kind===`storm`,this.stroke+=((l&&l.busy>0?1:0)-this.stroke)*(1-Math.exp(-r*16)),this.pump.arm.rotation.x=-.35+this.stroke*.8,this.crane.aim(c.x,c.z);let u=T0(i,c.x,_2,c.z),d={x:a.x,y:u.y-c.rope,z:a.z};this.v.set(u.x-d.x,u.y-d.y,u.z-d.z);let f=this.v.length();this.crane.rope.position.set((u.x+d.x)/2,(u.y+d.y)/2,(u.z+d.z)/2),this.crane.rope.scale.y=f,this.q.setFromUnitVectors(this.up,this.v.normalize()),this.crane.rope.quaternion.copy(this.q),this.crane.hook.position.set(d.x,d.y,d.z),this.crane.hook.quaternion.copy(this.q);let p=!1;this.cargo.forEach((t,n)=>{let a=e.job.loads[n],o=t.mesh,c=u2[a.kind].h,l=a.at===`sunk`;if(t.mark.visible=t.ring.visible=l,a.at===`hook`)o.position.set(d.x,d.y,d.z).addScaledVector(this.v,-c),o.quaternion.copy(this.q),o.rotateY(a.face);else if(a.at===`deck`){let e=T0(i,a.x,q,a.z);o.position.set(e.x,e.y,e.z),o.quaternion.copy(this.boat.quaternion),o.rotateY(a.face)}else if(l){let e=h4(a,s),r=wy(a.x,a.z,s);o.position.set(a.x,e-c+.35,a.z),o.rotation.set(Math.sin(s*1.1+n)*.12,a.face,Math.cos(s*.9+n)*.12),t.mark.position.set(a.x,r,a.z),t.ring.position.set(a.x,r+.12,a.z),t.ring.scale.setScalar(1+Math.sin(s*3+n)*.08),Math.hypot(a.x-d.x,a.z-d.z)<u2[a.kind].r+.75&&(p=!0)}else if(a.at===`quay`){let t=_8(e.job.from,n);o.position.set(t.x,t.y,t.z),o.rotation.set(0,a.face,0)}else{let e=_8(a.to,n);t.home||=.001,t.home=Math.min(1,t.home+r/.6);let i=t.home,s=i*i*(3-2*i),c=o.userData.from??=o.position.clone();o.position.set(c.x+(e.x-c.x)*s,c.y+(e.y-c.y)*s+Math.sin(i*Math.PI)*2.6,c.z+(e.z-c.z)*s),o.rotation.set(0,a.face+s*6.28,0)}});let m=o===`winch`&&c.moving===`no`;if(this.aimRing.visible=this.aimLine.visible=m,m){let t=E0(i,d.x,d.y,d.z),n=C0(t.x,t.z),r=n?T0(i,t.x,q,t.z).y+.06:wy(d.x,d.z,s)+.1,a=d.y-(c.load>=0?u2[e.job.loads[c.load].kind].h:0);this.aimRing.position.set(d.x,r,d.z),this.aimLine.position.set(d.x,(r+a)/2,d.z),this.aimLine.scale.y=Math.max(.01,a-r),this.aimRing.material.color.set((c.load>=0?n:p)?this.clear?`#ff9d2e`:`#7dff9a`:`#ffffff`)}let h=w3(e),g=J.find(e=>e.dock===h),_=h?Math.hypot(i.x-h.x,i.z-h.z):0;this.goal.visible=!!h&&!e.job?.shining&&_>(g?.dock.r??12),h&&this.goal.position.set(h.x,0,h.z),this.goal.material.uniforms.a.value=.06+.4*Math.min(1,Math.max(0,(Math.hypot(i.x-this.goal.position.x,i.z-this.goal.position.z)-25)/90)),this.drops.update(r),this.sparks.update(r)}},b8=1900,x8=`
float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 37.0); }
vec3 noised(vec2 p) { // value and slope
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
}`,S8=class{group=new wi;uniforms={uTime:{value:0},uMid:{value:new B},uBoat:{value:new vr},uSwell:{value:xv.map(e=>new vr(e.x,e.z,e.r,0))},uStorm:{value:0},...e8};mesh;wake=new E8(this.uniforms);constructor(){let e=new _d({uniforms:this.uniforms,vertexShader:`uniform float uTime; uniform vec2 uMid; varying vec3 vPos; varying float vFar, vRough; ${e2}
        void main() {
          vec2 p = position.xz + uMid; vFar = length(position.xz); vRough = roughAt(p);
          vPos = vec3(p.x, waveAt(p, uTime, vFar, vRough).x, p.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
        }`,fragmentShader:`uniform float uTime, uMist, uSee; uniform vec3 uGrey; uniform vec4 uBoat; varying vec3 vPos; varying float vFar, vRough;
        ${e2} ${n8} ${x8}
        void main() {
          // the boat's own outline: no water inside the hull, a lace of foam around it
          vec2 q = vPos.xz - uBoat.xy;
          vec2 l = vec2(q.x * uBoat.w - q.y * uBoat.z, q.x * uBoat.z + q.y * uBoat.w);
          float hull = length(l / vec2(1.55, 4.1));
          if (hull < 0.8) discard;

          vec3 w = waveAt(vPos.xz, uTime, vFar, vRough);
          float near = exp(-vFar / 130.0);
          vec3 r1 = noised(vPos.xz * 0.55 + vec2(uTime * 0.5, uTime * 0.35)), r2 = noised(vPos.xz * 1.7 - vec2(uTime * 0.7, -uTime * 0.5));
          vec2 slope = w.yz + r1.yz * 0.16 * (0.25 + 0.75 * near) + r2.yz * 0.13 * near;
          vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
          vec3 eye = normalize(cameraPosition - vPos);
          float fres = 0.03 + 0.97 * pow(1.0 - max(dot(n, eye), 0.0), 5.0);
          fres = min(fres, 0.72);
          vec3 r = reflect(-eye, n); r.y = abs(r.y) + 0.02;

          float lift = smoothstep(-0.8, 0.95, w.x / (1.0 + 0.6 * vRough));
          vec3 body = mix(vec3(0.004, 0.040, 0.072), vec3(0.010, 0.170, 0.190), lift);
          body += vec3(0.02, 0.16, 0.13) * pow(max(dot(-eye, SUN) , 0.0), 3.0) * lift * lift; // light through the crests
          vec3 c = mix(body, skyAt(normalize(r)), fres);
          float glint = pow(max(dot(normalize(r), SUN), 0.0), 220.0);
          c += vec3(1.0, 0.62, 0.32) * glint * 2.6 * (1.0 - uDark);

          float lace = r1.x * 0.6 + r2.x * 0.4;
          // thin, broken threads on the crests only
          float thread = 1.0 - abs(noised(vPos.xz * 3.1 + r1.yz * 0.5).x - 0.5) * 2.0;
          float foam = smoothstep(0.62, 0.92, w.x / (1.0 + 0.35 * vRough) + (r1.x - 0.5) * 0.5) * smoothstep(0.62, 0.9, thread * 0.7 + r2.x * 0.42) * (0.6 + 0.3 * min(1.0, vRough)) * near;
          foam = max(foam, (1.0 - smoothstep(0.98, 1.34, hull + (lace - 0.5) * 0.35)) * 0.85);
          c = mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2))) * vec3(0.62, 0.8, 0.92), uDark * 0.72);
    c = mix(c, vec3(0.80, 0.86, 0.86) * (1.0 - 0.35 * uDark), foam);

          vec3 away = normalize(vec3(-eye.x, 0.004, -eye.z));
          c = mix(c, skyAt(away), smoothstep(150.0, 1500.0, vFar));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uGrey, uMist * smoothstep(8.0, uSee, vFar));
        }`});this.mesh=new vc(function(e){let t=[0],n=0,r=.9;for(;n<b8;)(n+=r)>36&&(r*=1.085),t.push(Math.min(n,b8));let i=[],a=[];for(let n of t)for(let t=0;t<e;t++){let r=t/e*Math.PI*2;i.push(Math.sin(r)*n,0,Math.cos(r)*n)}for(let n=0;n+1<t.length;n++)for(let t=0;t<e;t++){let r=(t+1)%e,i=n*e+t,o=n*e+r,s=i+e,c=o+e;n>0&&a.push(i,c,o),a.push(i,s,c)}let o=new ts;return o.setAttribute(`position`,new go(i,3)),o.setIndex(a),o}(128),e),this.mesh.frustumCulled=!1,this.group.add(this.mesh,this.wake.mesh)}update(e,t,n){this.uniforms.uTime.value=t,this.uniforms.uStorm.value=by.storm,this.uniforms.uSwell.value.forEach((e,t)=>{e.w=t?by.swell[t]:0}),this.uniforms.uMid.value.set(e.x,e.z),this.uniforms.uBoat.value.set(e.x,e.z,Math.sin(e.heading),Math.cos(e.heading)),this.wake.update(e,n)}},C8=56,w8=.2,T8=C8*w8,E8=class{mesh;marks=[];since=0;pos=new Float32Array(336);info=new Float32Array(336);geo=new ts;constructor(e){this.geo.setAttribute(`position`,new po(this.pos,3).setUsage(un)),this.geo.setAttribute(`info`,new po(this.info,3).setUsage(un));let t=[];for(let e=0;e+1<C8;e++)t.push(e*2,e*2+1,e*2+3,e*2,e*2+3,e*2+2);this.geo.setIndex(t),this.mesh=new vc(this.geo,new _d({uniforms:e,transparent:!0,depthWrite:!1,side:2,vertexShader:`uniform float uTime; attribute vec3 info; varying vec3 vInfo; varying vec2 vP; ${e2}
        void main() { vInfo = info; vP = position.xz;
          gl_Position = projectionMatrix * viewMatrix * vec4(position.x, waveAt(position.xz, uTime, 0.0, roughAt(position.xz)).x + 0.09, position.z, 1.0); }`,fragmentShader:`uniform float uTime; varying vec3 vInfo; varying vec2 vP; ${x8}
        void main() {
          float side = abs(vInfo.x), age = vInfo.y;
          float lace = noised(vP * 1.5).x * 0.6 + noised(vP * 3.7 + uTime * 0.2).x * 0.4;
          float core = (1.0 - smoothstep(0.0, 0.55, side)) * (1.0 - smoothstep(0.0, 0.55, age));
          float arms = smoothstep(0.55, 0.82, side) * (1.0 - smoothstep(0.86, 1.0, side)) * (1.0 - age);
          float a = max(core, arms * 0.75) * vInfo.z;
          a *= smoothstep(age * 0.55, age * 0.55 + 0.35, lace + 0.18);
          gl_FragColor = vec4(vec3(0.80, 0.87, 0.88), a * 0.85);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=2}mark(e){let t=Math.sin(e.heading),n=Math.cos(e.heading);return{x:e.x-t*3.7,z:e.z-n*3.7,nx:n,nz:-t,age:0,power:Math.min(1,Math.max(0,Math.abs(e.u)/7+Math.abs(e.power)*.2-.08))}}update(e,t){for(let e of this.marks)e.age+=t;this.since+=t,(this.since>=w8||!this.marks.length)&&(this.since%=w8,this.marks.unshift(this.mark(e)),this.marks.length=Math.min(this.marks.length,55));let n=[this.mark(e),...this.marks];for(let e=0;e<C8;e++){let t=n[Math.min(e,n.length-1)],r=1.1+t.age*.95;for(let n=0;n<2;n++){let i=n?1:-1,a=(e*2+n)*3;this.pos[a]=t.x+t.nx*r*i,this.pos[a+2]=t.z+t.nz*r*i,this.info[a]=i,this.info[a+1]=Math.min(1,t.age/T8),this.info[a+2]=t.power}}this.geo.attributes.position.needsUpdate=this.geo.attributes.info.needsUpdate=!0}};function ex(e,t,n,r,i=1){let a=wy(t,n,r);e.position.set(t,a,n),e.rotation.x=-(wy(t,n+1,r)-a)*i,e.rotation.z=(wy(t+1,n,r)-a)*i}var tx=(e,t,n)=>Math.min(n,Math.max(t,e));function nx(e,t,n=`helm`){return n===`lamp`?t>e?{dist:27,pitch:.5,fov:60,lift:1}:{dist:21,pitch:.42,fov:50,lift:1}:n===`walk`||n===`engine`||n===`pump`?t>e?{dist:10.5,pitch:.62,fov:58,lift:0}:{dist:8,pitch:.55,fov:48,lift:.2}:n===`climb`?t>e?{dist:13,pitch:.3,fov:60,lift:1}:{dist:11,pitch:.26,fov:50,lift:.8}:n===`lens`?t>e?{dist:7.5,pitch:.24,fov:58,lift:.7}:{dist:6.5,pitch:.2,fov:48,lift:.6}:n===`mend`?t>e?{dist:13,pitch:.55,fov:58,lift:.3}:{dist:10,pitch:.48,fov:48,lift:.4}:n===`winch`?t>e?{dist:15.5,pitch:.86,fov:58,lift:-1.2}:{dist:12,pitch:.8,fov:48,lift:-.3}:t>e?{dist:19,pitch:.33,fov:60,lift:1.4}:{dist:15,pitch:.29,fov:48,lift:2}}var rx=class{renderer;scene=new oa;camera=new np(55,1,.5,4e3);boat=function(){let e=`#f3e6cc`,t=`#c8452f`,n=`#2b2f36`,r=`#8c98a3`,i=`#8a5a34`,a=db().slice(5);a.push(Y(X(1.75,.95,1.9),e,[0,q+.47,.75]),Y(X(1.62,.78,1.72),`#23394a`,[0,q+1.3,.75]),Y(X(2.05,.14,2.3),t,[0,q+1.75,.72]),Y(X(1.8,.1,2),`#a63626`,[0,q+1.86,.72]));for(let t of[-.8,.8])for(let n of[-.1,.75,1.6])a.push(Y(X(.12,.8,.12),e,[t,q+1.3,n]));a.push(Y(X(.1,.8,.12),e,[0,q+1.3,1.62]),Y(X(.62,1.35,.06),i,[0,q+.7,-.22]),Y(new W(.05,6,5),`#e8c15a`,[.2,q+.7,-.27])),a.push(Y(Z(.2,.24,1),t,[.5,q+2.3,.1]),Y(Z(.21,.21,.22),e,[.5,q+2.5,.1]),Y(Z(.23,.23,.12),n,[.5,q+2.84,.1]),Y(Z(.05,.07,1.9,6),i,[0,q+2.8,.95]),Y(X(.9,.05,.05),i,[0,q+3.2,.95]),Y(Z(.12,.15,.08,8),n,[0,q+3.78,.95]),Y(new uu(.16,.14,8),n,[0,q+4.1,.95])),a.push(Y(Z(.3,.4,.3),r,[h0.x,q+.15,h0.z]),Y(Z(.15,.15,.42,10),r,[.28,q+.62,h0.z],[0,0,Math.PI/2]),Y(Z(.24,.24,.05,12),`#e0a13a`,[.5,q+.62,h0.z],[0,0,Math.PI/2]),Y(X(.05,.3,.05),i,[.56,q+.74,h0.z]),Y(X(.18,.05,.05),n,[.62,q+.88,h0.z]));for(let e of[-1,1]){for(let t of[-2.4,-.7,1])a.push(Y(new cd(.26,.11,7,12),`#23262b`,[e*1.72,.5,t],[0,Math.PI/2,0]));e>0&&a.push(Y(new cd(.23,.07,7,12),`#f0643c`,[e*.92,q+.55,.45],[0,Math.PI/2,0]))}a.push(Y(X(.12,.78,.86),`#4a4f57`,[-.92,q+.42,.35]),Y(X(.05,.1,.95),`#e0a13a`,[-.96,q+.84,.35]),Y(X(.05,.06,.6),`#2b2f36`,[-.99,q+.15,.35]),...[[0,0],[.16,.08],[-.13,.12],[.05,-.16],[.02,.05]].map(([e,t],n)=>Y(new fu(.13),n%2?`#24262b`:`#30333a`,[-1.12+e*.6,q+.07+(n===4?.12:0),1.15+t])),Y(Z(.05,.07,1,7),r,[x0.x,q+.5,x0.z])),a.push(Y(new cd(.2,.07,6,12),`#d9c08c`,[.78,q+.08,2.1],[Math.PI/2,0,0]),Y(new cd(.17,.06,6,12),`#cdb27c`,[.78,q+.18,2.1],[Math.PI/2,0,0]),Y(Z(.12,.12,.34,8),r,[0,q+.3,3]),Y(X(.6,.1,.1),r,[0,q+.46,3]));let o=new wi;o.add(ub(a));let s=[];for(let e of[-1,1])for(let t of[.33,1.18])s.push(Y(X(.02,.5,.62),`#ffffff`,[e*.82,q+1.32,t]));for(let e of[-.38,.38])s.push(Y(X(.56,.5,.02),`#ffffff`,[e,q+1.32,1.62])),s.push(Y(X(.5,.4,.02),`#ffffff`,[e*1.25,q+1.36,-.12]));o.add(new vc(e6(s),new oc({color:`#ffc873`})));let c=new vc(new W(.11,10,8),new oc({color:`#fff0c4`}));c.position.set(0,q+3.92,.95);let l=new Es(new fs({map:fb(),color:`#ffc878`,transparent:!0,depthWrite:!1,blending:2,fog:!1}));l.position.copy(c.position),l.scale.setScalar(2.2),o.add(c,l);let u=new wi,d=ub([Y(X(.02,.34,.26),t)],!1),f=ub(db().slice(0,5)),p=function(){let e=`#e08a3c`,t=`#fbe6c8`,n=`#2b2320`,r=ub([Y(new W(.15,9,7),e,[0,.15,-.03],[0,0,0],[.85,1.1,1.1]),Y(new W(.115,9,7),e,[0,.36,.07]),Y(new W(.07,7,6),t,[0,.16,.1]),Y(new W(.045,7,5),t,[0,.33,.165]),Y(new W(.014,5,4),n,[.045,.385,.17]),Y(new W(.014,5,4),n,[-.045,.385,.17]),...[-1,1].flatMap(n=>[Y(new uu(.042,.09,4),e,[n*.065,.485,.06]),Y(Z(.032,.035,.16,6),t,[n*.06,.07,.12])]),Y(new cd(.13,.03,5,9,2.6),e,[.1,.1,-.14],[Math.PI/2,0,.4])]);return r.scale.setScalar(1.35),r}();u.add(d),u.position.set(0,q+3.45,.88),p.position.set(-.42,q+1.91,1.2),p.rotation.y=-.5,p.visible=!1;let m=ub([Y(X(.01,.01,.01),t,[0,q,0])]);m.visible=!1,o.add(u,f,p,m);let h=-1,g=``,_=(e,t)=>{if(t!==h&&(h=t,m.visible=t>0,t)){m.geometry.dispose();let e=function(e){let t=[],n=`#23262b`,r=`#f3e6cc`;if(e===1){for(let e=0;e<9;e++){let r=-1.1+e*.275;t.push(Y(new cd(.2,.12,6,10),n,[+Math.sin(r),1.42+Math.cos(r)*.32,2.75+Math.cos(r)*1.65],[0,r+Math.PI/2,0]))}t.push(Y(Z(.34,.38,1.5),`#e0a13a`,[.42,q+2.55,.05]),Y(Z(.36,.36,.3),n,[.42,q+3.2,.05]),Y(Z(.355,.36,.2),r,[.42,q+2.75,.05]))}if(e===2){t.push(Y(Z(.05,.09,2.6,7),`#8a5a34`,[0,2.35,5.2],[Math.PI/2-.2,0,0]),Y(Z(.05,.08,3.4,7),`#8a5a34`,[0,q+4.6,.95]));let e=(e,t,n,r)=>{let i=new ts;return i.setAttribute(`position`,new go([...e,...t,...n,(e[0]+t[0])/2,(e[1]+t[1])/2,(e[2]+t[2])/2,...n,...e],3)),i.setAttribute(`normal`,new go(Array(18).fill(.57),3)),i.setAttribute(`uv`,new go(Array(12).fill(0),2)),i.setIndex([0,1,2]),Y(i,r)};t.push(e([0,q+6.1,1],[0,2.7,6.3],[.35,2.75,3.1],`#fff3dc`),e([0,q+5.2,1.05],[0,2.55,4.6],[.3,q+2.4,1.7],`#f3d9a8`)),t.push(Y(Z(.2,.2,.16,12),`#e8b84a`,[.5,q+2.62,.1]))}if(e===3){for(let e of[-1,1])t.push(Y(X(.1,1.5,2.5),`#5f707d`,[e*.52,.95,3.5],[0,-e*.46,0]),Y(X(.12,.16,2.6),`#e0a13a`,[e*.55,1.62,3.5],[0,-e*.46,0]));t.push(Y(X(.22,1.9,.3),`#4b5a66`,[0,1.05,4.6],[-.25,0,0]),Y(Z(.34,.26,.5,10),`#c8452f`,[0,q+3.3,.95]),Y(Z(.36,.36,.06,10),r,[0,q+3.56,.95]),Y(Z(.04,.05,1.7,6),`#8c98a3`,[0,q+4.4,.95]),Y(X(1.1,.12,.14),r,[0,q+5.2,.95],[0,.5,0]),Y(Z(.3,.34,1.2),`#c8452f`,[.45,q+2.4,.05]),Y(Z(.31,.31,.22),n,[.45,q+2.95,.05]))}return t}(t);m.geometry=e6(e)}let n=`${e.paint}|${e.flag}|${e.pet}`;if(n===g)return;g=n;let r=S6.paint[e.paint],i=S6.flag[e.flag].colors,a=.52/i.length,o=f.material;f.geometry.dispose(),f.geometry=e6(db(r.colors).slice(0,5)),o.emissive.set(r.rarity===`legendary`?`#1fae9c`:`#000000`),o.emissiveIntensity=.75,d.geometry.dispose(),d.geometry=e6(i.map((e,t)=>Y(X(.02,.34,a),e,[0,0,-.02-a*(t+.5)]))),p.visible=e.pet===1};return _({paint:0,flag:0,hat:0,horn:0,pet:0},0),{group:o,lamp:l,flag:u,wear:_}}();sea=new S8;sky=function(){let e=new _d({side:1,uniforms:e8,depthWrite:!1,fog:!1,vertexShader:`varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,fragmentShader:`uniform float uMist; uniform vec3 uGrey; varying vec3 vDir; ${n8}
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec3 d = normalize(vDir), c = skyAt(d);
        float s = max(dot(d, SUN), 0.0);
        if (d.y > 0.02) { // long, thin clouds lit from below
          vec2 q = d.xz / (d.y + 0.16) * vec2(1.1, 2.6);
          float n = noise(q) * 0.55 + noise(q * 2.3 + 7.0) * 0.3 + noise(q * 5.1) * 0.15;
          float m = smoothstep(0.5, 0.78, n) * smoothstep(0.02, 0.2, d.y);
          c = mix(c, mix(${t8(`#8b86a8`)}, ${t8(`#ffc79a`)}, 0.25 + 0.75 * pow(s, 1.5)) * (1.0 - 0.6 * uDark), m * 0.75);
        }
        c += ${t8(`#ffe9c0`)} * smoothstep(0.9990, 0.9995, s) * 3.0 * (1.0 - uDark);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uGrey, uMist * (1.0 - 0.45 * smoothstep(0.1, 0.8, d.y)));
      }`}),t=new vc(new W(10,32,20),e);return t.frustumCulled=!1,t.renderOrder=-1,t}();shore=new p8;mist=0;high=0;fog=new aa(Tb.getHex(),180,1500);buoys=function(){let e=fb();return gv.map((t,n)=>{let r=n%2?`#3f9a5f`:`#d8472f`,i=new vc(new W(.19,8,6),new oc({color:`#ffe2a0`})),a=new Es(new fs({map:e,color:`#ffc878`,transparent:!0,depthWrite:!1,blending:2,fog:!1}));i.position.y=a.position.y=2.18,a.scale.setScalar(3);let o=ub([Y(Z(.85,.65,.7,12),r,[0,.1,0]),Y(Z(.86,.86,.16,12),`#f3e6cc`,[0,.3,0]),Y(Z(.16,.6,1.5,6),r,[0,1.2,0]),Y(Z(.2,.2,.1,8),`#2b2f36`,[0,2,0])],!1);return o.add(i,a),{group:o,light(e,t){a.visible=e,i.material.color.set(`#3a3f46`).lerp(new U(`#ffe2a0`),e?1:t*.6)}}})}();lands=new yb;floes=new xb;rain=new Sb;hemi=new _f(`#b9cdec`,`#5b5148`,1.9);gloom=new U(`#5d6875`);sun=new ap(`#ffd2a0`,2.6);back=0;orbit=0;tilt=0;zoom=1;idle=9;frame=nx(1,1);size={w:1,h:1};post=`helm`;focus=new V;spot=new V;props;maxRatio=1;ratio=1;slow=0;fast=0;ms=16;constructor(e){this.renderer=new u0({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1.15,this.renderer.shadowMap.enabled=!0,this.fog.color.copy(Tb),this.scene.fog=this.fog,this.sun.castShadow=!0,this.sun.shadow.mapSize.set(1024,1024);let t=this.sun.shadow.camera;t.left=t.bottom=-7,t.right=t.top=7,t.near=5,t.far=60,this.sun.shadow.normalBias=.05,this.scene.add(this.sky,this.sea.group,this.boat.group,function(){let e=[],t=[],{x:n,z:r}=sv;e.push(Y(Z(21.5,23.5,5,24),`#6b6460`,[n,-.4,r]),Y(Z(21.7,21.7,.5,24),`#8d857c`,[n,2,r]),Y(Z(14,19,2.2,14),`#6f8f54`,[n-2,3.2,r-4]),Y(new W(8,10,7),`#5f7f49`,[n-6,3,r-9],[0,0,0],[1.2,.7,1])),[[-12,11,.5,`#e9d9bd`,`#b8483a`],[-5.5,14.5,.15,`#c86f52`,`#3f4f63`],[1.5,15,-.05,`#f0e6d0`,`#a63f34`],[8.5,13,-.4,`#7fa3a8`,`#7a3a30`],[-1,5,.1,`#e0c08c`,`#4d5f74`]].forEach(([i,a,o,s,c],l)=>{let u=n+i,d=r+a,f=l===4?4:2.2,p=3.2+l%2*1.1,m=new Cr().makeRotationY(o).setPosition(u,f,d),h=e=>(e.applyMatrix4(m),e.computeVertexNormals(),e);e.push(h(Y(X(4.4,p,3.6),s,[0,p/2,0])),h(Y(new uu(3.5,2.1,4),c,[0,p+1.05,0],[0,Math.PI/4,0],[1.05,1,.9])),h(Y(X(.5,1.4,.5),`#7b6a5c`,[1.2,p+1.3,.4])),h(Y(X(.8,1.6,.1),`#5b3a26`,[-1.2,.8,1.82])));for(let e of[.1,1.3])t.push(h(Y(X(.75,.85,.1),`#ffffff`,[e,p*.5,1.82])))});let i=cv.z1-cv.z0+3,a=(cv.z0+cv.z1)/2-1;e.push(Y(X(2.6,.22,i),`#94683f`,[cv.x,1.5,a]));for(let t=0;t<9;t++){e.push(Y(X(2.62,.05,.14),`#7a5431`,[cv.x,1.62,cv.z0+t*2.5]));for(let n of[-1.15,1.15])e.push(Y(Z(.16,.18,4.2,7),`#5e4029`,[cv.x+n,.3,cv.z0+t*2.5]))}e.push(Y(Z(.07,.09,3.2,6),`#2b2f36`,[cv.x+1,3.2,cv.z1-.6])),t.push(Y(new W(.22,8,6),`#ffffff`,[cv.x+1,4.9,cv.z1-.6]));let o=new wi;return o.add(ub(e,!1),new vc(e6(t),new oc({color:`#ffd08a`}))),o}(),this.shore.group,this.lands.group,this.floes.mesh,this.rain.lines,...this.buoys.map(e=>e.group),this.sun,this.sun.target,this.hemi),this.props=new y8(this.scene,this.boat.group);let n=new ap(`#a9c4ea`,.9);n.position.set(.5,.7,-1),this.scene.add(n)}get facing(){return this.back+this.orbit}calm=!1;set clear(e){this.props.clear=e}get turned(){return this.orbit}resize(e,t){this.size={w:e,h:t},this.frame=nx(e,t,this.post),this.camera.aspect=e/t,this.camera.fov=this.frame.fov,this.camera.updateProjectionMatrix(),this.maxRatio=Math.min(devicePixelRatio||1,2),this.ratio=Math.min(this.ratio===1?this.maxRatio:this.ratio,this.maxRatio),this.renderer.setPixelRatio(this.ratio),this.renderer.setSize(e,t,!1)}adapt(e){if(e>200)return;this.ms+=(e-this.ms)*.05,this.slow=this.ms>21?this.slow+e:0,this.fast=this.ms<17.5?this.fast+e:0;let t=this.ratio;if(this.slow>1200)t=Math.max(Math.min(.75,this.maxRatio),t*.85);else if(this.fast>12e3)t=Math.min(this.maxRatio,t*1.08);else return;this.slow=this.fast=0,Math.abs(t-this.ratio)>.01&&(this.ratio=t,this.renderer.setPixelRatio(t))}onScreen(e,t,n){let r=this.spot.set(e,t,n).project(this.camera);return r.z>1?null:{x:(r.x+1)*this.size.w/2,y:(1-r.y)*this.size.h/2}}seaAt(e,t){let n=this.spot.set(e/this.size.w*2-1,1-t/this.size.h*2,.5).unproject(this.camera).sub(this.camera.position).normalize(),r=-this.camera.position.y/n.y;return n.y>-.005||r>600?null:{x:this.camera.position.x+n.x*r,z:this.camera.position.z+n.z*r}}draw(e,t,n,r,i,a){let o=n.boat,s=n.crew.find(e=>e.s.id===t),c=_4(e,t)?.post??`walk`;if(c!==this.post&&(this.post=c,this.zoom=1,this.post===`winch`&&(this.idle=9)),this.adapt(i*1e3),a.drag.x||a.drag.y||a.looking?this.idle=0:this.idle+=i,this.orbit-=a.drag.x*.006,this.tilt=tx(this.tilt+a.drag.y*.004,-.32,.7),this.zoom=tx(this.zoom*a.zoom,.6,2.2),a.drag.x=a.drag.y=0,a.zoom=1,this.idle>2&&(this.post===`winch`||this.post===`lamp`||this.post===`climb`||this.post===`lens`||this.post===`helm`&&Math.abs(o.u)>1.5)){let e=1-Math.exp(-i*1.6);this.orbit=Math.atan2(Math.sin(this.orbit),Math.cos(this.orbit))*(1-e),this.tilt*=1-e}let l=e.job,u=!!l&&l.shining&&!l.done,d=l&&l.tower>=0?nv[l.tower]:null,f=d&&!u&&(c===`climb`||c===`lens`)?this.props.ashore(t):null;if(f&&d){let e=Math.atan2(d.x-f.x,d.z-f.z)-this.back;this.back+=Math.atan2(Math.sin(e),Math.cos(e))*(1-Math.exp(-i*3.5))}else u?this.back+=this.calm?0:i*.12:(this.high>.02&&(this.back=o.heading+Math.atan2(Math.sin(this.back-o.heading),Math.cos(this.back-o.heading))),this.back+=(o.heading-this.back)*(1-Math.exp(-i*2.4)));let p=this.boat.group;p.position.set(o.x,o.y,o.z),p.rotation.set(o.pitch,o.heading,o.roll,`YXZ`),this.boat.flag.rotation.y=Math.sin(r*7)*.22+.15,this.boat.lamp.scale.setScalar(2.1+Math.sin(r*3.1)*.12);let m=e.job&&!e.job.done?e.job.lamps:[];this.buoys.forEach((e,t)=>{let n=gv[t];if(e.group.visible=Math.hypot(n.x-o.x,n.z-o.z)<(av(n)?650:900),!e.group.visible)return;let i=m.find(e=>e.buoy===t);e.light(!i||i.fix===1,i?.fix??1),ex(e.group,gv[t].x,gv[t].z,r,1.6)}),this.boat.wear(n.ship,n.hull),this.lands.update(o,uy()),this.floes.update(o,r,i);let h=e.storm;e8.uDark.value=h,this.sun.intensity=2.6*(1-.72*h),this.hemi.intensity=1.9*(1-.28*h),this.shore.update(e,n.town,r,i),this.sea.update(o,r,i),this.props.update(e,t,n,i),this.sun.target.position.set(o.x,o.y+1,o.z),this.sun.position.copy(this.sun.target.position).addScaledVector(wb,30);let g=u?{dist:this.size.h>this.size.w?74:58,pitch:.16,fov:58,lift:2}:nx(this.size.w,this.size.h,this.post),_=this.frame,v=1-Math.exp(-i*(u?1.6:4));this.high+=((f||u?1:0)-this.high)*v;for(let e of[`dist`,`pitch`,`fov`,`lift`])_[e]+=(g[e]-_[e])*v;Math.abs(this.camera.fov-_.fov)>.01&&(this.camera.fov=_.fov,this.camera.updateProjectionMatrix());let y=s??{x:0,z:0},b=e.crane,x=e.lamp,S=u?(e=>({x:nv[e].x,y:30.9,z:nv[e].z}))(l.tower):f?{x:f.x,y:f.y+.9,z:f.z}:this.post===`walk`||this.post===`engine`||this.post===`mend`||this.post===`pump`?T0(o,y.x,q+.8,y.z):this.post===`lamp`?T0(o,x.x*.35,1,x.z*.35):this.post===`winch`?T0(o,b.x*.55,q+.6,-1.7+(b.z+1.7)*.5):{x:o.x,y:o.y*.5,z:o.z};this.focus.x+=(S.x-o.x-this.focus.x)*v,this.focus.y+=(S.y-this.focus.y)*(this.calm&&!f&&!u&&this.high<.05?1-Math.exp(-i*.35):v),this.focus.z+=(S.z-o.z-this.focus.z)*v;let C=o.x+this.focus.x,w=this.focus.y,T=o.z+this.focus.z,E=this.back+this.orbit,D=_.pitch+this.tilt,O=_.dist*this.zoom*(1+(this.calm?0:.1*tx(o.u/11,0,1))),k=this.camera;k.position.set(C-Math.sin(E)*Math.cos(D)*O,(1.6+w*.5)*(1-this.high)+w*this.high+Math.sin(D)*O,T-Math.cos(E)*Math.cos(D)*O),k.position.y=Math.max(k.position.y,wy(k.position.x,k.position.z,r)+1.2),k.lookAt(C,w+_.lift,T);let A=this.shore.mistAt(o.x,o.z)*(1-.55*tx((k.position.y-14)/16,0,1));this.mist+=(A-this.mist)*(1-Math.exp(-i*1.5));let j=e8.uSee.value+=((e.lamp.on?165:100)-e8.uSee.value)*(1-Math.exp(-i*2));e8.uMist.value=this.mist,this.fog.color.copy(Tb).lerp(this.gloom,h*.9).lerp(Eb,Math.min(1,this.mist*1.6)),this.fog.near=(180-110*h)*(1-this.mist)+8*this.mist,this.fog.far=(1500-650*h)**(1-this.mist)*j**this.mist,this.rain.update(r,h,k.position),this.renderer.render(this.scene,k)}},ix=[0,60,90,120],ax=10,ox=class{limit;s=0;at=0;constructor(e=90,t=null){this.limit=e;try{let e=JSON.parse(t??``);Number.isFinite(e.s)&&Number.isFinite(e.at)&&e.s>=0&&(this.s=e.s,this.at=e.at)}catch{}}tick(e,t){return t-this.at>ax*6e4&&(this.s=0),this.at=t,this.s+=e,!this.limit||this.s<this.limit*60?!1:(this.s=0,!0)}get minutes(){return this.s/60}save(){return JSON.stringify({s:Math.round(this.s),at:this.at})}},sx=[`x`,`z`,`heading`,`u`,`v`,`yaw`,`power`,`y`,`vy`,`pitch`,`vpitch`,`roll`,`vroll`],cx=[`helm`,`walk`,`winch`,`engine`,`lamp`,`mend`,`climb`,`lens`,`pump`],lx=[`up`,`down`,`no`],ux=[`sunk`,`hook`,`deck`,`home`,`quay`],dx=[`hidden`,`found`,`taken`],fx=e=>Math.round(e*1e3)/1e3;function px(e){let t=e.crane,n=e.job;return{t:Math.round(e.t*60),b:sx.map(t=>fx(e.boat[t])),m:e.crew.map(e=>[e.id,e.name,e.coat,cx.indexOf(e.post),fx(e.x),fx(e.z),fx(e.face),fx(e.speed),e.hull*512+e.skill[0]*64+e.skill[1]*8+e.skill[2]]),c:[fx(t.x),fx(t.z),fx(t.rope),lx.indexOf(t.moving),t.load,fx(t.px),fx(t.pz),fx(t.vx),fx(t.vz)],e:[fx(e.engine.heat),fx(e.engine.steam)],l:[fx(e.lamp.x),fx(e.lamp.z)],w:e.lit,y:fx(e.storm),a:uy(),j:n&&{k:g2.indexOf(n.kind),f:n.from,r:n.lamps.map(e=>fx(e.fix)),n:n.clean,s:n.seed,t:fx(n.seconds),u:fx(n.unload),d:+n.done,l:n.loads.map(e=>[ux.indexOf(e.at),fx(e.x),fx(e.z),fx(e.vx),fx(e.vz),fx(e.face),e.knocks]),b:n.bottles.map(e=>dx.indexOf(e.at)),w:n.waters,...n.tower>=0&&{i:n.mirrors.flatMap(e=>[fx(e.a),+e.set]),h:+n.shining},...n.tow&&{o:[fx(n.tow.x),fx(n.tow.z),fx(n.tow.face),+n.tow.on,+n.tow.slack,n.tow.snaps,+n.tow.early]},...n.water&&{p:fx(n.water)}}}}function mx(e,t){if(![t.t,...t.b,...t.m.flatMap(e=>e.slice(2)),...t.c,...t.e,...t.l,t.w??0,t.y??0,...t.j?[t.j.k,t.j.f,t.j.n,...t.j.r,t.j.s,t.j.t,...t.j.l.flat(),...t.j.b,t.j.w??0,...t.j.i??[],...t.j.o??[],t.j.p??0]:[]].every(Number.isFinite)||t.b.length!==sx.length||t.m.length>4)throw Error(`bad state`);let n=uy();typeof t.a==`string`&&dy(t.a);try{return hx(e,t)}catch(e){throw dy(n),e}}function hx(e,t){let n=t.j&&g2[t.j.k];if(t.j&&(!n||!J[t.j.f]))throw Error(`unknown job`);let r=t.j&&(e.job?.seed===t.j.s&&e.job.kind===n&&e.job.from===t.j.f&&e.job.waters===(t.j.w??0)?e.job:t4(t.j.s,n,t.j.f,t.j.w??0));if(r&&(t.j.r.length!==r.lamps.length||t.j.l.length!==r.loads.length||t.j.b.length!==r.bottles.length||(t.j.i??[]).length!==r.mirrors.length*2||!!r.tow!=(t.j.o?.length===7)))throw Error(`bad job`);e.t=t.t/60,e.lit=(t.w??0)&(rv|iv),e.storm=Math.min(1,Math.max(0,t.y??0)),Sy(e.lit,e.storm),sx.forEach((n,r)=>{e.boat[n]=t.b[r]}),e.crew=t.m.map(([e,t,n,r,i,a,o,s,c=0])=>({...d4(String(e),gx(t),Math.abs(n|0)%4),post:cx[r]??`walk`,x:i,z:a,face:o,speed:s,skill:[c>>6&7,c>>3&7,c&7].map(e=>Math.min(6,e)),hull:Math.min(h2.length-1,c>>9&7)}));for(let t of e.crew)t.post!==`climb`&&t.post!==`lens`||r&&r.mirrors[t.x]||(t.post=`walk`);let[i,a,o,s,c,l,u,d,f]=t.c;if(Object.assign(e.crane,{x:i,z:a,rope:o,moving:lx[s]??`no`,load:r?.loads[c]?c:-1,px:l,pz:u,vx:d,vz:f}),[e.engine.heat,e.engine.steam]=t.e,[e.lamp.x,e.lamp.z]=t.l,r!==e.job&&m4(e,r),r&&t.j){if(r.seconds=t.j.t,r.unload=t.j.u,r.done=!!t.j.d,t.j.l.forEach(([e,t,n,i,a,o,s],c)=>Object.assign(r.loads[c],{at:ux[e]??`sunk`,x:t,z:n,vx:i,vz:a,face:o,knocks:s})),r.clean=t.j.n,t.j.r.forEach((e,t)=>{r.lamps[t].fix=e}),r.mirrors.forEach((e,n)=>{e.a=t.j.i[n*2],e.set=!!t.j.i[n*2+1]}),r.shining=!!t.j.h,r.water=t.j.p??0,r.tow){let[e,n,i,a,o,s,c]=t.j.o;Object.assign(r.tow,{x:e,z:n,face:i,on:!!a,slack:!!o,snaps:s,early:!!c})}t.j.b.forEach((e,t)=>{r.bottles[t].at=dx[e]??`hidden`})}}var gx=e=>String(e??``).replace(/[\p{C}\s]+/gu,` `).trim().slice(0,12)||`Sailor`,_x=6,vx=4,yx=3,bx=4,xx=120,Sx=100,Cx=()=>({steer:{throttle:0,steer:0},move:{x:0,y:0}}),wx=e=>[e.steer.throttle,e.steer.steer,e.move.x,e.move.y].map(e=>Math.round(e*1e3)/1e3),Tx=e=>typeof e==`number`&&Number.isFinite(e)?Math.min(1,Math.max(-1,e)):0,Ex=e=>{let[t,n,r,i]=Array.isArray(e)?e.map(Tx):[];return{steer:{throttle:t??0,steer:n??0},move:{x:r??0,y:i??0}}},e5=()=>({boat:{x:0,z:0,y:0,heading:0,pitch:0,roll:0},hook:{x:0,z:0},crew:{}}),t5=class{net;g;name;term;me;role;host=``;offset=e5();kits=new Map;mine=tb([]);events=[];onSay=()=>{};onPing=()=>{};onEmote=()=>{};onRefused=()=>{};friends=new Map;n=0;past=[];unsent=[];clock=0;lastSnap=0;outbox=[];lead=-1;hostOrder=Cx();hostGone=!1;greeted=-9;refused=!1;metHost=!1;linked=new Set;constructor(e,t,n,r,i=0){this.net=e,this.g=t,this.name=n,this.term=i,this.me=e.selfId,this.name=gx(n),this.role=r?`host`:`finding`;let a=t.crew[0];t.crew=[Object.assign(a,{id:this.me,name:this.name})],r&&(this.host=this.me),e.onJoin=e=>{this.linked.add(e),this.hello(e)},e.onLeave=e=>{this.linked.delete(e),this.gone(e)},e.onMessage=(e,t)=>{try{this.read(e,t)}catch(e){console.warn(`crew message ignored`,e)}}}get waited(){return this.role===`finding`?this.clock:0}get link(){return this.net.link?.()??null}takeLead(){if(this.role===`finding`){this.role=`host`,this.host=this.me,this.term=0;for(let[e,t]of[...this.friends])this.board(e,t.name)}}bring(e){this.mine=e,this.trained(this.me,e),this.send({k:`wear`,w:nb(e)})}trained(e,t){let n=_4(this.g,e);n&&(n.skill=[...t.skill],n.hull=t.hull)}send(e,t){this.net.send(e,t)}hello(e){this.send({k:`hi`,name:this.name,net:5,host:this.role===`host`,w:nb(this.mine)},e)}isAwake(e){let t=this.friends.get(e);return!!t&&this.clock-t.heard<2.5}step(e){let t=this.g;if(this.n++,this.clock+=n2,this.n%600==0&&this.bring(this.mine),this.past.push({n:this.n,o:e}),this.past.length>xx&&this.past.shift(),e.press&&this.unsent.push([this.n,e.press]),this.role===`finding`)g3(t,{[this.me]:e}),this.events.push(...t.events.splice(0)),this.n%60==0&&this.seek();else if(this.role===`host`){let n={[this.me]:e};for(let[e,r]of this.friends){let i=_4(t,e);i&&(this.clock-r.heard>bx&&(r.order=Cx(),i.post!==`walk`&&u3(t,i)),n[e]={...r.order,press:r.presses.shift()?.press})}g3(t,n);let r=t.events.splice(0);if(this.events.push(...r),this.outbox.push(...r),this.unsent=[],(this.n%_x===0||r.length)&&this.snapshot(e),this.n%60==0)for(let e of this.linked)_4(t,e)||this.hello(e)}else g3(t,this.orders(e)),t.events=[],(this.n%vx===0||e.press)&&(this.send({k:`i`,n:this.n,o:wx(e),p:this.unsent}),this.unsent=[]),!_4(t,this.me)&&this.clock-this.greeted>1&&(this.greeted=this.clock,this.hello(this.host)),(this.hostGone||this.clock-this.lastSnap>yx)&&this.succeed()}orders(e){let t={};for(let[e,n]of this.friends)t[e]=n.order;return t[this.host]=this.hostOrder,t[this.me]=e,t}snapshot(e){let t={};for(let[e,n]of this.friends)t[e]=n.presses.length?n.presses[0].n-1:n.n;this.send({k:`s`,term:this.term,g:px(this.g),ack:t,o:wx(e),ev:this.outbox}),this.outbox=[]}seek(){for(let e of this.linked)this.hello(e);this.clock>5&&!this.metHost&&this.friends.size&&[...this.friends.keys()].every(e=>this.me<e)&&this.takeLead()}board(e,t){if(_4(this.g,e))return;if(this.g.crew.length>=4){this.friends.delete(e),this.send({k:`full`},e);return}let n=[0,1,2,3].find(e=>!this.g.crew.some(t=>t.coat===e))??0;this.g.crew.push(d4(e,t,n));let r=this.kits.get(e);r&&this.trained(e,r),this.onSay(`${t} came aboard!`),this.snapshot(this.past.at(-1)?.o??Cx())}succeed(){let e=this.g.crew.map(e=>e.id).filter(e=>e!==this.host).find(e=>e===this.me||this.isAwake(e));if(e!==this.me&&(e||!this.hostGone))return;let t=this.host,n=this.hostGone,r=_4(this.g,t)?.name;this.role=`host`,this.host=this.me,this.term++,this.hostGone=!1,this.outbox=[],n?this.drop(t):this.friends.has(t)||this.friends.set(t,{name:r??``,order:Cx(),presses:[],n:0,heard:this.clock});for(let e of this.friends.values())e.presses=[];r&&this.onSay(n?`${r} went ashore. The trip goes on`:`${r} is away. The trip goes on`)}drop(e){let t=_4(this.g,e);this.friends.delete(e),delete this.offset.crew[e],t&&(u3(this.g,t),this.g.crew=this.g.crew.filter(e=>e!==t))}gone(e){let t=_4(this.g,e)?.name;this.role===`finding`&&(this.metHost=!1),this.role===`guest`&&e===this.host?(this.hostGone=!0,this.friends.delete(e)):this.role===`host`?(this.drop(e),t&&this.onSay(`${t} went ashore`)):this.friends.delete(e)}read(e,t){if(!e||typeof e!=`object`)return;let n=this.friends.get(t);if(n&&(n.heard=this.clock),e.k===`hi`){if(e.net!==5){this.role===`finding`?this.refuse(`version`):this.onSay(`A friend has another version. Reload on both devices`),this.hello(t);return}let r=gx(e.name);this.kits.set(t,tb(e.w)),n?n.name=r:this.friends.set(t,{name:r,order:Cx(),presses:[],n:0,heard:this.clock}),e.host&&(this.metHost=!0),this.role===`host`&&this.board(t,r)}else if(e.k===`full`)this.role===`finding`&&this.refuse(`full`);else if(e.k===`away`)this.role===`guest`&&t===this.host?this.lastSnap=-99:n&&(n.heard=-99);else if(e.k===`i`){if(!n||!Number.isFinite(e.n))return;if(n.order=Ex(e.o),n.n=e.n,this.role===`host`&&Array.isArray(e.p))for(let[t,r]of e.p.slice(0,20))n.presses.push({n:t,press:r})}else if(e.k===`s`)this.correct(e,t);else if(e.k===`ping`)_4(this.g,t)&&Number.isFinite(e.x)&&Number.isFinite(e.z)&&this.onPing(t,e.x,e.z);else if(e.k===`wear`){let n=tb(e.w);this.kits.set(t,n),this.trained(t,n)}else e.k===`emote`&&_4(this.g,t)&&Number.isInteger(e.e)&&this.onEmote(t,e.e)}refuse(e){this.refused||(this.refused=!0,this.onRefused(e))}correct(e,t){let n=e.term>this.term||e.term===this.term&&t!==this.host&&t<this.host;if(this.role===`finding`){if(!e.g.m.some(e=>e[0]===this.me))return}else if(!n&&(t!==this.host||e.term!==this.term))return;let r=this.g,i=this.role!==`guest`||t!==this.host,a={t:Math.round(r.t*60),boat:{...r.boat},hook:{x:r.crane.px,z:r.crane.pz},crew:r.crew.map(e=>({id:e.id,x:e.x,z:e.z}))};mx(r,e.g),this.role===`host`&&this.onSay(`${_4(r,t)?.name??`A friend`} is leading now`),this.role===`finding`&&this.onSay(`You are aboard!`),this.role=`guest`,this.host=t,this.term=e.term,this.lastSnap=this.clock,this.hostGone=!1,this.hostOrder=Ex(e.o);let o=e.ack?.[this.me]??this.n,s=Math.min(Sx,Math.max(0,this.n-o));this.lead=i||this.lead<0?s:this.lead+(s-this.lead)*.1;let c=a.t-e.g.t;i||Math.abs(c-this.lead)>30?c=Math.round(this.lead):c<this.lead-2?c++:c>this.lead+2&&c--,c=Math.min(Sx,Math.max(0,c));let l=this.past.filter(e=>e.n>o&&e.n<=this.n-c&&e.o.press).map(e=>e.o.press);for(let e=0;e<c;e++){let t=this.past.find(t=>t.n===this.n-c+1+e),n=t?.o??Cx(),i=t&&t.n>o?n.press:void 0;i&&l.push(i),g3(r,this.orders({...n,press:l.shift()}))}r.events=[],Array.isArray(e.ev)&&this.events.push(...e.ev);let u=this.offset;if(i)this.offset=e5();else{for(let e of Object.keys(u.boat))u.boat[e]+=a.boat[e]-r.boat[e];u.hook.x+=a.hook.x-r.crane.px,u.hook.z+=a.hook.z-r.crane.pz;for(let e of r.crew){let t=a.crew.find(t=>t.id===e.id);if(!t)continue;let n=u.crew[e.id]??={x:0,z:0};n.x+=t.x-e.x,n.z+=t.z-e.z,Math.hypot(n.x,n.z)>2&&(n.x=n.z=0)}Math.hypot(u.boat.x,u.boat.z)>12&&(this.offset=e5())}}settle(e){let t=Math.exp(-e*7),n=this.offset;for(let e of[n.boat,n.hook,...Object.values(n.crew)])for(let n in e)e[n]*=t}ping(e,t){this.send({k:`ping`,x:Math.round(e*10)/10,z:Math.round(t*10)/10}),this.onPing(this.me,e,t)}emote(e){this.send({k:`emote`,e}),this.onEmote(this.me,e)}away(){this.send({k:`away`})}leave(){this.net.leave(),this.g.crew=this.g.crew.filter(e=>e.id===this.me),this.g.crew.length||(this.g.crew=[d4(this.me,this.name,0,`helm`)]),this.friends.clear()}},n5=`modulepreload`,r5={},i5={},a5=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},o5=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e,t){return new URL(e,t).href}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return a5(r5,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?i5[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:n5,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete i5[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(i5[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},s5=[{urls:`stun:stun.l.google.com:19302`},{urls:`stun:global.stun.twilio.com:3478`},{urls:`stun:stun.cloudflare.com:3478`}],c5=[`relay.snort.social`,`nostr.data.haus`,`no.str.cr`,`nostr.overmind.lol`,`relay.dwadziesciajeden.pl`,`relay.primal.net`,`nos.lol`,`nostr.bitcoiner.social`,`nostr-01.yakihonne.com`,`nostrelay.circum.space`,`relay.mostro.network`,`nostr.azzamo.net`,`nostr.sathoarder.com`,`relay.fundstr.me`].map(e=>`wss://${e}`);async function l5(e){let{joinRoom:t,getRelaySockets:n}=await o5(async()=>{let{joinRoom:e,getRelaySockets:t}=await import(`./dist-Dj31u4IE.js`);return{joinRoom:e,getRelaySockets:t}},[],import.meta.url),r=new URLSearchParams(location.search).get(`relay`),i=r&&/^ws:\/\/localhost:\d+$/.test(r)?[r,`ws://localhost:1`]:void 0,a=function(){let e=new Set,t=new Set,n=0,r=``,i=!1,a=0,o=(e,t=``)=>{for(let n of t.matchAll(/candidate:\S+ \d \w+ \d+ (\S+) \d+ typ (\w+)/g))e.add(n[2]===`host`?n[1].endsWith(`.local`)?`L`:`l`:n[2]===`relay`?`R`:`P`)};class s extends RTCPeerConnection{counted=!1;constructor(i){super(i),this.addEventListener(`icecandidate`,t=>o(e,t.candidate?.candidate)),this.addEventListener(`signalingstatechange`,()=>{this.remoteDescription&&this.signalingState!==`closed`&&(n||=Date.now(),this.counted||(this.counted=!0,a++),o(t,this.remoteDescription.sdp))});let s=()=>{this.remoteDescription&&(r=`${this.iceConnectionState}/${this.connectionState}`,this.connectionState===`failed`&&l.failed())};this.addEventListener(`iceconnectionstatechange`,s),this.addEventListener(`connectionstatechange`,s)}addIceCandidate(e){return o(t,e?.candidate),super.addIceCandidate(e)}}let c=e=>[...e].sort().join(``)||`-`,l={Watched:s,failed:()=>{},linked(e){i=e,n=e?0:n},get found(){return i||n>0},get blocked(){return!i&&n>0&&Date.now()-n>14e3},get detail(){return`${c(e)}:${c(t)} ${r||`waiting`}${i?` linked`:``} · try ${a}`}};return l}(),o=new Set,s=[],c=e=>{s?s.push(e):e()},l=()=>{let n=t({appId:`darshniak.github.io/HarbourLights`,password:e,identity:`none`,rtcConfig:{iceServers:i?[]:s5},rtcPolyfill:a.Watched,relayConfig:{urls:i??c5,warnOnRelayFailure:!1}},`hl-${e}`);n.onError(e=>{console.warn(`crew link:`,e.code,e.message),e.code===`peer-connect-failed`&&m()});let r=n.makeAction(`m`);return r.onMessage((e,t)=>{let n;try{n=JSON.parse(e)}catch{return}c(()=>_.onMessage(n,t.peerId))}),n.onPeerJoin(e=>{o.add(e.peerId),a.linked(!0),c(()=>_.onJoin(e.peerId))}),n.onPeerLeave(e=>{o.delete(e.peerId),a.linked(o.size>0),c(()=>_.onLeave(e.peerId))}),{room:n,wire:r}},u=l(),d=!1,f=0,p=0,m=(e=500+Math.random()*1500)=>{d||f||o.size||(f=window.setTimeout(async()=>{!d&&!o.size&&(await u.room.leave().catch(()=>{}),d||(u=l())),f=0},e))};a.failed=()=>m();let h=()=>{document.hidden?p=Date.now():p&&Date.now()-p>2e3&&m(200)};document.addEventListener(`visibilitychange`,h);let g=(e,t,n=0)=>{u.wire.send(e,t?{target:t}:void 0).catch(()=>{!d&&n<4&&(!t||o.has(t))&&setTimeout(()=>g(e,t,n+1),200*(n+1))})},_={selfId:(await u.room.getSelf()).peerId,onMessage:()=>{},onJoin:()=>{},onLeave:()=>{},send(e,t){g(JSON.stringify(e),t)},leave(){d=!0,clearTimeout(f),document.removeEventListener(`visibilitychange`,h),u.room.leave()},link(){return{open:Object.values(n()).filter(e=>e?.readyState===1).length,all:(i??c5).length,found:a.found,blocked:a.blocked,detail:a.detail}}};return setTimeout(()=>{let e=s;s=null;for(let t of e)t()},0),_}var u5=`ABCDEFGHJKMNPQRSTUVWXYZ23456789`,d5=e=>e.toUpperCase().replace(/[^A-Z0-9]/g,``).slice(0,5),f5=[1,1.15,1.3],p5=[`Sea and engine`,`Signals and tools`,`Music`],m5=`harbour-lights.example.com`,h5=/^[a-z0-9][a-z0-9_-]{2,15}$/,g5=e=>e.trim().toLowerCase(),_5=class extends Error{},v5=class{cfg;shelf;go;now;login=null;id=``;until=0;auth;tokens;docs;constructor(e,t,n=(e,t)=>fetch(e,t),r=()=>Date.now()){this.cfg=e,this.shelf=t,this.go=n,this.now=r,this.auth=e.auth??`https://identitytoolkit.googleapis.com/v1`,this.tokens=e.token??`https://securetoken.googleapis.com/v1`,this.docs=`${e.store??`https://firestore.googleapis.com/v1`}/projects/${e.projectId}/databases/(default)/documents`;try{let e=JSON.parse(t.get(`login`)??`null`);e?.uid&&e.name&&e.refresh&&(this.login={uid:String(e.uid),name:String(e.name),refresh:String(e.refresh)})}catch{}}async ask(e,t){let n=await this.go(e,{...t,signal:AbortSignal.timeout(15e3)});return{ok:n.ok,status:n.status,json:await n.json().catch(()=>({}))}}post(e,t){return this.ask(`${e}?key=${this.cfg.apiKey}`,{method:`POST`,headers:{"content-type":`application/json`},body:JSON.stringify(t)})}keep(e,t,n,r,i){this.login={uid:t,name:e,refresh:r},this.id=n,this.until=this.now()+(Number(i)||3600)*1e3-6e4,this.shelf.set(`login`,JSON.stringify(this.login))}async enter(e,t,n){e=g5(e);try{let r=await this.post(`${this.auth}/accounts:${n?`signUp`:`signInWithPassword`}`,{email:`${e}@${m5}`,password:t,returnSecureToken:!0});if(r.ok)return this.keep(e,r.json.localId,r.json.idToken,r.json.refreshToken,r.json.expiresIn),`ok`;let i=String(r.json?.error?.message??``);return/EMAIL_EXISTS/.test(i)?`taken`:/EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_LOGIN|USER_DISABLED/.test(i)?`wrong`:/TOO_MANY/.test(i)||r.status===429?`busy`:r.status>=500?`offline`:`closed`}catch{return`offline`}}leave(){this.login=null,this.id=``,this.until=0,this.shelf.set(`login`,null)}async token(){if(!this.login)throw new _5;if(this.id&&this.now()<this.until)return this.id;let e=this.login,t=await this.ask(`${this.tokens}/token?key=${this.cfg.apiKey}`,{method:`POST`,headers:{"content-type":`application/x-www-form-urlencoded`},body:`grant_type=refresh_token&refresh_token=${encodeURIComponent(e.refresh)}`});if(!t.ok)throw/TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN/.test(String(t.json?.error?.message))?(this.leave(),new _5):Error(`sign-in ${t.status}`);return this.keep(e.name,e.uid,t.json.id_token,t.json.refresh_token,t.json.expires_in),this.id}name=()=>`${this.docs.slice(this.docs.indexOf(`/projects/`)+1)}/careers/${this.login.uid}`;async doc(e,t){let n=await this.token();return this.ask(t?`${this.docs}:commit`:`${this.docs}/careers/${this.login.uid}`,{method:e,keepalive:!0,headers:{authorization:`Bearer ${n}`,...t?{"content-type":`application/json`}:{}},body:t?JSON.stringify(t):void 0})}async read(){let e=await this.doc(`GET`);if(e.status===404)return null;if(!e.ok)throw Error(`read ${e.status}`);return{data:String(e.json.fields?.data?.stringValue??``),at:String(e.json.updateTime)}}async write(e,t){await this.token();let n=await this.doc(`POST`,{writes:[{update:{name:this.name(),fields:{data:{stringValue:e}}},currentDocument:t?{updateTime:t}:{exists:!1}}]});if(n.ok)return!0;if(n.status===409||n.status===412||/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND/.test(String(n.json?.error?.status)))return!1;throw Error(`write ${n.status}`)}async erase(e){if(!this.login)return`wrong`;let t=await this.enter(this.login.name,e,!1);if(t!==`ok`)return t;try{let e=await this.doc(`DELETE`);return!e.ok&&e.status!==404||!(await this.post(`${this.auth}/accounts:delete`,{idToken:await this.token()})).ok?`offline`:(this.leave(),`ok`)}catch{return`offline`}}},y5={wrong:`That name and password do not match an account.`,taken:`That name is taken. If it is yours, tap Sign in.`,busy:`Too many tries. Please wait a few minutes.`,offline:`Cannot reach the cloud. Check the connection and try again.`,closed:`The cloud did not accept this. Please try again later.`},b5=(e,t)=>t.map(([t,n])=>`<button data-set="${e}" data-value="${t}">${n}</button>`).join(``),x5=`
  <h3>Text size</h3><div class="pick" role="group" aria-label="Text size">${b5(`text`,[[`0`,`Normal`],[`1`,`Large`],[`2`,`Larger`]])}</div>
  <h3>Sound</h3>${p5.map((e,t)=>`<label class="vol"><span>${e}</span><input type="range" min="0" max="100" step="5" data-vol="${t}"></label>`).join(``)}
  <h3>Less movement</h3><p class="small">A steadier camera, and screens that appear at once.</p><div class="pick" role="group" aria-label="Less movement">${b5(`calm`,[[`false`,`Off`],[`true`,`On`]])}</div>
  <h3>Clear colours</h3><p class="small">Blue and orange in place of green and red, and a square for each finished step.</p><div class="pick" role="group" aria-label="Clear colours">${b5(`clear`,[[`false`,`Off`],[`true`,`On`]])}</div>
  <div class="for-touch"><h3>One-handed</h3><p class="small">Stick and buttons under one thumb. This uses the joystick.</p><div class="pick" role="group" aria-label="One-handed">${b5(`hand`,[[`left`,`Left`],[`both`,`Both hands`],[`right`,`Right`]])}</div></div>
  <h3 id="rest-title">Break bell</h3><p class="small">After a long stretch the harbour bell suggests a break. The game never stops you.</p>
  <div class="rest-in" role="group" aria-labelledby="rest-title">${ix.map(e=>`<button data-rest="${e}">${e?`${e} min`:`Off`}</button>`).join(``)}</div>`,S5=`
  <form class="out"><p class="small">Keep your career safe, and go on with it on your other phone or laptop. No email needed.</p>
    <label>Name<input name="user" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16"></label>
    <label>Password<input name="pass" type="password" autocomplete="current-password" maxlength="100"></label>
    <p class="answer" role="alert"></p>
    <div class="two"><button type="button" data-new>New account</button><button type="submit" class="main">Sign in</button></div>
    <p class="small">Please write the password down. Without an email address nobody can send you a new one.</p></form>
  <div class="in" hidden><p class="who"></p><p class="small cloud-state" role="status"></p><button class="big" data-sync>Save now</button><button class="plain" data-out>Sign out</button><button class="plain" data-erase>Delete the account</button>
    <form class="erase" hidden><p class="small">This removes the account and its copy in the cloud. The career on this device stays.</p><label>Password<input name="pass" type="password" autocomplete="current-password" maxlength="100"></label><p class="answer" role="alert"></p><div class="two"><button type="button" data-keep>Keep it</button><button type="submit">Delete</button></div></form></div>`,C5=class{root;onComfort=()=>{};onEnter=async()=>`offline`;onOut=()=>{};onSync=()=>{};onErase=async()=>`offline`;q=e=>this.root.querySelector(e);comfort;waiting=!1;constructor(e){this.root=e;for(let t of e.querySelectorAll(`[data-page]`))t.addEventListener(`click`,()=>this.page(Number(t.dataset.page)));for(let t of e.querySelectorAll(`[data-set]`))t.addEventListener(`click`,()=>{let e=t.dataset.value,n=t.dataset.set;this.change({[n]:n===`text`?Number(e):n===`hand`?e:e===`true`})});for(let t of e.querySelectorAll(`[data-vol]`))t.addEventListener(`input`,()=>{let e=[...this.comfort.vol];e[Number(t.dataset.vol)]=Number(t.value)/100,this.change({vol:e})});let t=this.q(`.out`),n=this.q(`.erase`);t.addEventListener(`submit`,e=>{e.preventDefault(),this.enter(t,!1)}),this.q(`[data-new]`).addEventListener(`click`,()=>void this.enter(t,!0)),this.q(`[data-sync]`).addEventListener(`click`,()=>this.onSync()),this.q(`[data-out]`).addEventListener(`click`,()=>this.onOut()),this.q(`[data-erase]`).addEventListener(`click`,()=>{n.hidden=!1,n.querySelector(`input`).focus()}),this.q(`[data-keep]`).addEventListener(`click`,()=>{n.hidden=!0,n.reset()}),n.addEventListener(`submit`,e=>{e.preventDefault();let t=n.querySelector(`input`);this.wait(n,()=>this.onErase(t.value)).then(e=>{e&&(n.hidden=!0,n.reset())})})}page(e){this.root.querySelectorAll(`[data-page]`).forEach((t,n)=>t.setAttribute(`aria-selected`,String(n===e))),this.root.querySelectorAll(`.page`).forEach((t,n)=>{t.hidden=n!==e})}change(e){this.show({...this.comfort,...e}),this.onComfort(this.comfort)}show(e,t=e.calm){this.comfort=e;let n={...e,calm:!!t};for(let e of this.root.querySelectorAll(`[data-set]`))e.setAttribute(`aria-pressed`,String(String(n[e.dataset.set])===e.dataset.value));for(let t of this.root.querySelectorAll(`[data-vol]`))t.value=String(Math.round(e.vol[Number(t.dataset.vol)]*100))}async wait(e,t){if(this.waiting)return!1;let n=e.querySelector(`.answer`);this.waiting=!0,n.textContent=`One moment…`,e.classList.add(`busy`);let r=await t();return this.waiting=!1,e.classList.remove(`busy`),n.textContent=r===`ok`?``:y5[r],r===`ok`}async enter(e,t){let[n,r]=e.querySelectorAll(`input`),i=e.querySelector(`.answer`);h5.test(g5(n.value))?r.value.length<(t?8:1)?(i.textContent=t?`Please use a password of at least 8 characters.`:`Please type the password.`,r.focus()):await this.wait(e,()=>this.onEnter(n.value,r.value,t))&&e.reset():(i.textContent=`A name has 3 to 16 letters or numbers, a to z.`,n.focus())}cloud(e,t,n,r){this.q(`[data-page="2"]`).hidden=!e,this.q(`.out`).hidden=!!t,this.q(`.in`).hidden=!t,t&&(this.q(`.who`).textContent=`Signed in as ${t}`,this.q(`[data-sync]`).disabled=n===`saving`,this.q(`.cloud-state`).textContent=n===`saving`?`Saving…`:n===`update`?`Your other device has a newer version of the game. Reload this page to go on saving.`:n===`waiting`?`Not in the cloud yet. Your career is safe on this device and will be saved once the connection is back.`:`Your career is in the cloud (${new Date(r).toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`})}).`)}},w5=e=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e}</svg>`,T5=w5(`<path d="M3 10v4h4l8 4V6l-8 4z"/><path d="M18.5 9.5a4 4 0 0 1 0 5M20.8 7a8 8 0 0 1 0 10"/>`),E5=w5(`<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>`),e7=w5(`<path d="M4 10v4h3l5 4V6L7 10z"/><path d="m16 10 4 4m0-4-4 4"/>`),t7=w5(`<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6-2-3 1-5 3 1 2 3 3 1M8 12l1.5-4M12 15l3 2 1 4"/>`),n7=w5(`<path d="M5 21V4h13M5 8l5-4M18 4v6"/><path d="M18 10a2.5 2.5 0 1 1-2.5 2.5M3 21h6"/>`),r7=w5(`<path d="M12 4v15m-6-6 6 6 6-6"/>`),i7=w5(`<path d="M12 20V5m-6 6 6-6 6 6"/>`),a7=w5(`<path d="M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.500 2C11 9 10 6 12 3z"/>`),o7=w5(`<path d="M4 9h6l4-3v12l-4-3H4zM18 8l3-1.500M18 12h3.500M18 16l3 1.500M7 15v5"/>`),s7=w5(`<path d="M14 4 6.500 8l2 4L16 8zM11.500 9.500 19 20M16 8l3-1-2-4-3 1"/>`),c7=w5(`<path d="M4 20h4v-4h4v-4h4V8h4M6 11V4m-3 3 3-3 3 3"/>`),l7=w5(`<ellipse cx="12" cy="10" rx="5" ry="7"/><path d="M12 17v4M8 21h8M10 8l3-2"/>`),u7=w5(`<path d="m5 12.500 4.500 4.500L19 7"/>`),d7=w5(`<circle cx="12" cy="12" r="4"/><path d="M8 12c0-3 2-6 6-6h7M16 12c0 3-2 6-6 6H3"/>`),f7=w5(`<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>`),p7=w5(`<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4m0-13.4L5.3 18.7"/>`),m7={walk:[t7,`Walk`],steer:[p7,`Steer`],crane:[n7,`Crane`],lower:[r7,`Lower`],raise:[i7,`Raise`],engine:[a7,`Engine`],stoke:[a7,`Stoke`],lamp:[o7,`Light`],mend:[s7,`Repair`],strike:[s7,`Hit`],climb:[c7,`Climb`],tune:[l7,`Mirror`],lock:[u7,`Lock`],ignite:[a7,`Light it!`],tow:[d7,`Tow`],bail:[f7,`Pump`],pump:[f7,`Pump!`]},h7=w5(`<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-4 2.5-6.5 6-6.5s6 2.5 6 6.5M16 5.2a3 3 0 0 1 0 5.7M17.5 14c2.3.7 3.5 2.8 3.5 6"/>`),g7=[`👋`,`👍`,`😂`,`❤️`],_7={helm:`At the wheel`,walk:`On deck`,winch:`On the crane`,engine:`Stoking`,lamp:`On the light`,mend:`Mending`,climb:`On the tower`,lens:`At the mirrors`,pump:`Pumping`},v7=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 19 20l-7-4-7 4z" fill="currentColor"/></svg>`,y7=w5(`<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>`),b7=`<svg viewBox="-100 -100 200 200" aria-hidden="true">
  <defs><radialGradient id="wood" gradientUnits="userSpaceOnUse" r="98"><stop offset=".5" stop-color="#7a4a28"/><stop offset=".74" stop-color="#b87a45"/><stop offset="1" stop-color="#8a5530"/></radialGradient>
  <radialGradient id="brass" cx=".38" cy=".32"><stop offset="0" stop-color="#fff0bd"/><stop offset=".55" stop-color="#e0aa4e"/><stop offset="1" stop-color="#94652a"/></radialGradient></defs>
  ${[45,90,135,180,225,270,315,0].map(e=>`<g transform="rotate(${e})"><path d="M-4 0v-70h8V0z" fill="${e?`#9a6236`:`#fff3dc`}"/><path d="M-4-68c-4-6 -5-14-3-20 1-7 3-9 7-9s6 2 7 9c2 6 1 14-3 20z" fill="${e?`#a86c3c`:`#fff3dc`}" stroke="#4d2d17" stroke-width="1.5"/></g>`).join(``)}
  <circle r="61" fill="none" stroke="#4d2d17" stroke-width="19"/><circle r="61" fill="none" stroke="url(#wood)" stroke-width="16"/><circle r="61" fill="none" stroke="#e0aa4e" stroke-width="2.5"/>
  <circle r="20" fill="#4d2d17"/><circle r="18" fill="url(#brass)"/><circle r="5" fill="#94652a"/></svg>`,x7=class{zone;base;knob;act;second;helm;onSheetClosed=()=>{};onSteerType=()=>{};onRest=()=>{};wheel;mark;fill;grip;drawn=``;onMute=()=>!1;speed;dir;note;hint;noteT=0;last=``;lastAct=``;lastJob=``;onBoard=()=>{};onStartCrew=()=>{};onJoinCrew=()=>{};onShare=()=>{};onAshore=()=>{};onLead=()=>{};onEmote=()=>{};lastCrew=``;tags=new Map;constructor(e,t){e.innerHTML=`
      <div class="strip"><span class="read"><span data-speed>0</span> kn</span><span class="read dir" data-dir>N</span></div>
      <div class="job" role="status"><i class="arrow">${v7}</i><span class="todo"></span><span class="far"></span><span class="pips"></span></div>
      <button class="next" hidden>Choose a job</button>
      <button class="mute" aria-label="Sound" aria-pressed="${!t}">${t?e7:E5}</button>
      <button class="mates-btn" aria-label="Sail with friends">${h7}<i></i></button>
      <button class="gear" aria-label="Settings">${y7}</button>
      <div class="gauge" aria-hidden="true"><i></i></div><div class="labels" aria-hidden="true"></div>
      <div class="note" role="status"></div>
      <div class="hint touch"><span class="for-stick">Push the stick up to sail</span><span class="for-wheel">Slide the lever up, then turn the wheel</span></div>
      <div class="hint keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> sail <i></i> drag to look <i></i> <kbd>E</kbd> leave the wheel <i></i> <kbd>Q</kbd> horn</div>
      <div class="zone" aria-hidden="true"><div class="base"><i class="up"></i><div class="knob"></div></div></div>
      <div class="helm" aria-hidden="true">
        <div class="wheel">${b7}</div>
        <div class="rudder"><div class="track"><i class="fill"></i><i class="mid"></i><i class="mark"></i></div></div>
      </div>
      <div class="lever" aria-hidden="true"><b>Gas</b><i class="slot"></i><i class="idle"></i><div class="grip"></div><b>Brake</b></div>
      <button class="act"></button><button class="second"></button>
      <div class="emotes"><div class="row" hidden>${g7.map((e,t)=>`<button data-emote="${t}" aria-label="${[`Wave`,`Thumbs up`,`Laugh`,`Heart`][t]}">${e}</button>`).join(``)}</div><button class="smile" aria-label="Send a feeling">😊</button></div>
      <button class="update" hidden>New version ready. Tap to refresh</button>
      <small class="ver">v${Sr}</small>
      <dialog class="sheet settings" aria-labelledby="steer-title"><h2 id="steer-title">Settings</h2>
        <div class="tabs" role="tablist"><button role="tab" data-page="0" aria-selected="true">Steering</button><button role="tab" data-page="1" aria-selected="false">Comfort</button><button role="tab" data-page="2" aria-selected="false" hidden>Account</button></div><div class="page" role="tabpanel">
        <div class="choices">
          <button data-steer="stick"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="78" fill="none" stroke="currentColor" stroke-width="8" opacity=".5"/><circle cx="16" cy="-26" r="38" fill="#e5b56a"/></svg><b><span class="on-touch">Joystick</span><span class="on-keys">Direct keys</span></b><span>One control for speed and turning. Let go and the boat slows down.</span></button>
          <button data-steer="wheel">${b7.replace(/id="(\w+)"/g,`id="$1-2"`).replace(/url\(#(\w+)\)/g,`url(#$1-2)`)}<b>Ship’s wheel</b><span>A wheel that turns two times each way, and a gas and brake lever. Both stay where you leave them. Double-tap to centre.</span></button>
        </div>
        </div><div class="page" role="tabpanel" hidden>${x5}</div><div class="page" role="tabpanel" hidden>${S5}</div>
        <button class="done">Done</button></dialog>
      <dialog class="sheet crew" aria-labelledby="crew-title"><h2 id="crew-title" tabindex="-1" autofocus>Sail with friends</h2>
        <div class="alone"><label>Your name<input class="name" maxlength="12" autocomplete="nickname" placeholder="Sailor"></label>
          <button class="big" data-start>Start a crew</button><p>or join a friend’s crew</p>
          <div class="join"><input class="code" aria-label="Crew code" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code"><button class="big" data-join>Join</button></div></div>
        <div class="together" hidden><p class="state" role="status"></p><div class="shown-code"></div><small class="servers"></small><button class="big" data-lead hidden>Lead the crew from here</button><button class="big" data-share>Share the link</button><ul class="mates"></ul><button class="plain" data-ashore>Leave the crew</button></div>
        <button class="done" data-close>Back to the boat</button></dialog>`;let n=t=>e.querySelector(t);this.zone=n(`.zone`),this.base=n(`.base`),this.knob=n(`.knob`),this.act=n(`.act`),this.second=n(`.second`),n(`.next`).addEventListener(`click`,e=>{e.currentTarget.blur(),this.onBoard()});let r=n(`.crew`),i=n(`.name`),a=n(`.code`);n(`.mates-btn`).addEventListener(`click`,e=>{e.currentTarget.blur(),r.showModal()}),n(`[data-close]`).addEventListener(`click`,()=>r.close()),r.addEventListener(`click`,e=>{e.target===r&&r.close()}),n(`[data-start]`).addEventListener(`click`,()=>this.onStartCrew(i.value));let o=()=>{d5(a.value).length===5?this.onJoinCrew(i.value,d5(a.value)):(a.focus(),a.classList.add(`wrong`))};n(`[data-join]`).addEventListener(`click`,o),a.addEventListener(`keydown`,e=>{e.key===`Enter`&&o()}),a.addEventListener(`input`,()=>a.classList.remove(`wrong`)),n(`[data-share]`).addEventListener(`click`,()=>this.onShare()),n(`[data-lead]`).addEventListener(`click`,()=>this.onLead()),n(`[data-ashore]`).addEventListener(`click`,()=>this.onAshore());let s=n(`.row`);n(`.smile`).addEventListener(`click`,()=>{s.hidden=!s.hidden});for(let t of e.querySelectorAll(`[data-emote]`))t.addEventListener(`click`,()=>{s.hidden=!0,t.blur(),this.onEmote(Number(t.dataset.emote))});this.speed=n(`[data-speed]`),this.dir=n(`[data-dir]`),this.note=n(`.note`),this.hint=e,this.helm={wheel:n(`.wheel`),bar:n(`.rudder`),lever:n(`.lever`)},this.wheel=n(`.wheel svg`),this.mark=n(`.mark`),this.fill=n(`.fill`),this.grip=n(`.grip`);let c=n(`.sheet:not(.paid)`);n(`.gear`).addEventListener(`click`,e=>{e.currentTarget.blur(),c.showModal()}),n(`.done`).addEventListener(`click`,()=>c.close()),c.addEventListener(`close`,()=>this.onSheetClosed()),c.addEventListener(`click`,e=>{e.target===c&&c.close()});for(let t of e.querySelectorAll(`[data-steer]`))t.addEventListener(`click`,()=>this.onSteerType(t.dataset.steer));for(let t of e.querySelectorAll(`[data-rest]`))t.addEventListener(`click`,()=>{this.onRest(Number(t.dataset.rest)),this.showRest(Number(t.dataset.rest))});let l=n(`.mute`);l.addEventListener(`click`,()=>{let e=this.onMute();l.innerHTML=e?e7:E5,l.setAttribute(`aria-pressed`,String(!e)),l.blur()}),n(`.update`).addEventListener(`click`,()=>location.reload())}showSteerType(e){document.body.classList.toggle(`helm-on`,e===`wheel`);for(let t of this.hint.querySelectorAll(`[data-steer]`))t.setAttribute(`aria-pressed`,String(t.dataset.steer===e))}showRest(e){for(let t of this.hint.querySelectorAll(`[data-rest]`))t.setAttribute(`aria-pressed`,String(Number(t.dataset.rest)===e))}drawHelm(e){let{steer:t,throttle:n}=e.input,r=`${e.angle.toFixed(1)}|${n.toFixed(3)}`;r!==this.drawn&&(this.drawn=r,this.wheel.style.transform=`rotate(${e.angle}deg)`,this.mark.style.left=`${50+t*50}%`,this.fill.style.left=`${50+Math.min(0,t)*50}%`,this.fill.style.width=`${Math.abs(t)*50}%`,this.grip.style.top=`calc(50% + (50% - 26px) * ${-n})`,this.grip.classList.toggle(`gas`,n>0),this.grip.classList.toggle(`brake`,n<0))}touch(){document.body.classList.add(`touch`)}started(){this.hint.classList.add(`started`)}openSettings(){this.hint.querySelector(`.settings`).showModal()}offerUpdate(){this.hint.querySelector(`.update`).hidden=!1}say(e){this.note.textContent!==e&&(this.note.textContent=e),this.note.classList.add(`on`),clearTimeout(this.noteT),this.noteT=window.setTimeout(()=>this.note.classList.remove(`on`),3500)}update(e,t,n){let r=e.boat,i=String(Math.round((e=>Math.abs(e.u)*1.944)(r))),a=function(e){return[`N`,`NE`,`E`,`SE`,`S`,`SW`,`W`,`NW`][(Math.round(-e/(2*Math.PI)*8)%8+8)%8]}(r.heading);i+a!==this.last&&(this.last=i+a,this.speed.textContent=i,this.dir.textContent=a);let o=s3(e,t),s=_4(e,t)?.post??`walk`,c=`${o}|${s}`;if(c!==this.lastAct){this.lastAct=c,document.body.dataset.post=s;let[e,t]=o?m7[o]:[``,``];this.act.innerHTML=`${e}<span>${t}</span>`,this.act.classList.toggle(`off`,!o),this.act.disabled=!o,this.second.hidden=s===`walk`||s===`lamp`,this.second.innerHTML=s===`helm`?`${T5}<span>Horn</span>`:`${t7}<span>Leave</span>`}if(s===`engine`){let t=this.hint.querySelector(`.gauge i`);t.style.left=`${e.engine.heat*100}%`,t.parentElement.classList.toggle(`steam`,e.engine.steam>0)}if(s===`mend`||s===`lens`){let n=this.hint.querySelector(`.gauge i`),r=n.parentElement,[i,a]=s===`mend`?S4(e):[T4,1],o=s===`lens`?e.job?.mirrors[_4(e,t).x]:null;n.style.left=`${(o?w4(o):y4(e.t))*100}%`,r.style.setProperty(`--from`,`${i*100}%`),r.style.setProperty(`--to`,`${a*100}%`),r.style.setProperty(`--best`,`${s===`lens`?E4*100:100}%`)}let{text:l,to:u}=E3(e,t),d=e.job,f=!d||d.done,p=u?Math.round(Math.hypot(u.x-r.x,u.z-r.z)):0,m=d?[...d.loads.map(e=>e.at),...d.lamps.map(e=>e.fix===1?`home`:e.fix?`hook`:`quay`),...d.mirrors.map(e=>e.set?`home`:`quay`),...d.tow?[d.done?`home`:d.tow.on?`hook`:`quay`]:[]].map(e=>`<i class="${e}"></i>`).join(``)+(d.kind===`storm`&&!d.done?`<i class="wet${d.water>.55?` much`:``}" title="Water in the boat"><b style="width:${Math.round(d.water*20)*5}%"></b></i>`:``):``,h=`${l}|${p>12?p:``}|${m}|${f}`;if(h!==this.lastJob){this.lastJob=h;let e=e=>this.hint.querySelector(e);e(`.todo`).textContent!==l&&(e(`.todo`).textContent=l),e(`.far`).textContent=p>12?`${p} m`:``,e(`.pips`).innerHTML=m,e(`.next`).hidden=!f,e(`.arrow`).hidden=!u||p<=12}u&&(this.hint.querySelector(`.arrow`).style.rotate=`${-(Math.atan2(u.x-r.x,u.z-r.z)-n)*180/Math.PI}deg`)}openCrew(e=``){let t=this.hint.querySelector(`.crew`);e&&(this.hint.querySelector(`.code`).value=e,t.classList.add(`invited`),t.querySelector(`h2`).textContent=`Your friend is waiting!`),t.open||t.showModal()}closeCrew(){this.hint.querySelector(`.crew`).close()}setName(e){this.hint.querySelector(`.name`).value=e}crew(e,t){let n=t.waited>12,r=t.link,i=JSON.stringify([r,t.code,t.state,t.me,n,e.crew.map(e=>[e.id,e.name,e.coat,e.post])]);if(i===this.lastCrew)return;this.lastCrew=i;let a=e=>this.hint.querySelector(e),o=t.state===`off`;o||(a(`.crew`).classList.remove(`invited`),a(`.crew h2`).textContent=`Sail with friends`),document.body.classList.toggle(`together`,t.state===`on`&&e.crew.length>1),a(`.alone`).hidden=!o,a(`.together`).hidden=o,a(`.shown-code`).textContent=t.code,a(`[data-share]`).hidden=t.state!==`on`,a(`.mates-btn i`).textContent=t.state===`on`?String(e.crew.length):``,a(`.state`).textContent=t.state===`finding`?r?.blocked?`Found your friend, but the direct link does not open yet. Still trying. You can also try another network on one device: other Wi-Fi, or mobile data.`:r?.found?`Found your friend! Opening the link…`:n&&r&&!r.open?`This network does not let the game look for friends. Try other Wi-Fi or mobile data.`:n?`Still looking. Check the code, and that your friend has the game open and on the screen.`:`Looking for your crew…`:e.crew.length>1?`You are sailing together. The code still works for others.`:`Give this code to your friends, or share the link. Keep the game open.`,a(`[data-lead]`).hidden=!(t.state===`finding`&&n),a(`.servers`).textContent=r&&(t.state===`finding`||e.crew.length<2)?`Meeting points reached: ${r.open} of ${r.all}
${r.found?`Friend found`:`No friend found yet`} · ${r.detail}`:``,a(`.mates`).replaceChildren(...(t.state===`on`?e.crew:[]).map(e=>{let n=document.createElement(`li`),r=document.createElement(`i`),i=document.createElement(`span`),a=document.createElement(`small`);return r.style.background=hb[e.coat],i.textContent=e.id===t.me?`${e.name} (you)`:e.name,a.textContent=_7[e.post],n.append(r,i,a),n}))}labels(e,t){let n=this.hint.querySelector(`.labels`);for(let[t,n]of this.tags)e.some(e=>e.id===t)||(n.el.remove(),this.tags.delete(t));e.sort((e,t)=>t.y-e.y).forEach((t,n)=>{for(let r of e.slice(0,n))Math.abs(r.x-t.x)<76&&r.y-t.y<23&&(t.y=r.y-23)});for(let r of e){let e=this.tags.get(r.id);if(!e){let t=document.createElement(`div`),i=document.createElement(`b`),a=document.createElement(`span`);t.append(i,a),n.append(t),e={el:t,mood:i,until:0},this.tags.set(r.id,e)}let i=e.el.lastChild;i.textContent!==r.name&&(i.textContent=r.name),i.style.borderColor=hb[r.coat],e.el.style.transform=`translate(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px) translate(-50%, -100%)`,e.until&&t>e.until&&(e.until=0,e.mood.textContent=``)}}feel(e,t){let n=this.tags.get(e);n&&g7[t]&&(n.mood.textContent=g7[t],n.mood.style.animation=`none`,n.mood.offsetWidth,n.mood.style.animation=``,n.until=performance.now()+3500)}},S7={courier:{name:`Post round`,done:`Post delivered!`,what:`Three parcels for three places`,time:`3–5 min`,pic:`📦`},repair:{name:`Buoy repair`,done:`Lights are on!`,what:`Three buoys have gone dark`,time:`3–5 min`,pic:`🔨`},salvage:{name:`Wreck`,done:`Cargo delivered!`,what:`Lift three things, bring them home`,time:`8–12 min`,pic:`⚓`},bigwreck:{name:`Big wreck`,done:`What a haul!`,what:`Four things, two of them heavy`,time:`10–15 min`,pic:`🏴‍☠️`},relight:{name:`Relight`,done:`It shines again!`,what:`Bring new parts, climb up, light it`,time:`5–10 min`,pic:`🔆`},rescue:{name:`Rescue`,done:`Everyone is safe!`,what:`Reach a stranded boat and tow it home`,time:`5–8 min`,pic:`🛟`},deep:{name:`Deep wreck`,done:`Treasure!`,what:`Three heavy things far below`,time:`10–15 min`,pic:`🗝️`},storm:{name:`Storm run`,done:`You made it through!`,what:`Help for three far places, in heavy seas`,time:`6–15 min`,pic:`⛈️`},double:{name:`Two in one`,done:`Two jobs done!`,what:`Three parcels and three dark buoys`,time:`7–12 min`,pic:`🧭`}},C7=[`courier`,`repair`,`salvage`,`bigwreck`,`relight`,`rescue`,`deep`,`storm`,`double`],w7={winch:[`The crane`,`Move the hook over a glowing ring, then tap Lower. It grabs by itself.`,`Swing the load over the deck and lower it again. Spread the weight to both sides.`],engine:[`The engine`,`Each Stoke makes the boat push harder: up to a quarter more speed while someone gives gas.`,`Stop before the red, or it blows off steam for 5 seconds.`],lamp:[`The searchlight`,`Sweep the light over the sea. A small glint shows where a bottle floats.`,`Then sail over the bottle: 20 coins each.`],mend:[`Repairs`,`Tap Hit when the needle is in the green.`,`Clean hits mend faster and pay more.`]};w7.climb=[`The tower`,`Push up to climb, down to go back. Friends can climb too.`,`Leave takes you straight back to the deck.`],w7.lens=[`The mirrors`,`Turn left or right until the glass is bright, then tap Lock.`,`With the needle at the far right it is perfect: 20 coins more.`],w7.pump=[`The pump`,`In a storm the sea comes aboard. Tap Pump to throw it out.`,`A boat full of water never sinks, but it crawls.`];var T7={common:`Common`,uncommon:`Uncommon`,rare:`Rare`,legendary:`Legendary`,rank:`Rank reward`,start:``},E7={paint:`Boat paint`,flag:`Flags`,hat:`Hats`,horn:`Horns`,pet:`Pets`},e9={hat:[`🟡`,`👒`,`🧶`,`🧑‍🍳`,`🧢`,`🎩`,`🎖️`,`🤿`,`⚓`,`❄️`,`👑`],horn:[`📯`,`🦆`,`🚢`],pet:[`–`,`🐈`,`🐋`]},t9=e=>e.colors?`<i class="swatch" style="background:linear-gradient(${e.slot===`flag`?90:0}deg, ${e.colors.map((e,t,n)=>`${e} ${t*100/n.length}% ${(t+1)*100/n.length}%`).join(`, `)})"></i>`:`<i class="swatch">${e9[e.slot][e.n]}</i>`,n9=e=>e.toLocaleString(`en`),r9=class{onJob=()=>{};onWear=()=>{};onOpened=()=>{};onTip=()=>{};onTipsAgain=()=>{};onTrain=()=>{};onBuild=()=>{};onSafe=()=>{};onSea=()=>{};onHull=()=>{};onHome=()=>{};box;offers=[];tipFor=null;career;game;canSave=!0;constructor(e){this.box=document.createElement(`div`),this.box.className=`career`,e.append(this.box),this.box.innerHTML=`
      <button class="log-btn" aria-label="Logbook: rank, coins and finds"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/></svg><i></i></button>
      <div class="rest" role="status" hidden><b>The harbour bell rings</b><p></p><p>Everything is saved, and nothing runs away while you rest.</p><button>Thanks</button></div>
      <div class="tip" role="status" hidden><b></b><p></p><p></p><button>Got it</button></div>
      <dialog class="sheet paid" aria-labelledby="paid-title"><h2 id="paid-title" tabindex="-1" autofocus></h2><p class="promo" hidden></p><p class="news"></p><ul></ul><p class="total"></p>
        <div class="xp"><span></span><i><b></b></i></div><div class="find"></div><p class="time"></p>
        <div class="two"><button data-stop>Stop here</button><button data-next>Next job</button></div></dialog>
      <dialog class="sheet board" aria-labelledby="board-title"><h2 id="board-title" tabindex="-1" autofocus>Job board</h2><p class="small from-port"></p><div class="offers"></div><button class="done" data-close>Not now</button></dialog>
      <dialog class="sheet log" aria-labelledby="log-title"><h2 id="log-title" tabindex="-1" autofocus></h2><div class="xp"><span></span><i><b></b></i></div><p class="stats"></p>
        <div class="tabs" role="tablist"><button role="tab" data-tab="0">Career<i></i></button><button role="tab" data-tab="1">Harbour<i></i></button><button role="tab" data-tab="2">Finds</button><button role="tab" data-tab="3">Chart</button></div>
        <div role="tabpanel"><button class="big" data-board>Job board</button><h3 class="skills-title"></h3><div class="trades"></div><p class="odds">You get a skill point for every 500 XP and can move points at any time. The later levels cost more. In a crew, the best hand in each trade counts for everyone.</p></div>
        <div role="tabpanel" hidden><p class="small">The storm left your harbour in ruins. Coins rebuild it, and friends who sail with you see it too.</p><div class="town"></div><h3>Boats</h3><p class="small">In a crew, the best boat is open to everyone.</p><div class="town boats"></div><form class="named" hidden><label>The name of your harbour<input name="home" maxlength="18" autocomplete="off" placeholder="Cosy Bay"></label><button>Save</button></form></div>
        <div role="tabpanel" hidden><div class="finds"></div>
        <p class="odds">Every job gives one find: ${[...T6].reverse().map(([e,t])=>`${T7[e].toLowerCase()} ${Math.round(t*100)}%`).join(`, `)}. Rare or better comes by the 10th job at the latest. They are only for looks.</p></div>
        <div role="tabpanel" hidden><div class="chart"></div><form class="named sea" hidden><label>Word for the uncharted waters<input name="sea" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button>Draw it</button><p class="small">The same word gives your friends the same islands.</p></form><div class="lights"></div></div>
        <button class="plain" data-safe hidden>Saved on this device only. Keep it safe</button><button class="plain" data-tips>Show the station tips again</button><button class="done" data-close>Back to the boat</button></dialog>`;let t=e=>this.box.querySelector(e),n=t(`.paid`),r=t(`.board`),i=t(`.log`);t(`[data-stop]`).addEventListener(`click`,()=>n.close()),t(`[data-next]`).addEventListener(`click`,()=>{n.close(),this.openBoard()}),t(`[data-board]`).addEventListener(`click`,()=>{i.close(),this.openBoard()}),t(`.log-btn`).addEventListener(`click`,e=>{e.currentTarget.blur(),this.tab(0),this.drawLog(),i.showModal()});for(let e of this.box.querySelectorAll(`[data-tab]`))e.addEventListener(`click`,()=>{this.tab(Number(e.dataset.tab))});t(`[data-safe]`).addEventListener(`click`,()=>{i.close(),this.onSafe()}),t(`.rest button`).addEventListener(`click`,()=>{t(`.rest`).hidden=!0});for(let e of[r,i])e.querySelector(`[data-close]`).addEventListener(`click`,()=>e.close()),e.addEventListener(`click`,t=>{t.target===e&&e.close()});t(`.named:not(.sea)`).addEventListener(`submit`,e=>{e.preventDefault(),this.onHome(y6(t(`[name=home]`).value)),t(`[name=home]`).blur()}),t(`.sea`).addEventListener(`submit`,e=>{e.preventDefault();let n=t(`[name=sea]`);this.onSea(cy(n.value)),n.blur()}),t(`.tip button`).addEventListener(`click`,()=>this.closeTip()),t(`[data-tips]`).addEventListener(`click`,()=>{this.onTipsAgain(),i.close()})}q(e){return this.box.querySelector(e)}show(e,t,n){this.career=e,this.game=t,this.canSave=n,this.q(`.log-btn i`).textContent=h6(e)>0?String(h6(e)):``,this.q(`.log`).open&&this.drawLog()}tab(e){this.box.querySelectorAll(`[data-tab]`).forEach((t,n)=>t.setAttribute(`aria-selected`,String(n===e))),this.box.querySelectorAll(`[role=tabpanel]`).forEach((t,n)=>{t.hidden=n!==e})}offerSafe(e){this.q(`[data-safe]`).hidden=!e}bell(e){let t=this.q(`.rest`);t.querySelector(`p`).textContent=`You have sailed for ${e} minutes. A good moment to stretch, drink something, or call it a day.`,t.hidden=!1}bar(e,t,n=0){let r=o6(t),i=n6[r+1],a=n6[r].xp,o=i?(t-a)/(i.xp-a):1,s=Math.max(0,i?(t-n-a)/(i.xp-a):1),c=e.querySelector(`b`);e.querySelector(`span`).innerHTML=`<span>${n?`+${n} XP`:`${n9(t)} XP`}</span><span>${i?`${i.name} at ${n9(i.xp)}`:`Top rank`}</span>`,c.style.transition=`none`,c.style.width=`${s*100}%`,c.offsetWidth,c.style.transition=``,c.style.width=`${o*100}%`}payday(e,t){let n=e.job,r=this.q.bind(this),i=t.rank>t.was,a=r(`.find`);this.closeAll(),this.offers=[],r(`.paid h2`).textContent=S7[n.kind].done,r(`.promo`).hidden=!i,i&&(r(`.promo`).innerHTML=`<b>Promoted to ${n6[t.rank].name}!</b><span>${n6[t.rank].opens}</span>`),r(`.news`).textContent=[t.light>=0?`${nv[t.light].name} shines in your world for good. ${xv[av(nv[t.light])].lights[0]===t.light&&t.light?`${xv[av(nv[t.light])].name} is open: its harbour, ${J[xv[av(nv[t.light])].port].name}, has jobs for you.`:`Its fog is gone, and new places are open.`}`:``,t.taught?`You sailed with a Harbourmaster and a newcomer: a fifth more XP for both.`:``,t.points?`You earned a skill point. Use it in the logbook.`:``].filter(Boolean).join(` `),r(`.paid ul`).innerHTML=x3(n).map(e=>`<li><span>${e.name}<small>${e.note}</small></span><b>${e.coins}</b></li>`).join(``),r(`.total`).innerHTML=`<span>${e.crew.length>1?`Pay for each of you`:`Pay`}</span><b>${t.coins} coins</b>`,this.bar(r(`.paid .xp`),this.career.xp,t.xp),r(`.time`).textContent=`Finished in ${Math.floor(n.seconds/60)} min ${String(Math.floor(n.seconds%60)).padStart(2,`0`)} s${t.clean?`. Flawless: 20% more XP`:``}`,a.className=`find`,a.innerHTML=`<button class="gift"><i>🎁</i><span>Open your find</span></button>`,a.firstElementChild.addEventListener(`click`,()=>{let e=t.find;a.classList.add(`open`,e.rarity),this.onOpened(e),a.innerHTML=`${t9(e)}<span><b>${e.name}</b><small>${T7[e.rarity]} · ${E7[e.slot].toLowerCase()}${t.again?` · you have it, so 25 coins more`:``}</small></span>${t.again?``:`<button>Use it</button>`}`;let n=a.querySelector(`button`);n?.addEventListener(`click`,()=>{this.onWear(e),n.textContent=`In use`,n.disabled=!0})});let o=r(`.paid`);o.classList.remove(`in`),o.offsetWidth,o.classList.add(`in`),o.showModal(),o.scrollTop=0}openBoard(){let e=u6(this.game.lit);this.offers.length||(this.offers=C7.map(e=>({kind:e,seed:Math.floor(Math.random()*1e6)})));for(let t of this.offers)t.kind===`relight`&&e>=0&&(t.seed=o4(e,t.seed%4e4));let t=this.game.job&&!this.game.job.done,n=this.game.crew.length>1,r=this.q(`.offers`),i=o6(this.career.xp),a=l4(this.game.boat,this.game.lit),o=Math.min(...C7.map(e=>a6[e]).filter(e=>e>i));if(this.q(`.from-port`).textContent=`These start at ${J[a].name}, the nearest to you`,r.replaceChildren(...this.offers.filter(t=>(t.kind!==`relight`||e>=0)&&a6[t.kind]<=Math.max(i,o===1/0?0:o)).map(r=>{let o=document.createElement(`button`),s=S7[r.kind],c=r.kind===`relight`?s6[e]:a6[r.kind],l=r.kind===`relight`&&this.career.oil<3,u=c>i||l,d=t4(r.seed,r.kind,a,this.game.lit),f=d.lamps.length*58+(d.tow?360:0)+d.loads.reduce((e,t)=>e+b3(d,t),0)+(r.kind===`relight`?360:0);return o.dataset.kind=r.kind,o.disabled=u||!!t&&n,o.innerHTML=`<i>${s.pic}</i><span><b>${r.kind===`relight`?`Relight ${nv[i4(r.seed)].name}`:s.name}</b><small>${c>i?`Opens when you are ${n6[c].name}`:l?`Lamp oil: ${this.career.oil} of 3. Every other job brings a can`:s.what}</small></span><span class="gain"><b>~${Math.round(f/10)*10}</b><small>${s.time} · ${i6[r.kind]} XP</small></span>`,o.addEventListener(`click`,()=>{this.closeAll(),this.offers=[],this.onJob(r)}),o})),t){let e=document.createElement(`p`);e.textContent=n?`Finish this job first. Then anyone in the crew can choose.`:`You are on a job. Choosing another one gives it up without pay.`,r.append(e)}let s=this.q(`.board`);s.open||s.showModal()}closeAll(){for(let e of this.box.querySelectorAll(`dialog`))e.close()}jobName(e){let t=e.job;return t.tower>=0?`Relight ${nv[t.tower].name}: fetch the parts at ${J[t.from].name}`:`${S7[t.kind].name}: ${t.kind===`courier`||t.kind===`storm`?t.loads.map(e=>J[e.to].name).join(`, `):S7[t.kind].what.toLowerCase()}`}drawLog(){let e=this.career,t=this.q.bind(this),n=o6(e.xp),r=b6.flatMap(e=>S6[e]).filter(e=>e.rarity!==`start`);t(`.log h2`).textContent=n6[n].name,this.bar(t(`.log .xp`),e.xp),t(`.stats`).innerHTML=`<span><b>${n9(e.coins)}</b> coins</span><span><b>${n9(e.jobs)}</b> ${e.jobs===1?`job`:`jobs`}</span><span><b>${r.filter(t=>ob(e,t)).length}</b> of ${r.length} finds</span>`,this.canSave||t(`.stats`).insertAdjacentHTML(`beforeend`,`<small>This browser does not let the game save. Private windows forget everything.</small>`);let i=u6(e.lit),a=(t,r)=>{let a=!!(e.lit>>r&1);return`<div class="${a?`lit`:r===i?`turn`:``}"><i>${a?`🔆`:`🌫️`}</i><span>${t.name}</span><small>${a?`Shining`:r===i?s6[r]>n?`From ${n6[s6[r]].name}`:e.oil<3?`Lamp oil ${e.oil} of 3`:`Ready: see the job board`:s6[r]>n?`From ${n6[s6[r]].name}`:`Dark`}</small></div>`};t(`.lights`).innerHTML=xv.map((e,t)=>e.lights.length?`<h3>${e.name}${c6[t]>n?`<small>from ${n6[c6[t]].name}</small>`:``}</h3>${e.lights.map(e=>a(nv[e],e)).join(``)}`:``).join(``),t(`.chart`).innerHTML=function(e,t,n){let r=e=>-e.x,i=e=>-e.z,a=e.boat,o=w3(e),s=e.lit|t,c=xv.map((e,t)=>{let a=t!==Sv||ov({water:J[e.port].water},s),o=c6[t]>n,c=e.lights.filter(e=>s>>e&1).length;return`<circle cx="${r(e)}" cy="${i(e)}" r="${t?e.r+60:e.r}" class="area${o?` far`:``}"/>`+(e.ice?Cv.map(e=>`<circle cx="${r(e)}" cy="${i(e)}" r="${e.r}" class="ice"/>`).join(``):``)+(a?dv.filter(e=>av(e)===t).map(e=>`<circle cx="${r(e)}" cy="${i(e)}" r="${ov(e,s)?26:18}" class="isle${ov(e,s)?``:` dark`}"/>`).join(``):`<text x="${r(e)}" y="${i(e)+50}" class="q">?</text>`)+e.lights.map(e=>{let t=nv[e];return s>>e&1?`<circle cx="${r(t)}" cy="${i(t)}" r="95" class="shine"/><circle cx="${r(t)}" cy="${i(t)}" r="34" class="on"/>`:`<circle cx="${r(t)}" cy="${i(t)}" r="${nv[e].fog.r*.75}" class="fog"/><circle cx="${r(t)}" cy="${i(t)}" r="26" class="off"/>`}).join(``)+(t&&a&&ov(J[e.port],s)?`<rect x="${r(J[e.port].dock)-32}" y="${i(J[e.port].dock)-32}" width="64" height="64" rx="14" class="port"/>`:``)+(t?`<text x="${r(e)}" y="${i(e)-e.r-85}">${e.name}</text><text x="${r(e)}" y="${i(e)+e.r+155}" class="sub">${e.lights.length?`${c} of 4 lights`:a?`a new sea for each word`:`for a Harbourmaster`}</text>`:``)}).join(``),l=-a.heading*180/Math.PI;return`<svg viewBox="${-_v-60} ${-_v-60} ${2*_v+120} ${2*_v+120}" role="img" aria-label="Sea chart: your boat, the lighthouses and the harbours"><circle r="${_v}" class="ocean"/>${c}<rect x="${r(sv)-44}" y="${i(sv)-44}" width="88" height="88" rx="18" class="port home"/>`+(o?`<path d="M${r(a)} ${i(a)}L${r(o)} ${i(o)}" class="way"/><circle cx="${r(o)}" cy="${i(o)}" r="60" class="goal"/>`:``)+`<g transform="translate(${r(a)} ${i(a)}) rotate(${l})"><path d="M0 -105 62 75 0 38 -62 75z" class="boat"/></g></svg><p class="key"><span><i class="k-on"></i>Lit</span><span><i class="k-off"></i>Dark</span><span><i class="k-port"></i>Harbour with jobs</span><span><i class="k-boat"></i>You</span></p>`}(this.game,l6(e),n);let o=t(`[name=sea]`),s=t(`[name=home]`);t(`.sea`).hidden=n<r6,t(`.named:not(.sea)`).hidden=n<r6,document.activeElement!==o&&(o.value=uy()),document.activeElement!==s&&(s.value=e.home);let c=h6(e),l=_6.some((t,r)=>!v6(e.town,r)&&t.cost<=e.coins&&(t.rank??0)<=n)||h2.some((t,r)=>r>e.hull&&t.cost<=e.coins&&t.rank<=n);t(`.skills-title`).textContent=`Skills: ${c} ${c===1?`point`:`points`} to use${p6(e)?`, ${p6(e)} in use`:``}`,t(`[data-tab="0"] i`).textContent=c>0?String(c):``,t(`[data-tab="1"] i`).textContent=l?`!`:``;let u=document.activeElement instanceof HTMLElement?document.activeElement.dataset.key:void 0;t(`.trades`).replaceChildren(...d6.map((t,n)=>{let r=document.createElement(`div`);r.className=`trade`,r.innerHTML=`<div><b>${t.name}</b><button data-key="t${n}-" aria-label="Take a point back from ${t.name}">−</button><button data-key="t${n}+" aria-label="Put a point in ${t.name}">+</button></div><ul>${t.levels.slice(0,Math.max(3,e.skill[n]+1)).map((t,r)=>`<li class="${r<e.skill[n]?`on`:``}">${t}${f6[r]>1&&r>=e.skill[n]?`<small>${f6[r]} points</small>`:``}</li>`).join(``)}</ul>`;let[i,a]=r.querySelectorAll(`button`);return i.disabled=!e.skill[n],a.disabled=e.skill[n]>=t.levels.length||c<f6[e.skill[n]],i.addEventListener(`click`,()=>this.onTrain(n,-1)),a.addEventListener(`click`,()=>this.onTrain(n,1)),r})),t(`.town:not(.boats)`).replaceChildren(..._6.map((t,r)=>{let i=document.createElement(`div`),a=v6(e.town,r);i.className=a?`up`:``,i.innerHTML=`<span>${t.name}<small>${t.note}</small></span><button data-key="b${r}">${a?`Rebuilt`:(t.rank??0)>n?`From ${n6[t.rank].name}`:`${n9(t.cost)} coins`}</button>`;let o=i.querySelector(`button`);return o.disabled=a||e.coins<t.cost||(t.rank??0)>n,o.addEventListener(`click`,()=>this.onBuild(r)),i})),t(`.boats`).replaceChildren(...h2.map((t,r)=>{let i=document.createElement(`div`),a=r===e.hull;i.className=a?`up`:``,i.innerHTML=`<span>${t.name}<small>${t.note}</small></span><button data-key="h${r}">${a?`Your boat`:r<e.hull?`Outgrown`:t.rank>n?`From ${n6[t.rank].name}`:`${n9(t.cost)} coins`}</button>`;let o=i.querySelector(`button`);return o.disabled=r<=e.hull||t.rank>n||e.coins<t.cost,o.addEventListener(`click`,()=>this.onHull(r)),i})),u&&this.box.querySelector(`[data-key="${u}"]`)?.focus(),t(`.finds`).replaceChildren(...b6.map(t=>{let n=document.createElement(`section`);n.innerHTML=`<h3>${E7[t]}</h3>`;let r=document.createElement(`div`);n.append(r);for(let n of S6[t]){let i=document.createElement(`button`),a=ob(e,n);i.className=n.rarity,i.disabled=!a,i.setAttribute(`aria-pressed`,String(e.wear[t]===n.n)),i.dataset.find=n.id,i.innerHTML=`${a?t9(n):`<i class="swatch">?</i>`}<span>${a?n.name:T7[n.rarity]}</span>`,i.addEventListener(`click`,()=>this.onWear(n)),r.append(i)}return n}))}station(e){if(e===this.tipFor)return;this.closeTip();let t=w7[e];if(!t||this.career.tips.includes(e))return;this.tipFor=e;let n=this.q(`.tip`),[r,i]=n.querySelectorAll(`p`);n.querySelector(`b`).textContent=t[0],r.textContent=t[1],i.textContent=t[2],n.hidden=!1}closeTip(){if(!this.tipFor)return;let e=this.tipFor;this.onTip(e),this.tipFor=null,this.q(`.tip`).hidden=!0}},i9={apiKey:``,projectId:``};function a9(e,t,n){let r=r=>Math.max(0,n[r]+t[r]-e[r]),i=(e,t,n)=>t===e?n:t,a=r=>n[r]&~(e[r]&~t[r])|t[r]&~e[r],o=(e,t,n)=>[...new Set([...n.filter(n=>t.includes(n)||!e.includes(n)),...t.filter(t=>!e.includes(t))])],s={...n,coins:r(`coins`),xp:r(`xp`),jobs:r(`jobs`),lit:a(`lit`),town:a(`town`),has:o(e.has,t.has,n.has),tips:o(e.tips,t.tips,n.tips),oil:Math.min(3,Math.max(0,n.oil+t.oil-e.oil)),dry:t.dry<e.dry+(t.jobs-e.jobs)?t.dry:n.dry+(t.jobs-e.jobs),skill:t.skill.every((t,n)=>t===e.skill[n])?[...n.skill]:[...t.skill],wear:{...n.wear},hull:Math.max(t.hull,n.hull),home:i(e.home,t.home,n.home),sea:i(e.sea,t.sea,n.sea)};for(let r of b6)s.wear[r]=i(e.wear[r],t.wear[r],n.wear[r]);t.hull>e.hull&&n.hull>e.hull&&(s.coins+=h2[Math.min(t.hull,n.hull)].cost),_6.forEach((r,i)=>{(t.town&n.town&~e.town)>>i&1&&(s.coins+=r.cost)}),s.coins+=25*t.has.filter(t=>!e.has.includes(t)&&n.has.includes(t)&&S6.hat.find(e=>e.id===t)?.rarity!==`rank`).length;for(let e=1;e<=o6(s.xp);e++)s.has.includes(`hat${e+3}`)||s.has.push(`hat${e+3}`);return ab(JSON.stringify(s))}var o9=(e,t)=>JSON.stringify(s9(e))===JSON.stringify(s9(t)),s9=e=>({...e,has:[...e.has].sort(),tips:[...e.tips].sort()}),c9=2,l9=class{cloud;shelf;load;store;now;state=`off`;dirty=!1;at=0;onState=()=>{};book;busy=null;again=!1;constructor(e,t,n,r,i=()=>Date.now()){this.cloud=e,this.shelf=t,this.load=n,this.store=r,this.now=i,this.book=this.open(t.get(`sync`)),e.login&&(this.state=`waiting`,this.dirty=!0)}open(e){try{let t=JSON.parse(e??`null`),n=e=>ab(JSON.stringify(e));return t?.uid&&t.device?{uid:t.uid,device:t.device,n:Number(t.n)||0,base:n(t.base),sent:(Array.isArray(t.sent)?t.sent:[]).map(e=>({n:e.n,mine:n(e.mine),merged:n(e.merged)}))}:null}catch{return null}}keep(e){e&&this.store(e),this.shelf.set(`sync`,this.book&&JSON.stringify(this.book))}set(e){this.state=e,this.onState()}async enter(e,t,n){let r=await this.cloud.enter(e,t,n);if(r!==`ok`)return r;let i=this.cloud.login.uid;if(this.book&&this.book.uid!==i){this.shelf.set(`aside.${this.book.uid}`,JSON.stringify({book:this.book,career:this.load()})),this.book=null;let e=null;try{e=JSON.parse(this.shelf.get(`aside.${i}`)??`null`)}catch{}this.book=e&&this.open(JSON.stringify(e.book)),this.shelf.set(`aside.${i}`,null),this.book??=this.empty(i),this.keep(e?ab(JSON.stringify(e.career)):rb())}return this.book??=this.empty(i),this.keep(),this.dirty=!0,await this.run(),`ok`}empty=e=>({uid:e,device:Math.random().toString(36).slice(2,10),n:0,base:rb(),sent:[]});leave(){this.cloud.leave(),this.set(`off`)}async erase(e){await this.busy;let t=await this.cloud.erase(e);return t===`ok`&&(this.book=null,this.keep(),this.set(`off`)),t}run(){if(!this.cloud.login)return Promise.resolve();if(this.busy)return this.again=!0,this.busy;let e=async()=>{do this.again=!1,await this.locked();while(this.again&&this.state===`saved`)};return this.busy=e().finally(()=>{this.busy=null})}locked(){let e=globalThis.navigator?.locks;return e?e.request(`harbour-lights.sync`,async()=>{await this.once()}).then(()=>{}):this.once()}async once(){this.set(`saving`);try{let e=this.cloud.login?.uid;if(!e)return this.set(`off`);let t=this.open(this.shelf.get(`sync`));t?.uid===e&&(this.book=t),this.book??=this.empty(e);for(let t=0;t<6;t++){let t=await this.cloud.read(),n=this.book,r=null;if(this.cloud.login?.uid!==e)return this.set(this.cloud.login?`waiting`:`off`);if(t){try{r=JSON.parse(t.data)}catch{r=null}if(r?.v>c9)return this.set(`update`)}let i=n.sent.find(e=>e.n===r?.marks?.[n.device]);i&&(n.base=i.merged,n.sent=[],this.keep(a9(i.mine,this.load(),i.merged)));let a=this.load(),o=r&&ab(JSON.stringify(r.career)),s=o?a9(n.base,a,o):a;if(o&&o9(s,o))return n.base=o,n.sent=[],this.dirty=!1,this.keep(s),this.at=this.now(),this.set(`saved`);let c=++n.n,l=Object.fromEntries([...Object.entries(r?.marks??{}).filter(([e])=>e!==n.device).slice(-40),[n.device,c]]);if(n.sent=[...n.sent.slice(-7),{n:c,mine:a,merged:s}],this.keep(),!await this.cloud.write(JSON.stringify({v:c9,career:s,marks:l}),t?.at??null))continue;let u=this.load();return n.base=s,n.sent=[],this.dirty=!o9(u,a),this.keep(a9(a,u,s)),this.at=this.now(),this.set(`saved`)}this.set(`waiting`)}catch(e){if(this.dirty=!0,e instanceof _5)return this.set(`off`);this.set(`waiting`)}}};function u9(e,t){let n=e.split(`.`).map(Number),r=t.split(`.`).map(Number);for(let e=0;e<3;e++)if((n[e]||0)!==(r[e]||0))return(n[e]||0)>(r[e]||0);return!1}var d9=document.querySelector(`#view`),Q=new e,$=new x7(document.querySelector(`#hud`),Q.muted),f9=new t(d9,$.zone,$.base,$.knob,$.act,$.second,$.helm);(function(){let e;try{e=new rx(d9)}catch(e){console.error(e),$.say(`This browser cannot show 3D. Please try Chrome, Safari, Edge or Firefox.`);return}(function(e){let t=``,n=()=>{let{w:n,h:r}=function(){let e=innerWidth,t=innerHeight;if(navigator.standalone===!0){let n=t>e?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height);if(n-t>=0&&n-t<=80)return{w:e,h:n}}return{w:e,h:t}}();n&&r&&t!==`${n}x${r}@${devicePixelRatio}`&&(t=`${n}x${r}@${devicePixelRatio}`,document.documentElement.style.setProperty(`--h`,`${r}px`),document.body.classList.toggle(`portrait`,r>n),e(n,r))};n(),addEventListener(`resize`,n),addEventListener(`pageshow`,n),addEventListener(`orientationchange`,()=>setTimeout(n,300)),document.addEventListener(`visibilitychange`,()=>{document.hidden||setTimeout(n,100)});for(let e of[250,1e3,2500])setTimeout(n,e)})((t,n)=>e.resize(t,n));let t=f4(),n=t.boat,r=e=>{try{return localStorage.getItem(`${v}.${e}`)}catch{return null}},i=!0,a=(e,t)=>{try{localStorage.setItem(`${v}.${e}`,t),i=!0}catch{i=!1}},o=ab(r(`career`)),s=new r9(document.querySelector(`#hud`)),c=e=>{let n=r(`career`);n&&(o=ab(n));let c=e(o);return a(`career`,JSON.stringify(o)),s.show(o,t,i),P(5),c};navigator.storage?.persist?.().catch(()=>{});let l=new URLSearchParams(location.search),u=Number(l.get(`job`)),d=l.get(`kind`),f=()=>{if(u)return;a(`played`,ee.save());let e=_4(t,O())??t.crew[0];a(`trip`,JSON.stringify(px({...t,crew:[{...e,id:`me`,coat:0}]})))},p=()=>{try{let e=JSON.parse(r(`trip`)??`null`);return e?(mx(t,e),t.crew.length||(t.crew=[d4(`me`,``,0,`helm`)]),t.crew[0].id=`me`,t.job?.done&&m4(t,null),!0):!1}catch(e){return console.warn(`saved trip not usable`,e),Object.assign(t,f4(),{boat:n}),!1}};o.sea&&dy(o.sea);let m=!u&&p(),h=()=>{t.lit=l6(o)|(t.job?.shining?1<<t.job.tower:0),t.crew[0].skill=[...o.skill],t.crew[0].hull=o.hull};h(),u?p4(t,u,g2.includes(d)?d:`salvage`):m||p4(t,Math.floor(Math.random()*1e6),`courier`),t.events=[],s.show(o,t,i);let g=null,_={...n},y={x:t.crane.px,z:t.crane.pz},b=new Map,x=0,S=performance.now(),C=0,w=null,T=``,E=!1,D=[],O=()=>w?.me??t.crew[0].id,k=()=>_4(t,O())?.post??`walk`,A={...n},j=e=>{navigator.userActivation?.hasBeenActive!==!1&&navigator.vibrate?.(e)};matchMedia(`(pointer: coarse)`).matches&&$.touch(),f9.onFirstTouch=()=>$.touch(),f9.onStart=()=>$.started(),f9.onAct=()=>{let e=s3(t,O());e&&(D.push(e),j(20))},f9.onSecond=()=>{k()===`winch`||[`engine`,`mend`,`climb`,`lens`].includes(k())?(D.push(`leave`),j(20)):k()===`helm`&&(Q.horn(o.wear.horn),w?.emote(9),j(40))};let M=()=>({wear:o.wear,skill:o.skill,town:o.town,hull:o.hull,rank:o6(o.xp),home:o.home}),N=()=>{w?w.bring(M()):h()};s.onHull=e=>{c(t=>function(e,t){let n=h2[t];return!n||t<=e.hull||o6(e.xp)<n.rank||e.coins<n.cost?!1:(e.coins-=n.cost,e.hull=t,!0)}(t,e))&&(N(),Q.fanfare(),Q.horn(2),j([30,50,80]),$.say(`${h2[e].name}: she is all yours!`))},s.onHome=e=>{c(t=>{t.home=e}),N(),Q.chime(3),$.say(e?`Welcome to ${e}!`:`Your harbour has no name again`)},s.onSea=e=>{e!==uy()&&(t.job&&!t.job.done&&t.crew.length>1?$.say(`Finish this job first`):w&&w.host!==O()?$.say(`Only the leader of the crew can draw a new sea`):(c(t=>{t.sea=e}),D.push(`sea:${e}`)))},s.onTrain=(e,t)=>{c(n=>g6(n,e,t)),N(),Q.pip(t>0)},s.onBuild=e=>{c(t=>function(e,t){return!_6[t]||v6(e.town,t)||e.coins<_6[t].cost||o6(e.xp)<(_6[t].rank??0)?!1:(e.coins-=_6[t].cost,e.town|=1<<t,!0)}(t,e))&&(N(),Q.fanfare(),j([30,50,80]),$.say(`${_6[e].name}: rebuilt! Look at the harbour`))};let ee=new ox((e=>e!==null&&ix.includes(Number(e))?Number(e):90)(r(`rest`)),r(`played`));$.showRest(ee.limit),$.onRest=e=>{ee.limit=e,a(`rest`,String(e))};let te=window.harbourCloud??i9,ne=!!(te.apiKey&&te.projectId),re=new C5(document.querySelector(`.settings`)),ie=new Map,ae={get:e=>ie.get(e)??r(e),set:(e,t)=>{if(t===null){ie.delete(e);try{localStorage.removeItem(`${v}.${e}`)}catch{}}else a(e,t),i?ie.delete(e):ie.set(e,t)}},oe=new l9(new v5(te,ae),ae,()=>{let e=r(`career`);return e?ab(e):o},e=>{let n=JSON.stringify(e)!==JSON.stringify(o);o=e,a(`career`,JSON.stringify(e)),n&&(s.show(e,t,i),N())}),se=()=>{let e=oe.cloud.login?.name??null;re.cloud(ne,e,oe.state,oe.at),s.offerSafe(ne&&!e)},ce=0;function P(e){oe.dirty=!0;let t=e?Math.max(Date.now()+e*1e3,oe.at+12e4):0;ce=ce&&ce<t?ce:t||1}let le=()=>{ce=0,oe.run()};oe.onState=()=>{oe.state===`waiting`&&(ce=Date.now()+3e4),se()},se(),re.onEnter=async(e,t,n)=>{let r=await oe.enter(e,t,n);return se(),r===`ok`&&(Q.chime(3),$.say(n?`Account made. Your career is safe now`:`Welcome back! This is your career`)),r},re.onOut=()=>oe.leave(),re.onSync=le,re.onErase=e=>oe.erase(e),s.onSafe=()=>{re.page(2),$.openSettings()},ne&&(le(),setInterval(()=>{ce&&Date.now()>=ce&&!document.hidden&&le()},1e3),addEventListener(`online`,le),document.addEventListener(`visibilitychange`,()=>{(document.hidden?oe.dirty:Date.now()-oe.at>6e4)&&le()}));let ue=function(e){let t=null;try{t=JSON.parse(e??`null`)}catch{}let n=e=>{let n=t?.vol?.[e];return typeof n==`number`&&n>=0&&n<=1?n:1};return{text:[0,1,2].includes(t?.text)?t.text:0,calm:typeof t?.calm==`boolean`?t.calm:null,clear:t?.clear===!0,hand:[`left`,`right`].includes(t?.hand)?t.hand:`both`,vol:[n(0),n(1),n(2)]}}(r(`comfort`)),de=matchMedia(`(prefers-reduced-motion: reduce)`),fe=()=>{let t=ue.calm??de.matches;re.show(ue,t),function(e,t){let n=document.body.classList;document.documentElement.style.setProperty(`--z`,String(f5[e.text])),n.toggle(`big-text`,e.text>0),n.toggle(`calm`,t),n.toggle(`clear`,e.clear),n.toggle(`hand-left`,e.hand===`left`),n.toggle(`hand-right`,e.hand===`right`)}(ue,t),e.calm=t,e.clear=ue.clear,Q.volumes(ue.vol)};de.addEventListener(`change`,fe),fe(),$.onBoard=()=>s.openBoard(),s.onJob=e=>{D.push(`job:${e.kind}:${e.seed}`),j(20)},s.onWear=e=>{c(t=>{t.wear[e.slot]=e.n}),N(),e.slot===`horn`?Q.horn(e.n):Q.pip()},s.onOpened=e=>{e.rarity===`rare`||e.rarity===`legendary`?(Q.fanfare(),j([30,50,80])):(Q.chime(e.rarity===`uncommon`?4:1),j(30))},s.onTip=e=>c(t=>{t.tips.includes(e)||t.tips.push(e)}),s.onTipsAgain=()=>{c(e=>{e.tips=[]}),$.say(`The tips will show again at each station`)},setInterval(f,1e4),addEventListener(`pagehide`,f),document.addEventListener(`visibilitychange`,()=>{document.hidden&&f()});let pe=e=>e===O()?M():w?.kits.get(e)??tb([]),me=e=>{e===`wheel`&&ue.hand!==`both`&&(ue={...ue,hand:`both`},a(`comfort`,JSON.stringify(ue)),fe()),f9.steerType=e,$.showSteerType(e)},he=null;try{he=localStorage.getItem(`${v}.steer`)}catch{}me(he===`wheel`?`wheel`:`stick`),$.onSteerType=e=>{if(e!==f9.steerType){me(e),$.onSheetClosed=()=>{e===`wheel`&&$.say(`Double-tap the wheel to steer straight, or the lever to idle.`),$.onSheetClosed=()=>{}};try{localStorage.setItem(`${v}.steer`,e)}catch{}}},re.onComfort=e=>{let t=e.hand!==`both`&&e.hand!==ue.hand;ue=e,a(`comfort`,JSON.stringify(e)),fe(),t&&$.onSteerType(`stick`)},f9.helm.onSpoke=()=>{Q.tick(),j(5)},$.onMute=()=>Q.toggle();for(let e of[`pointerdown`,`pointerup`,`touchend`,`keydown`])addEventListener(e,()=>Q.start(),{capture:!0});document.addEventListener(`visibilitychange`,()=>{document.hidden?Q.pause():Q.start()});let ge=r=>{let a=t.crane,l=`load`in r&&t.job?.loads[r.load]?u2[t.job.loads[r.load].kind].name:``;switch(r.is){case`hit`:Q.bump(r.force),j(Math.min(80,15+r.force*8));break;case`thud`:Q.bump(r.force*1.6),j(25);break;case`splash`:Q.splash(r.force),e.props.splash(a.px,a.pz,t.t,r.force);break;case`grab`:Q.chime(C*2),j([20,40,20]),$.say(`Got it: ${l}!`);break;case`aboard`:{Q.chime(1+2*C++);let t=e.props.at(r.load);e.props.sparkle(t.x,t.y+.5,t.z),$.say(`${l} is aboard`);break}case`lost`:{let n=t.job.loads[r.load];e.props.splash(n.x,n.z,t.t,3),j([60,40,60]),C=Math.max(0,C-1),$.say(`${l} went overboard! You can fetch it back`);break}case`home`:{Q.coin(),t.job.kind===`courier`&&$.say(`${l}: delivered to ${J[t.job.loads[r.load].to].name}`);let n=e.props.at(r.load);e.props.sparkle(n.x,n.y+.8,n.z),j(20);break}case`stowed`:{Q.bump(2),j(15);let n=e.props.at(r.load);e.props.sparkle(n.x,n.y+.5,n.z),$.say(`${l} for ${J[t.job.loads[r.load].to].name}`);break}case`strike`:{Q.hammer(r.good);let n=t.job.lamps[r.lamp];e.props.clink(n.x,2.2,n.z,r.good),r.good&&j(15);break}case`mended`:{Q.chime(1+2*C++);let n=t.job.lamps[r.lamp];e.props.sparkle(n.x,2.6,n.z),j([20,40,20]),$.say(`The buoy shines again!`);break}case`lock`:Q.chime(r.good?5:2),j(r.good?[20,40,20]:20);{let t=e.props.ashore(O());t&&e.props.sparkle(t.x,t.y+1.2,t.z)}$.say(r.good?`Perfect!`:`Bright enough. Locked`);break;case`dim`:k()===`lens`&&(Q.hammer(!1),$.say(`Too dim. Turn it a little more`));break;case`light`:Q.fanfare(),Q.horn(2),j([60,60,60,60,200]),$.say(`${nv[r.tower].name} shines again!`);break;case`job`:C=0,s.closeAll(),$.say(s.jobName(t)),Q.pip(),f();break;case`tow`:Q.chime(4),j([20,40,20]),$.say(`The line is fast! Set off gently`);break;case`snap`:Q.bump(5),j([60,40,60]),$.say(`The line broke! Go back and throw it again`);break;case`weather`:Q.bell(),$.say(t.job?.kind===`storm`?`The storm is coming. Help is needed out there!`:`The weather turns. Mind the waves`);break;case`pump`:Q.splash(.5),j(12);break;case`dry`:Q.splash(.8),Q.chime(2),$.say(`Dry again!`);break;case`swamped`:Q.splash(3),j([60,40,60]),$.say(`She is full of water! To the pump`);break;case`sea`:Q.chime(5),$.say(`New islands in the uncharted waters: ${uy()}`),f(),s.show(o,t,i);break;case`stoke`:Q.shovel();break;case`steam`:Q.splash(3),e.props.steam(n),j([50,30,80]),$.say(`Too hot! The engine blows off steam`);break;case`found`:{Q.chime(3);let t=e.props.bottleAt(r.bottle);e.props.sparkle(t.x,t.y,t.z),$.say(`A message in a bottle! Sail over it`);break}case`bottle`:{Q.coin();let t=e.props.bottleAt(r.bottle);e.props.sparkle(t.x,t.y+.5,t.z),j(30),$.say(`Got the bottle: 20 coins more`);break}case`miss`:k()===`winch`&&$.say(`Nothing there. Aim for the glowing ring`);break;case`done`:{if(!t.job||g===t.job)break;g=t.job,Q.fanfare(),j([30,50,30,50,80]);let e=c(e=>cb(e,t.job,Math.random,sb(t.crew.map(e=>pe(e.id).rank))));f(),P(0),setTimeout(()=>{t.job?.done&&s.payday(t,e)},700)}}},_e=e=>{try{sessionStorage.setItem(`${v}.crew`,T&&`${T}:${e}`)}catch{}},ve=()=>{let e=new URL(location.href);return T?e.searchParams.set(`crew`,T):e.searchParams.delete(`crew`),history.replaceState(null,``,e),e},ye=()=>{w&&!document.hidden&&navigator.wakeLock?.request(`screen`).catch(()=>{})},be=async(n,r,i,a=0)=>{if(!(w||E)){E=!0,n=gx(n),T=r;try{localStorage.setItem(`${v}.name`,n)}catch{}try{w=new t5(await l5(r),t,n,i,a),w.bring(M())}catch(e){console.warn(e),T=``,$.say(`Could not go online. Reload the page and try again`);return}finally{E=!1}w.onSay=e=>{$.say(e),Q.pip()},w.onPing=(n,r,i)=>{let a=_4(t,n);a&&(e.props.ping(r,i,a.coat),Q.pip(),n!==O()&&$.say(`${a.name}: look there!`))},w.onEmote=(e,t)=>{t===9?e!==O()&&Q.horn(pe(e).wear.horn):($.feel(e,t),Q.pip(t!==2))},w.onRefused=e=>{xe(),$.say(e===`full`?`That crew is full: four can sail together`:`Your friend has another version. Reload the page on both devices`)},ve(),_e(i?`host`:`guest`),ye()}},xe=()=>{w?.leave(),w=null,h(),T=``,ve(),_e(``)};$.onStartCrew=e=>void be(e,[...crypto.getRandomValues(new Uint8Array(5))].map(e=>u5[e%31]).join(``),!0),$.onJoinCrew=(e,t)=>void be(e,t,!1),$.onLead=()=>{w?.takeLead(),_e(`host`)},$.onAshore=()=>{xe(),$.say(`You sail alone now`)},$.onShare=async()=>{let e=ve();e.searchParams.delete(`job`);let t={title:`Harbour Lights`,text:`Come aboard! Crew code ${T}`,url:e.href};try{navigator.share&&matchMedia(`(pointer: coarse)`).matches?await navigator.share(t):(await navigator.clipboard.writeText(e.href),$.closeCrew(),$.say(`Link copied. Send it to a friend`))}catch{}},$.onEmote=e=>w?.emote(e),f9.onNumber=e=>{t.crew.length>1&&w?.emote(e)},f9.onTap=(n,r)=>{let i=w&&t.crew.length>1&&e.seaAt(n,r);i&&w.ping(i.x,i.z)},document.addEventListener(`visibilitychange`,()=>{document.hidden?w?.away():ye()}),addEventListener(`pagehide`,()=>{w?.away()}),addEventListener(`pageshow`,e=>{e.persisted&&w&&location.reload()});let Se=``;try{Se=localStorage.getItem(`harbour-lights.name`)??``}catch{}$.setName(Se);let Ce=d5(new URLSearchParams(location.search).get(`crew`)??``);if(Ce.length===5){let e=``;try{e=sessionStorage.getItem(`harbour-lights.crew`)??``}catch{}e.startsWith(`${Ce}:`)?be(Se,Ce,e.endsWith(`host`),-1):$.openCrew(Ce)}let we=`off`,Te=fy(n),Ee=!1,et=r=>{requestAnimationFrame(et);let i=(r-S)/1e3,a=Math.min(i,.1);if(S=r,a<=0)return;f9.step(a);let o=f9.input,c=f9.move,l=k()===`walk`?e.facing-n.heading:e.turned,u=k()===`climb`||k()===`lens`?c:{x:c.x*Math.cos(l)-c.y*Math.sin(l),y:c.x*Math.sin(l)+c.y*Math.cos(l)};for(f9.steerType===`wheel`&&$.drawHelm(f9.helm),x+=a;x>=n2;x-=n2){_={...n},y={x:t.crane.px,z:t.crane.pz},b=new Map(t.crew.map(e=>[e.id,{x:e.x,z:e.z}]));let e={steer:o,move:u,press:D.shift()};w?w.step(e):g3(t,{[O()]:e})}f9.setUse(k()),w?.settle(a);let d=w?w.events.splice(0):t.events.splice(0),f=w?.offset,p=x/n2,m=t.crane;for(let e of Object.keys(n))A[e]=_[e]+(n[e]-_[e])*p;if(f)for(let e of Object.keys(f.boat))A[e]+=f.boat[e];let h=t.crew.map(e=>{let t=b.get(e.id)??e,n=f?.crew[e.id];return{s:e,x:t.x+(e.x-t.x)*p+(n?.x??0),z:t.z+(e.z-t.z)*p+(n?.z??0)}});(e=>Math.hypot(e.x,e.z)>_v)(n)&&$.say(`Only open ocean from here. The current carries you back.`),e.draw(t,O(),{boat:A,hook:{x:y.x+(m.px-y.x)*p+(f?.hook.x??0),z:y.z+(m.pz-y.z)*p+(f?.hook.z??0)},crew:h,ship:pe(w?.host||O()).wear,hull:t3(t),town:pe(w?.host||O()).town,hats:Object.fromEntries(t.crew.map(e=>[e.id,pe(e.id).wear.hat]))},t.t-n2+x,i,f9),d.forEach(ge),J[0].name=pe(w?.host||O()).home||`the harbour`;let g=fy(n);if(g!==Te&&(Te=g)>0){let e=xv[Te],t=Cy(n.x,n.z);$.say(`${e.name}${e.ice?`: ice ahead`:t>.45?`: rough water`:``}`),Q.chime(3)}(e=>my(e)>.4)(n)!==Ee&&(Ee=!Ee)&&(Q.bump(3),$.say(t3(t)<3?`Ice! It slows this boat. Go round it, or come back with an icebreaker`:`The ice breaks before the bow`)),$.update(t,O(),e.facing),s.station(k());let v=w?w.role===`finding`?`finding`:`on`:`off`;$.crew(t,{code:T,state:v,me:O(),waited:w?.waited??0,link:w?.link??null}),we===`finding`&&v===`on`&&($.closeCrew(),C=0),we=v,$.labels(h.length<2?[]:h.flatMap(t=>{let n=e.props.ashore(t.s.id),r=n?{x:n.x,y:n.y+1.75,z:n.z}:T0(A,t.x,q+(t.s.post===`helm`?2.6:1.75),t.z+ +(t.s.post===`helm`)),i=e.onScreen(r.x,r.y,r.z);return i?[{id:t.s.id,name:t.s.name,coat:t.s.coat,...i}]:[]}),r);let E=pe(w?.host||O()).town;Q.waltz(v6(E,3)?1-Math.hypot(n.x-sv.x,n.z-sv.z)/130:0,a),!document.hidden&&ee.tick(a,Date.now())&&(s.bell(ee.limit),Q.bell()),Q.update(n,t.storm),Q.winch(m.moving!==`no`,m.load>=0?u2[t.job.loads[m.load].kind].mass:0,a)};requestAnimationFrame(et),window.harbour={rest:ee,sync:oe,sound:Q,get career(){return o},game:t,boat:n,view:e,helm:f9.helm,get me(){return _4(t,O())},get session(){return w},get input(){return f9.input}}})(),function(e){let t=async()=>{try{let t=await fetch(`./version.json?t=${Date.now()}`,{cache:`no-store`}),n=t.ok?(await t.json()).version:null;typeof n==`string`&&u9(n,`0.8.0`)&&e()}catch{}};setTimeout(t,5e3),setInterval(t,3e5),document.addEventListener(`visibilitychange`,()=>{document.hidden||t()})}(()=>$.offerUpdate()),`serviceWorker`in navigator&&addEventListener(`load`,()=>void navigator.serviceWorker.register(`./sw.js?v=${Sr}`).catch(()=>{}));