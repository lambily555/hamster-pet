const assert = require('node:assert/strict');
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync(require('path').join(__dirname, '..', 'src', 'main.js'), 'utf8').replace(/\r\n/g, '\n');
const body = source.match(/function localHamsterReply\(message\)\{[\s\S]*?\n\}\nfunction chatCompletionUrl/)?.[0]
  .replace(/\nfunction chatCompletionUrl[\s\S]*/, '');
if (!body) throw new Error('localHamsterReply not found');
const context = { identity:require('../src/pet-identity'), settings: { interfaceLanguage: 'zh', hunger: 80, mood: 90, chatHistory: [] }, console };
vm.createContext(context);
vm.runInContext(`${body};this.reply=localHamsterReply`, context);
const cases = [
  ['hi', /Good|Still/],
  ['when is your birthday?', /June 9, 2024/],
  ['I had a really hard day at work', /stay beside me|small step/],
  ['what snack do you like best?', /Leafy greens/],
  ['hola', /Buenos|Buenas|Sigues/],
  ['¿cuándo es tu cumpleaños?', /9 de junio de 2024/],
  ['hoy fue un día muy difícil y estoy cansada', /Quédate conmigo/],
  ['¿qué comida te gusta más?', /hojas verdes/],
  ['我今天上班好累，能安慰我吗', /慢慢呼吸/],
  ['你平时最爱吃啥呀', /菜叶/]
];
for (const [message, expected] of cases) {
  const reply = context.reply(message);
  if (!expected.test(reply)) throw new Error(`${message} -> ${reply}`);
  if (!/[\u3400-\u9fff]/.test(message) && /[\u3400-\u9fff]/.test(reply)) throw new Error(`${message} -> ${reply}`);
  console.log(`PASS ${message} -> ${reply}`);
}

context.settings.townMainProfile={id:'new-main',name:'糯糯',birthDate:'2026-01-03',sex:'female',weight:'28克'};context.settings.syncTownProfile=true;assert.match(context.reply('你叫什么'),/糯糯/);assert.match(context.reply('你的生日'),/2026-01-03/);context.settings.syncTownProfile=false;assert.match(context.reply('你叫什么'),/鼠鼠/);assert.match(context.reply('你的生日'),/2024/);console.log('Home chat identity follows profile preference');

const saveSource=source.slice(source.indexOf('function saveSettings('),source.indexOf('function localDate('));
let persisted, notified=false;
const destroyed={isDestroyed:()=>true,webContents:{get send(){throw Error('Unexpected access')}}};
const windowContext={settings:{},settingsPath:()=>'',fs:{writeFileSync:(_,value)=>{persisted=JSON.parse(value)}},win:destroyed,controlWin:{isDestroyed:()=>false,webContents:{isDestroyed:()=>false,send:()=>{notified=true}}}};
vm.runInNewContext(saveSource,windowContext);
windowContext.saveSettings({mood:70});
assert.equal(persisted.mood,70);
assert(notified);
windowContext.win={isDestroyed:()=>false,webContents:{isDestroyed:()=>false,send:()=>{throw Error('Object has been destroyed')}}};
assert.equal(windowContext.saveSettings({mood:80}).mood,80);

const handlers=new Map();
let response,request,saveCount=0;
const apiContext={URL,AbortSignal,win:null,identity:{home:()=>({name:'Test'})},settings:{chatMode:'ai',interfaceLanguage:'en'},saveSettings(next){saveCount++;return Object.assign(apiContext.settings,next)},ipcMain:{handle:(name,fn)=>handlers.set(name,fn)},net:{fetch:async(...args)=>{request=args;return response}}};
vm.createContext(apiContext);
vm.runInContext(source.slice(source.indexOf('let chatHistoryRevision='),source.indexOf('function chatCompletionUrl(')).split('function ')[0]+source.slice(source.indexOf('function chatCompletionUrl('),source.indexOf("ipcMain.on('pet-toggle'")),apiContext);
const validate=handlers.get('ai-settings-validate'),chat=handlers.get('ai-chat');
const input={aiBaseUrl:' https://api.groq.com/openai/v1/chat/completions/ ',aiModel:'openai/gpt-oss-20b',aiApiKey:'mock'};
const reply=(status,data)=>({status,ok:status>=200&&status<300,json:async()=>data});
(async()=>{
  assert.equal((await validate(null,{...input,aiBaseUrl:'https://example.org/v1?param=1'})).ok,false);
  assert.equal((await validate(null,{...input,aiBaseUrl:'http://example.org/v1'})).ok,false);
  assert.equal((await validate(null,{...input,aiBaseUrl:'https://example.org/v1/responses'})).ok,false);
  assert.equal(apiContext.chatCompletionUrl('http://127.0.0.1:11434/v1'),'http://127.0.0.1:11434/v1/chat/completions');
  response=reply(401,{error:{code:'expired_api_key',message:'secret provider message'}});
  assert.match((await validate(null,input)).error,/expired/);
  response=reply(200,{data:[{id:'different'}]});
  assert.equal((await validate(null,input)).ok,false);
  assert.equal(saveCount,0);
  response=reply(200,{data:[{id:input.aiModel}]});
  assert.equal((await validate(null,input)).verified,true);
  assert.equal(request[0],'https://api.groq.com/openai/v1/models');
  assert.equal(request[1].redirect,'error');
  assert.equal(apiContext.settings.aiBaseUrl,'https://api.groq.com/openai/v1');
  response=reply(405,{});
  assert.equal((await validate(null,input)).ok,false);
  assert.equal((await validate(null,{...input,aiBaseUrl:'https://example.org/v1'})).verified,false);
  response=reply(200,{data:[{id:input.aiModel}]});
  await validate(null,input);
  for(const [lang,prompt] of [['en','英语'],['es','西班牙语'],['zh','中文']]){
    apiContext.settings.interfaceLanguage=lang;
    response=reply(200,{choices:[{message:{content:[{text:'OK'}]}}]});
    assert.equal((await chat(null,'Hello')).reply,'OK');
    assert.equal(request[0],'https://api.groq.com/openai/v1/chat/completions');
    assert(JSON.parse(request[1].body).messages[0].content.includes(prompt));
  }
  let finish;
  apiContext.net.fetch=()=>new Promise(resolve=>{finish=resolve});
  const pending=chat(null,'Reply after clear');
  await handlers.get('ai-chat-clear')();
  finish(reply(200,{choices:[{message:{content:'Late reply'}}]}));
  assert.equal((await pending).cancelled,true);
  assert.equal(apiContext.settings.chatHistory.length,0);
  console.log('API validation, reply language, clearing in-flight chat and destroyed-window saves passed');
})().catch(error=>{console.error(error);process.exitCode=1});
