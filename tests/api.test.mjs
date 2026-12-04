import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import http from 'node:http';
import {readFileSync, mkdtempSync, rmSync} from 'node:fs';
import path from 'node:path';

// Providers inject hosted runtime variables at build time too.
const testEnv = { ...process.env };
for (const key of [
  'RENDER', 'RENDER_EXTERNAL_URL', 'FIELDWORK_HOSTED', 'FIELDWORK_PUBLIC_ORIGIN', 'FIELDWORK_INVITE_CODE',
  'CODESPACES', 'CODESPACE_NAME', 'GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN'
]) delete testEnv[key];

test('local API persists profile, notes, manual jobs, source controls and protects private routes', async () => {
  const port=32000+Math.floor(Math.random()*10000);
  const child=spawn(process.execPath,['src/server.mjs'],{cwd:new URL('..',import.meta.url),env:{...testEnv,PORT:String(port),FIELDWORK_DB:':memory:'},stdio:['ignore','pipe','pipe']});
  const timeout=setTimeout(()=>child.kill(),20000);timeout.unref();
  try {
    await new Promise((resolve,reject)=>{child.stdout.on('data',b=>{if(b.toString().includes('ready'))resolve();});child.once('error',reject);child.once('exit',code=>reject(new Error(`Server exited: ${code}`)));});
    const origin=`http://127.0.0.1:${port}`;
    let cookie;
    const request=async(path,method='GET',data,headers={})=>{
      const res=await fetch(origin+path,{method,headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{}),...headers},...(data===undefined?{}:{body:typeof data==='string'?data:JSON.stringify(data)})});
      const setCookie=res.headers.get('set-cookie');
      if(setCookie)cookie=setCookie.split(';')[0];
      return {status:res.status,data:await res.json()};
    };
    assert.equal((await request('/api/state')).status,401);
    assert.equal((await request('/api/board-search','POST',{boardUrl:'https://jobs.lever.co/example'})).status,401);
    const first={email:'first@example.com',password:'First-Password-123'};
    assert.equal((await request('/api/register','POST',first)).status,200);
    assert.equal((await request('/api/board-search','POST',{boardUrl:'https://www.linkedin.com/jobs/search/'})).status,400);
    let result=await request('/api/state?mode=demo');assert.equal(result.data.jobs.length,0);
    const p={...result.data.profile,name:'Test Researcher',visa:'F-1',skills:['Python','PIV'],projects:'PIV research'};
    assert.equal((await request('/api/profile','PUT',p)).status,200);
    result=await request('/api/state');assert.equal(result.data.profile.name,'Test Researcher');assert.equal(result.data.jobs.length,0);
    assert.equal(result.data.sources.filter(source=>source.starter).length,11);
    const configured=await request('/api/discovery','PUT',{appId:'id-123',appKey:'test-secret'});
    assert.equal(configured.data.configured,true);
    assert.ok(!JSON.stringify((await request('/api/state')).data).includes('test-secret'));
    await request('/api/discovery','DELETE');
    for(const source of result.data.sources)await request(`/api/sources/${source.id}`,'PATCH',{enabled:false});
    const manual={title:'Summer PIV Intern',company:'Research Group',organization:'Academia',kind:'internship',url:'https://example.org/job',description:'PIV research. F-1 students with CPT are eligible.',year:2027,season:'Summer'};
    assert.equal((await request('/api/jobs','POST',manual)).status,201);
    result=await request('/api/state');assert.equal(result.data.jobs.length,1);assert.equal(result.data.jobs[0].eligibility.status,'explicit');
    const firstJob = result.data.jobs[0].id;
    assert.equal((await request(`/api/activity/${firstJob}`,'PUT',{status:'applied',notes:'Contact mentor on Friday'})).status,200);
    assert.equal((await request('/api/state')).data.jobs[0].notes,'Contact mentor on Friday');
    const add=await request('/api/sources','POST',{provider:'greenhouse',company:'Test Company',organization:'Industry',slug:'test-company'});assert.equal(add.status,201);
    assert.equal((await request(`/api/sources/${add.data.id}`,'PATCH',{enabled:false})).data.enabled,false);
    assert.equal((await request(`/api/sources/${add.data.id}`,'DELETE')).status,200);
    assert.equal((await request('/api/refresh','POST',{})).status,400);
    assert.equal((await request('/api/schedule','PUT',{enabled:false,intervalHours:12})).status,200);
    assert.equal((await request('/api/schedule','PUT',{enabled:true,intervalHours:0})).status,400);
    const extracted=await request('/api/extract','POST','PIV experiments with MATLAB and Python',{'Content-Type':'application/octet-stream','x-filename':'resume.txt'});
    assert.ok(extracted.data.suggestions.skills.includes('MATLAB'));
    assert.equal((await request('/api/profile','PUT',p,{Origin:'https://untrusted.example'})).status,403);
    const hostStatus=await new Promise((resolve,reject)=>{const req=http.get(origin+'/api/state',{headers:{Host:'untrusted.example'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);});
    assert.equal(hostStatus,403);
    assert.equal((await fetch(origin+'/src/store.mjs')).status,404);
    assert.equal((await fetch(origin+'/data/fieldwork.sqlite')).status,404);
    const exported=await request('/api/export');assert.equal(exported.data.formatVersion,1);assert.equal(exported.data.profile.name,'Test Researcher');
    await request('/api/logout','POST');
    assert.equal((await request('/api/export')).status,401);
    assert.equal((await request('/api/login','POST',{...first,password:'Wrong-password-123'})).status,401);
    assert.equal((await request('/api/register','POST',{email:'second@example.com',password:'Second-Password-123'})).status,200);
    result=await request('/api/state');
    assert.equal(result.data.profile.name,'');
    assert.equal(result.data.jobs.length,0);
    const robotics=await request('/api/suggest','POST',{text:'ROS2 robotics and control systems'});
    assert.ok(robotics.data.areas.includes('Robotics & controls'));
    await request('/api/profile','PUT',{...result.data.profile,skills:robotics.data.skills,areas:robotics.data.areas,searchTerms:['robotics perception engineer']});
    result=await request('/api/state');
    assert.ok(result.data.discovery.terms.includes('robotics perception engineer'));
    assert.ok(!result.data.discovery.terms.some(term=>term.includes('particle image velocimetry')));
    assert.equal((await request(`/api/activity/${firstJob}`,'PUT',{status:'saved',notes:''})).status,404);
    assert.equal((await request('/api/login','POST',first)).status,200);
    assert.equal((await request('/api/state')).data.profile.name,'Test Researcher');
  } finally {clearTimeout(timeout);child.kill();await once(child,'exit');}
});


