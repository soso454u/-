import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { EventEmitter } from 'node:events';

const source=readFileSync(new URL('../纯音乐播放器.js',import.meta.url),'utf8');
const section=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b);};
const constants=section('  const DEFAULT_RECOMMEND_PROMPT =','  const defaults =');
const parser=section('  function parse(text,strict=false)','  function parseWorldPlaylist');
const events=section('  let contextEventBindings=[],contextRecommendationTimer=0;','  function events(){');
const song=(title='Dreams',artist='Fleetwood Mac',reason='余韵未尽')=>'<music_recommend>\n<title>'+title+'</title>\n<artist>'+artist+'</artist>\n<reason>'+reason+'</reason>\n</music_recommend>';

function harness({enabled=false,auto=false,mode="smart",recent=[],playing=null}={}){
  const sourceBus=new EventEmitter(),calls=[],searches=[],reason={textContent:''};
  const settings={recommendPromptEnabled:enabled,autoLoad:auto,recommendationMode:mode};
  const types=Object.fromEntries(['GENERATION_STARTED','GENERATION_AFTER_COMMANDS','GENERATION_ENDED','GENERATION_STOPPED','MESSAGE_RECEIVED','CHARACTER_MESSAGE_RENDERED','MESSAGE_SWIPED','MESSAGE_EDITED','CHAT_CHANGED'].map(k=>[k,k]));
  const ctx={chat:[],chatId:'one',characterId:1,eventSource:sourceBus,eventTypes:types,setExtensionPrompt(...args){calls.push(args);}};
  const api=new Function('ROOT','DOC','context','settings','search','toast','setStatus','offlineKey','playbackRecord','current',constants+'\nconst ID="safe-music-player",verifiedPlaybackSong=current,audio={paused:false,ended:false};let disposed=false,lastRecommendationChat=null,lastRecommendation="",lastRecommendationSearched="";\n'+parser+events+'\nreturn {bindContextEvents,cleanupContextEvents,buildRecommendPrompt,editableRecommendPrompt,parse,recommendation,readRecommendationMode,setRecommendationMode};')(
    {setTimeout,clearTimeout}, {querySelector:()=>reason},()=>ctx,settings,async(...args)=>searches.push(args),()=>{},()=>{},s=>(s.title+' '+s.artist).toLowerCase(),{recent:recent.map(song=>({song}))},playing
  );
  api.bindContextEvents();
  const emit=(name,...args)=>sourceBus.emit(types[name],...args);
  const start=(type='normal',options={},dryRun=false)=>{emit('GENERATION_STARTED',type,options,dryRun);emit('GENERATION_AFTER_COMMANDS',type,options,dryRun);};
  const reply=(text,type='normal')=>{ctx.chat.push({is_user:false,mes:text});emit('MESSAGE_RECEIVED',ctx.chat.length-1,type);};
  return {api,settings,ctx,calls,searches,reason,start,reply,emit,sourceBus};
}

test('default off, editable rules and immutable XML output template',()=>{
  assert.match(source,/recommendPromptEnabled: false, recommendPromptText: DEFAULT_RECOMMEND_PROMPT/);
  const h=harness();
  h.start();h.reply(song());assert.equal(h.calls.length,0);assert.equal(h.searches.length,0);
  h.settings.recommendPromptEnabled=true;
  h.settings.recommendPromptText='按情绪推荐一首中文歌\n'+song();
  h.start();
  const [key,input,position,depth,scan,role]=h.calls.at(-1);
  assert.equal(key,'selene_music_recommend');assert.equal(position,1);assert.equal(depth,0);assert.equal(scan,false);assert.equal(role,0);
  assert.ok(input.startsWith('按情绪推荐一首中文歌'));assert.equal(input.match(/<music_recommend>/g).length,1);
  assert.ok(input.endsWith('<music_recommend>\n<title>歌曲名</title>\n<artist>歌手名</artist>\n<reason>推荐理由</reason>\n</music_recommend>'));
  h.api.cleanupContextEvents();assert.equal(h.calls.at(-1)[1],'');
});

test('streaming final message is consumed once even with legacy auto-read off',async()=>{
  const h=harness({enabled:true});
  h.ctx.chat.push({is_user:true,mes:'继续故事'});
  h.start();
  // SillyTavern streaming ends before emitting the received message.
  h.emit('GENERATION_ENDED',2);
  assert.equal(h.calls.at(-1)[1],'');
  h.reply('正文\n'+song());
  h.emit('CHARACTER_MESSAGE_RENDERED',1,'normal');
  h.emit('MESSAGE_RECEIVED',1,'normal');
  await new Promise(r=>setTimeout(r,70));
  assert.equal(h.searches.length,1);assert.equal(h.searches[0][0],'Dreams Fleetwood Mac');
  assert.equal(h.reason.textContent,'推荐：余韵未尽');
  h.api.cleanupContextEvents();assert.equal(h.sourceBus.eventNames().length,0);
});

test('legacy event and prompt result share the same recommendation deduplication',async()=>{
  const h=harness({enabled:true,auto:true});
  h.start();h.reply(song());
  await h.api.recommendation();
  assert.equal(h.searches.length,1);
  h.api.cleanupContextEvents();
  const second=harness({enabled:true,auto:false});
  second.start();second.ctx.chat.push({is_user:false,mes:song()});
  await second.api.recommendation();
  assert.equal(second.searches.length,0);
  second.emit('MESSAGE_RECEIVED',0,'normal');
  assert.equal(second.searches.length,1);
  second.api.cleanupContextEvents();
});

