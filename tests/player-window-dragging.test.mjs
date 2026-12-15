import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
function section(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b);}
const pointer=(x,y,type='touch')=>({pointerId:7,pointerType:type,clientX:x,clientY:y,cancelable:true,button:0,target:{closest:()=>null},preventDefault(){this.defaultPrevented=true;},stopPropagation(){}});

test('playback painting waits until a window interaction has finished',()=>{
  const player={classList:{contains:name=>name==='pointer-interacting'}};
  const paintTime=new Function('DOC','ID',`${section('function paintTime(){','const mediaText =')};return paintTime;`)({getElementById:()=>player},'safe-music-player');
  assert.doesNotThrow(()=>paintTime());
});

test('pointer release restores normal painting after the final transform',()=>{
  const frames=new Map(),writes=[],classes=new Set();let nextFrame=0,completed=0;
  const target={matches:()=>false,onpointerdown(event){event.preventDefault();},onpointermove(event){writes.push(event.clientX);event.preventDefault();},onpointerup(){}};
  const player={dataset:{},isConnected:true,classList:{add:name=>classes.add(name),remove:name=>classes.delete(name)}};
  const optimize=new Function('ROOT',`${section('function optimizeWindowInteractions','function handleAudioPlay')};return optimizeWindowInteractions;`)({
    requestAnimationFrame(callback){frames.set(++nextFrame,callback);return nextFrame;},cancelAnimationFrame:id=>frames.delete(id),setTimeout,clearTimeout,
  });
  optimize(player,[target],()=>completed++);
  target.onpointerdown(pointer(10,10));target.onpointermove(pointer(30,30));
  assert.equal(writes.length,0);assert.equal(completed,0);
  for(const callback of frames.values())callback();frames.clear();
  assert.deepEqual(writes,[30]);assert.equal(completed,0);
  target.onpointerup(pointer(30,30));
  assert.equal(completed,1);assert.equal(classes.has('pointer-interacting'),false);
});

test('main window dragging skips repeated transform writes at the same position',()=>{
  let reads=0;
  const transforms=[],head={setPointerCapture(){},releasePointerCapture(){}};
  const player={
    style:{setProperty(name,value){if(name==='transform')transforms.push(value);},removeProperty(){}},
    querySelector:selector=>selector==='.selene-player-head'?head:null,
    querySelectorAll:()=>[],getBoundingClientRect(){reads++;return {left:100,top:100,width:300,height:500};},
  };
  const bind=new Function('ROOT','DOC','ID','settings','refreshStableMobileViewport','isMobile','persistSettings',`${section('function bindAdaptiveWindow','function syncFloatingPanelThemes')};return bindAdaptiveWindow;`)(
    {innerWidth:1000,innerHeight:800},{getElementById:()=>({})},'safe-music-player',{windowPinned:false},()=>{},()=>false,()=>{},
  );
  bind(player);head.onpointerdown(pointer(110,110));
  head.onpointermove(pointer(160,170));head.onpointermove(pointer(160,170));
  assert.equal(transforms.length,1);
  head.onpointerup(pointer(160,170));
  assert.equal(reads,1);
});