test('hosted accounts require invitations, keep CV profiles private, and survive restart', async () => {
  const dir = mkdtempSync(path.resolve('.test-workspace-hosted-'));
  const publicUrl = 'https://fieldwork.example.org';
  const inviteCode = 'local-qa-invite-code';
  const env = {...testEnv,PORT:'0',FIELDWORK_HOSTED:'true',FIELDWORK_DB:path.join(dir,'fieldwork.sqlite'),FIELDWORK_PUBLIC_ORIGIN:publicUrl,FIELDWORK_INVITE_CODE:inviteCode};
  const start = async () => {
    const child = spawn(process.execPath, ['--import','./tests/fixtures/capture-listening-port.mjs','src/server.mjs'], { cwd:new URL('..',import.meta.url),env,stdio:['ignore','pipe','pipe'] });
    const port = await new Promise((resolve,reject) => {
      let output = '';
      child.stdout.on('data', chunk => {
        output += chunk.toString();
        const match = /TEST_PORT=(\d+)/.exec(output);
        if (match) resolve(Number(match[1]));
      });
      child.once('error', reject);
      child.once('exit', code => reject(new Error(`Hosted server exited: ${code}`)));
    });
    return {child,port};
  };
  let running;
  async function stop() {
    if (!running) return;
    const exited = once(running.child,'exit');
    running.child.kill();
    await exited;
    running = undefined;
  }
  let cookie = '';
  function request(route, {method='GET', origin=publicUrl, body, filename}={}) {
    return new Promise((resolve,reject) => {
      const headers = { Host: 'fieldwork.example.org', Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' };
      if (filename) headers['X-Filename'] = filename;
      const req = http.request({host:'127.0.0.1',port:running.port,path:route,headers,method}, res => {
        const parts = [];
        res.on('data', data => parts.push(data));
        res.on('end', () => resolve({status:res.statusCode,headers:res.headers,data:JSON.parse(Buffer.concat(parts).toString())}));
      });
      req.on('error',reject);
      req.end(Buffer.isBuffer(body) ? body : body === undefined ? undefined : JSON.stringify(body));
    });
  }
  try {
    running = await start();
    assert.equal((await request('/healthz')).status,200);
    assert.equal((await request('/api/session')).data.inviteRequired,true);
    const first = { email:'hosted@example.org',password:'Passphrase-for-first-account' };
    assert.equal((await request('/api/register',{method:'POST',body:first})).status,403);
    assert.equal((await request('/api/register',{method:'POST',origin:'https://example.net',body:{...first,inviteCode}})).status,403);
    const registered = await request('/api/register',{method:'POST',body:{...first,inviteCode}});
    assert.equal(registered.status,200);
    assert.match(registered.headers['set-cookie'][0], /HttpOnly.*SameSite=Strict.*Secure/);
    cookie = registered.headers['set-cookie'][0].split(';')[0];
    await request('/api/schedule',{method:'PUT',body:{enabled:false,intervalHours:24}});
    for (const ext of ['pdf','docx']) {
      const body = readFileSync(new URL(`fixtures/cv.${ext}`,import.meta.url));
      const extracted = await request('/api/extract',{method:'POST',filename:`cv.${ext}`,body});
      assert.equal(extracted.status,200);
      assert.ok(extracted.data.suggestions.skills.includes('MATLAB'));
    }
    const state = (await request('/api/state')).data;
    assert.equal((await request('/api/profile',{method:'PUT',body:{...state.profile,name:'Hosted user',skills:['MATLAB']}})).status,200);
    await stop();
    running = await start();
    assert.equal((await request('/api/state')).data.profile.name,'Hosted user');
    const other = await request('/api/register',{method:'POST',body:{email:'second@example.org',password:'Passphrase-for-second-account',inviteCode}});
    assert.equal(other.status,200);
    cookie = other.headers['set-cookie'][0].split(';')[0];
    const secondWorkspace = (await request('/api/state?mode=demo')).data;
    assert.equal(secondWorkspace.profile.name,'');
    assert.deepEqual(secondWorkspace.jobs,[]);
  } finally {
    await stop();
    rmSync(dir,{recursive:true,force:true});
  }
});

test('Codespaces supports sign-in and PDF import through its own HTTPS port', async () => {
  const port = 42000 + Math.floor(Math.random() * 10000);
  const host = `test-codespace-${port}.app.github.dev`;
  const origin = `https://${host}`;
  const child = spawn(process.execPath, ['src/server.mjs'], {
    cwd: new URL('..', import.meta.url),
    env: {
      ...testEnv, PORT: String(port), FIELDWORK_DB: ':memory:',
      CODESPACES: 'true', CODESPACE_NAME: 'test-codespace',
      GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: 'app.github.dev'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const timeout = setTimeout(() => child.kill(), 20000);
  timeout.unref();
  const ready = new Promise((resolve, reject) => {
    child.stdout.on('data', chunk => {
      if (chunk.toString().includes(`ready at ${origin}`)) resolve();
    });
    child.once('error', reject);
    child.once('exit', code => reject(new Error(`Codespaces server exited: ${code}`)));
  });
  function post(route, body, headers) {
    return new Promise((resolve, reject) => {
      const req = http.request({
        host: '127.0.0.1', port, path: route, method: 'POST',
        headers: { Host: host, Origin: origin, ...headers }
      }, res => {
        const parts = [];
        res.on('data', chunk => parts.push(chunk));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(parts) }));
      });
      req.on('error', reject);
      req.end(body);
    });
  }
  try {
    await ready;
    const credentials = JSON.stringify({ email: 'codespace@example.org', password: 'Test-Codespace-Password' });
    const otherHost = `other-codespace-${port}.app.github.dev`;
    assert.equal((await post('/api/register', credentials, { Host: otherHost })).status, 403);
    assert.equal((await post('/api/register', credentials, { Origin: `https://${otherHost}` })).status, 403);
    assert.equal((await post('/api/register', credentials, { Origin: '' })).status, 403);
    assert.equal((await post('/api/register', credentials)).status, 200);
    const login = await post('/api/login', credentials, { Host: `localhost:${port}` });
    assert.equal(login.status, 200);
    assert.match(login.headers['set-cookie'][0], /HttpOnly.*SameSite=Strict.*Secure/);
    const pdf = readFileSync(new URL('fixtures/cv.pdf', import.meta.url));
    const extracted = await post('/api/extract', pdf, {
      Cookie: login.headers['set-cookie'][0].split(';')[0], 'X-Filename': 'cv.pdf'
    });
    assert.equal(extracted.status, 200);
    assert.ok(JSON.parse(extracted.body).suggestions.skills.includes('MATLAB'));
  } finally {
    clearTimeout(timeout);
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    }
  }
});