test('quiet, impersonation, dry-run and stopped generations do not inject or consume stale recommendations',()=>{
  const h=harness({enabled:true});
  for(const [type,opts,dry] of [['quiet',{},false],['impersonate',{},false],['normal',{},true]]){
    h.start(type,opts,dry);assert.equal(h.calls.length,0);
  }
  h.start();h.emit('GENERATION_STOPPED');h.reply(song());assert.equal(h.searches.length,0);
  h.start();h.ctx.chatId='two';h.emit('CHAT_CHANGED');h.reply(song('Another','Artist'));assert.equal(h.searches.length,0);
  h.start();h.reply('<music_recommend><title>Incomplete</title></music_recommend>');assert.equal(h.searches.length,0);
  h.api.cleanupContextEvents();
});

test('continue and swipe select the latest complete recommendation',()=>{
  const h=harness({enabled:true});
  h.ctx.chat.push({is_user:false,mes:'正文\n'+song()});
  h.start('continue');
  h.ctx.chat[0].mes+='\n续写\n'+song('Lovesong','The Cure','念念不忘');
  h.emit('GENERATION_ENDED',1);
  h.emit('MESSAGE_RECEIVED',0,'append');
  assert.equal(h.searches.length,1);assert.equal(h.searches[0][0],'Lovesong The Cure');
  h.api.cleanupContextEvents();
});

const dreams={title:'Dreams',artist:'Fleetwood Mac'};
test('smart mode retries unplayed recommendations and counts one skip per reply',async()=>{
  const h=harness({auto:true,enabled:true,recent:[dreams]});
  for(let n=0;n<2;n++){
    h.start();h.reply(song('Unplayed'));
    await h.api.recommendation();
  }
  assert.equal(h.searches.length,2);
  for(const expected of [2,2,3,3]){
    h.start();h.reply(song());
    await h.api.recommendation();
    assert.equal(h.searches.length,expected);
  }
  h.ctx.chatId='next';
  for(let n=0;n<2;n++){h.start();h.reply(song());}
  assert.equal(h.searches.length,3);
  h.api.cleanupContextEvents();
});

test('smart mode keeps active playback, manual retries bypass all filters',async()=>{
  const h=harness({auto:true,playing:dreams,recent:[dreams]});
  for(let i=0;i<3;i++){
    h.ctx.chat.push({mes:song()});
    await h.api.recommendation();
  }
  assert.equal(h.searches.length,0);
  assert.match(h.reason.textContent,/正在播放/);
  await h.api.recommendation(true);
  await h.api.recommendation(true);
  assert.equal(h.searches.length,2);
  h.api.setRecommendationMode('strict');
  h.ctx.chat.push({mes:song()});
  await h.api.recommendation();
  assert.equal(h.searches.length,2);
  await h.api.recommendation(true);
  assert.equal(h.searches.length,3);
  h.api.setRecommendationMode('off');
  h.ctx.chat.push({mes:song()});
  await h.api.recommendation();await h.api.recommendation();
  assert.equal(h.searches.length,4);
  h.api.cleanupContextEvents();
});

test('avoidance uses only recent chat song metadata and respects disabled dedupe',()=>{
  const h=harness({enabled:true,recent:[dreams]});
  h.ctx.chat.push({mes:song('Old')});
  for(let i=0;i<30;i++)h.ctx.chat.push({mes:song('New','Singer','private reason')});
  h.ctx.chat.push({is_user:true,mes:song('User')});
  h.start();
  const prompt=h.calls.at(-1)[1];
  assert.equal(prompt.match(/New/g)?.length,1);
  assert.match(prompt,/Singer/);
  assert.doesNotMatch(prompt,/Old|User|private reason|Dreams/);
  h.api.setRecommendationMode('off');h.start();
  assert.doesNotMatch(h.calls.at(-1)[1],/Singer/);
  assert.equal(h.api.readRecommendationMode({skipDuplicateRecommendations:false}),'off');
  assert.equal(h.api.readRecommendationMode({skipDuplicateRecommendations:true}),'smart');
  assert.equal(h.api.readRecommendationMode({recommendationMode:'strict',skipDuplicateRecommendations:false}),'strict');
  h.api.cleanupContextEvents();
});

test('custom delimiters drive prompt and parser, including legacy replies and incomplete tails',()=>{
  const h=harness({enabled:true});
  h.settings.recommendFormat='[点歌] {artist} | {title} [/点歌]';
  h.start();
  assert.ok(h.calls.at(-1)[1].endsWith('[点歌] 歌手名 | 歌曲名 [/点歌]'));
  h.reply(song()+'\n[点歌] Artist | Another [/点歌]');
  assert.equal(h.searches[0][0],'Another Artist');
  assert.equal(h.api.parse('[点歌] Artist | Another [/点歌]\n'+song(),true).title,'Dreams');
  assert.equal(h.api.parse(song()+'\n[点歌] unfinished',true).title,'Dreams');
  h.settings.recommendFormat='🎧 {title} / {artist}\n推荐语：{reason}';
  assert.deepEqual(h.api.parse('🎧 Test / Tester\r\n推荐语：适合此刻',true),{title:'Test',artist:'Tester',reason:'适合此刻'});
  h.settings.recommendFormat='{title}{title}';
  assert.equal(h.api.parse(song(),true).title,'Dreams');
  h.api.cleanupContextEvents();
});
