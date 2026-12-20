import test from 'node:test';
import assert from 'node:assert/strict';
import { round, pattern, move, serve, step, WIDTH } from '../assets/blocks-engine.js';
import { progress } from '../assets/blocks-progress.js';

test('letter boards and generated levels fit the court and reconstruct exactly', () => {
  assert.equal(pattern(1)[0].length,17);
  assert.equal(pattern(2)[0].length,29);
  const boards = new Set();
  for (let level = 1; level <= 1000; level++) {
    const game = round(level, level%2===0);
    boards.add(pattern(level).join(''));
    assert.deepEqual(pattern(level),pattern(level));
    assert.ok(game.total > 10);
    for (const brick of game.blocks) {
      assert.ok(brick.x >= 0 && brick.x+brick.w <= WIDTH);
      assert.ok(brick.y >= 0 && brick.y+brick.h < game.paddle.y-50);
    }
  }
  assert.equal(boards.size,1000);
});

test('wins are reachable through the paddle for desktop and touch courts', () => {
  for (const tall of [true,false]) for (const level of [1,2,3,8,13,50,999]) {
    const game = round(level,tall);
    const removed = new Set();
    serve(game);
    let outcome = 'playing';
    for (let i=1; i<=30000 && outcome==='playing'; i++) {
      outcome = step(game,.016,brick=>removed.add(brick.id));
      if (game.ball.vy > 0) move(game,game.ball.x+Math.sin(i*.007)*game.paddle.w*.34);
    }
    assert.equal(outcome,'won');
    assert.equal(removed.size,game.total);
    assert.equal(game.blocks.length,0);
  }
});

test('a miss after hitting bricks ends the attempt and the full level can restart', () => {
  for (const tall of [false,true]) {
    const game = round(1,tall);
    const initial = structuredClone(game);
    move(game,-1000);
    assert.equal(game.paddle.x,game.paddle.w/2);
    serve(game);
    let result = 'playing';
    for (let i=0;i<1000 && result==='playing';i++) result=step(game,.02,()=>{});
    assert.equal(result,'lost');
    assert.ok(game.blocks.length < game.total);
    assert.deepEqual(round(game.level,tall),initial);
  }
});

test('guests resume on this browser, no account requests on a preview',async t => {
  const store = new Map();
  globalThis.location = {origin:'http://localhost'};
  globalThis.localStorage = {getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  t.after(()=>{delete globalThis.location;delete globalThis.localStorage;});
  let loaded, status;
  const open = () => progress(value=>{status=value;},level=>{loaded=level;});
  const guest = open();
  await guest.refresh();
  assert.equal(loaded,1);
  guest.win(1);
  await open().refresh();
  assert.equal(loaded,2);
  assert.equal(status,'local');
  globalThis.localStorage.getItem=()=>{throw Error('private');};
  await open().refresh();
  assert.equal(status,'temporary');
});

test('before the account rollout the live site saves locally and never calls a missing game API',async t => {
  const original = globalThis.fetch;
  t.after(()=>{delete globalThis.location;delete globalThis.localStorage;globalThis.fetch=original;});
  globalThis.location={origin:'https://vertux.online'};
  const store = new Map();
  globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  const calls=[];
  globalThis.fetch=async url=>{
    calls.push(url);
    return Response.json({ok:true,data:{authenticated:true,name:'Demo'}});
  };
  let loaded, status;
  const open=()=>progress(s=>{status=s;},level=>{loaded=level;});
  const player=open();
  await player.refresh();
  player.win(1);
  await open().refresh();
  assert.equal(loaded,2);
  assert.equal(status,'local');
  assert.deepEqual(calls,Array(2).fill('https://nexus.vertux.online/api/auth/site-session'));
});

test('account writes use the current session, retry after a failed save, and never leak to guests',async t => {
  const original = globalThis.fetch;
  t.after(()=>{delete globalThis.location; globalThis.fetch=original;});
  globalThis.location={origin:'https://vertux.online'};
  let session='one', offline=true, loaded, status;
  const levels={one:3,two:1};
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  globalThis.fetch=async(url,options)=>{
    if (url==='https://nexus.vertux.online/api/auth/site-session') {
      return Response.json({ok:true,data:{authenticated:true}},{headers:{'X-Nexus-Blocks':'1'}});
    }
    assert.equal(url,'https://nexus.vertux.online/api/site/game/blocks');
    assert.equal(options.credentials,'include');
    assert.equal(options.cache,'no-store');
    if (options.body) {
      if (offline) throw Error('offline');
      const {proof,completed}=JSON.parse(options.body);
      if (proof!==session) return {status:403};
      assert.equal(levels[session],completed);
      levels[session]++;
    }
    return {ok:true,json:async()=>({ok:true,data:{authenticated:true,level:levels[session],proof:session}})};
  };
  const player=progress(s=>{status=s;},level=>{loaded=level;});
  await player.refresh();
  assert.equal(loaded,3);
  assert.equal(player.win(3),4);
  await settle();
  assert.equal(status,'unsaved');
  offline=false;
  await player.refresh();
  await settle();
  assert.equal(status,'accountSave');
  assert.equal(levels.one,4);
  session='two';
  player.win(4);
  await settle();
  assert.equal(loaded,1);
  assert.deepEqual(levels,{one:4,two:1});
});
