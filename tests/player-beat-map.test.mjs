import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
function section(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a);
  assert.ok(a>=0&&b>a);return source.slice(a,b);
}
const protocol=section('  // Beat protocol v1.', '  ROOT.__SELENE_MUSIC_PLAYER__={');
const analyse=new Function(`${protocol}\nreturn analyseBeats;`)();
const rate=12000;
function pulses(times,{decorations=false,weak=false}={}){
  const samples=new Float32Array(Math.ceil((times.at(-1)+.3)*rate));
  function add(time,volume,hz){
    for(let i=0;i<960;i++)samples[Math.round(time*rate)+i]+=volume*Math.sin(i*2*Math.PI*hz/rate)*Math.exp(-i/220);
  }
  times.forEach((t,i)=>{
    add(t,weak&&!i ? .16 : .75,96);
    if(decorations&&times[i+1]-t<=1)add((times[i+1]+t)/2,.14,2200);
  });
  return samples;
}
function check(map,times,tolerance=.006){
  assert.ok(map&&map.confidence>=.6&&map.confidence<=1);
  assert.equal(map.beats.length,times.length);
  map.beats.forEach((t,i)=>{
    assert.ok(Number.isFinite(t)&&t>=0&&(!i||t>map.beats[i-1]));
    assert.ok(Math.abs(t-times[i])<tolerance,`beat ${i}: ${t} vs ${times[i]}`);
  });
}

test('real onsets preserve sample zero, weak pickup and slow/fast pulses with subdivisions',()=>{
  for(const period of [.32,.4,.5,.6,.8,1]){
    const times=Array.from({length:26},(_,i)=>1.137+i*period);
    const samples=pulses(times,{decorations:true,weak:true});
    const result=analyse([samples,samples.map(x=>-x)],rate);
    check(result,times);assert.ok(Math.abs(result.bpm-60/period)<.2);
  }
  const beats=[0,.5,1,1.5];check(analyse([pulses(beats)],rate),beats);
});

test('accelerando, silence, ritardando and off-grid hits stay on media time',()=>{
  const times=[.623];
  for(let i=0;i<40;i++)times.push(times.at(-1)+(i===20?2.4:.7-.015*Math.min(i,40-i))+.004*Math.sin(i));
  check(analyse([pulses(times,{decorations:true,weak:true})],rate),times);
});

test('alternating drum hits over sustained notes do not collapse to half tempo',()=>{
  for(const snare of [.65,.3]){
    const samples=new Float32Array(20*rate),times=[];
    let seed=124;
    const noise=()=>(seed=seed*16807%2147483647)/2147483647-.5;
    for(let i=0;i<samples.length;i++)samples[i]=.07*Math.sin(2*Math.PI*i/rate*220)+.09*Math.sin(2*Math.PI*i/rate*325);
    for(let t=.437,i=0;t<19.8;i++,t+=.5){
      times.push(t);
      for(let j=0;j<2400;j++){
        const k=Math.round(t*rate)+j;
        samples[k]+=(i%2 ? snare*noise() : .7*Math.sin(2*Math.PI*j/rate*80))*Math.exp(-j/500);
        samples[k+rate/4]+=.19*noise()*Math.exp(-j/180);
      }
    }
    const map=analyse([samples],rate);
    if(snare===.3)assert.equal(map,null); // ambiguous half-time pattern
    else check(map,times,.012);
  }
});

test('silence, sparse transients, sustained tones, noise and irregular hits fail closed',()=>{
  let seed=217;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const times=[.2];while(times.at(-1)<20)times.push(times.at(-1)+.22+random()*.61);
  const empty=new Float32Array(10*rate);
  for(const samples of [empty,pulses([.25,.75,1.25]),empty.map((_,i)=>Math.sin(i*.145)),empty.map(()=>random()-.5),pulses(times)]){
    assert.equal(analyse([samples],rate),null);
  }
});

// Real protocol, analyzer and stream reader. Control the three async boundaries
// independently to exercise cancellation without relying on wall-clock races.
function player({read,decode,holdWorker=false,channels=1}={}){
  const times=Array.from({length:16},(_,i)=>.235+i*.5),samples=pulses(times);
  const pcm={duration:samples.length/rate,sampleRate:rate,length:samples.length,numberOfChannels:channels,copyFromChannel:(out,i,offset)=>out.set(samples.subarray(offset,offset+out.length))};
  const audio={currentSrc:'https://audio.test/current',duration:pcm.duration,paused:false,volume:.42,playbackRate:1,currentTime:.6};
  const stats={reads:0,decodes:0,workers:0,urls:0,timers:0};
  let timeout,signal;
  const ROOT={navigator:{userAgent:'iPhone',maxTouchPoints:5},Blob,AbortController,
    setTimeout(fn){timeout=fn;stats.timers++;return 1;},clearTimeout(){stats.timers--;},
    URL:{createObjectURL(){stats.urls++;return 'blob:worker';},revokeObjectURL(url){assert.equal(url,'blob:worker');stats.urls--; }},
    fetch(url,options){
      stats.reads++;signal=options.signal;
      assert.equal(url,audio.currentSrc);assert.equal(options.mode,'cors');assert.equal(options.credentials,'omit');
      return read?read(options):new Response(new Uint8Array(256));
    },
    OfflineAudioContext:class {
      decodeAudioData(buffer,done){stats.decodes++;if(decode)return decode(()=>done(pcm));done(pcm);}
    },
    Worker:class {
      constructor(){stats.workers++;}
      postMessage(data){if(!holdWorker)this.onmessage({data:analyse(data.channels,data.rate)});}
      terminate(){stats.workers--;}
    },
  };
  const api=new Function('ROOT','audio',`
    let current={id:'track'},verifiedPlaybackSong=current,disposed=false,pendingPlaybackSelection=false,audioPriming=false;
    const currentCacheObjectUrl='blob:offline',bilibiliPlayer={isOpen:()=>false};
    const getPlaybackState=()=>({loaded:!disposed,duration:audio.duration,trackId:current.id});
    ${section('  let beatJob=null;', '  let playbackLimitWarningUntil=')}
    ${protocol}
    return {getBeatMap,invalidateBeatMap,cache:()=>beatJob,decoding:()=>beatDecoding,
      unload(){disposed=true;invalidateBeatMap();}};
  `)(ROOT,audio);
  return {...api,ROOT,audio,stats,times,signal:()=>signal,timeout:()=>timeout(),map:()=>api.getBeatMap({trackId:'track'})};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function clean(p){assert.equal(p.stats.workers,0);assert.equal(p.stats.urls,0);assert.equal(p.stats.timers,0);}

test('on demand, single flight, immutable cache, media controls independent and same-ID replacement',async()=>{
  const p=player();assert.equal((await p.getBeatMap()).error.code,'NO_SOURCE');
  assert.equal((await p.getBeatMap({trackId:'track-1'})).error.code,'TRACK_CHANGED');assert.equal(p.stats.reads,0);
  const a=p.map(),b=p.map();Object.assign(p.audio,{paused:true,currentTime:4.6,playbackRate:1.75});
  const original={...p.audio};const one=await a,two=await b;
  check(one,p.times);assert.equal(one.trackId,'track');assert.equal(one.protocolVersion,1);
  one.beats[0]=99;check(two,p.times);check(await p.map(),p.times);
  assert.deepEqual(p.audio,original);clean(p);assert.equal(p.stats.decodes,1);assert.equal(p.stats.reads,1);
  p.audio.currentSrc='blob:offline';check(await p.map(),p.times);assert.equal(p.stats.reads,2);
  p.invalidateBeatMap();check(await p.map(),p.times);assert.equal(p.stats.decodes,3);
  p.unload();clean(p);assert.equal(p.cache(),null);assert.equal((await p.map()).error.code,'NO_SOURCE');
});

test('CORS, partial responses, oversized files, missing decoder and invalid audio are recoverable',async()=>{
  for(const [read,code] of [
    [()=>{throw TypeError('private link');},'UNREADABLE'],[()=>new Response('x',{status:206}),'UNREADABLE'],
    [()=>new Response('x',{headers:{'Content-Length':11*1024*1024}}),'LIMIT'],
    [()=>new Response(new Uint8Array(10*1024*1024+1)),'LIMIT'],
  ]){
    const p=player({read});const result=await p.map();assert.equal(result.error.code,code);assert.equal(p.stats.decodes,0);
    assert.doesNotMatch(JSON.stringify(result),/private link|audio.test/);clean(p);
  }
  const p=player();p.audio.duration=241;assert.equal((await p.map()).error.code,'LIMIT');assert.equal(p.stats.reads,0);
  p.audio.duration=10;p.ROOT.Worker=undefined;assert.equal((await p.map()).error.code,'ANALYSIS_FAILED');
  const bad=player({decode:()=>Promise.reject(Error('invalid audio'))});assert.equal((await bad.map()).error.code,'ANALYSIS_FAILED');clean(bad);
});

test('switch while decoding returns immediately and late PCM cannot start a second task',async()=>{
  let finish;const p=player({decode:done=>{finish=done;}});
  const a=p.map();await tick();assert.equal(p.decoding(),true);
  p.invalidateBeatMap();assert.equal((await a).error.code,'TRACK_CHANGED');assert.equal((await p.map()).error.code,'LIMIT');
  finish();await tick();assert.equal(p.decoding(),false);assert.equal(p.cache(),null);clean(p);
});

test('switch, timeout and unload release the fetch signal, worker and temporary URL',async()=>{
  const p=player({read:({signal})=>new Promise((_,reject)=>signal.addEventListener('abort',reject))});
  const task=p.map();p.invalidateBeatMap();assert.equal((await task).error.code,'TRACK_CHANGED');assert.ok(p.signal().aborted);clean(p);
  for(const method of ['invalidateBeatMap','timeout','unload']){
    const x=player({holdWorker:true});const result=x.map();await tick();assert.equal(x.stats.workers,1);
    x[method]();assert.equal((await result).error.code,method==='timeout'?'LIMIT':'TRACK_CHANGED');clean(x);assert.equal(x.cache(),null);
  }
});

test('small duration corrections reuse beats and cancellation during stereo transfer cannot leak a worker',async()=>{
  const p=player();check(await p.map(),p.times);
  p.audio.duration+=.02;check(await p.map(),p.times);
  assert.equal(p.stats.decodes,1);clean(p);
  const stereo=player({channels:2});
  let release;
  stereo.ROOT.scheduler={yield:()=>new Promise(resolve=>{release=resolve;})};
  const task=stereo.map();await tick();assert.equal(typeof release,'function');
  stereo.invalidateBeatMap();assert.equal((await task).error.code,'TRACK_CHANGED');
  release();await tick();clean(stereo);
});
