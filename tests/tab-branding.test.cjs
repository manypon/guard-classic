const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function fixture(browser, options = {}) {
  const links = [];
  const titleStart = options.title ?? 'Тема · Cerberus Forum';
  const observers = [];
  let image, imageCount = 0, renderCount = 0, listener;
  const root = { classList: { toggle() {} } };
  const doc = { documentElement: options.noRoot ? null : root, title: titleStart };
  function link(attrs = {}) {
    return {
      attrs: {...attrs}, parentNode: null,
      get isConnected() { return this.parentNode === doc.head; },
      getAttribute(k) { return this.attrs[k] ?? null; },
      setAttribute(k,v) { this.attrs[k] = v; },
      remove() {
        const i = links.indexOf(this);
        if (i !== -1) links.splice(i, 1);
        this.parentNode = null;
      }
    };
  }
  const head = {
    querySelectorAll: () => links.filter(l => l.getAttribute('rel') !== null),
    appendChild(l) { if (!links.includes(l)) links.push(l); l.parentNode = this; }
  };
  doc.head = options.noHead ? null : head;
  const native = link({rel:'shortcut icon', href:'/native.ico', type:'image/x-icon'});
  const apple = link({rel:'apple-touch-icon', href:'/apple.png'});
  head.appendChild(native); head.appendChild(apple);
  doc.createElement = tag => {
    if (tag === 'link') return link();
    assert.equal(tag,'canvas');
    return {
      getContext: () => ({drawImage(_logo, x, y, w, h, dx, dy, dw, dh) {
        assert.equal(x,0); assert.equal(y,0); assert.equal(w,950);
        assert.equal(h,1268); assert.equal(dy,0); assert.equal(dh,64);
        assert.ok(dx>0 && dw<64); renderCount++;
      }}),
      toDataURL: () => 'data:image/png;base64,fixture'
    };
  };
  class ImageMock {
    constructor(){ image=this; imageCount++; this.naturalWidth=3648; this.naturalHeight=1268; }
  }
  class Observer {
    constructor(fn){ this.fn=fn; observers.push(this); }
    observe(target){ this.target=target; }
    disconnect(){ this.target=null; }
  }
  const api = {
    storage:{
      local:{get: async () => ({enabled: options.enabled !== false})},
      onChanged:{addListener: fn => listener=fn}
    },
    runtime:{sendMessage: async () => ({ok:options.stylesReady !== false})}
  };
  const w={}; w.top=w;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',browser,'content.js'),'utf8'),{
    document:doc, window:w, location:{origin:options.origin ?? 'https://forum.arzguard.com'},
    browser:api, chrome:api, MutationObserver:Observer, Image:ImageMock,
    console:{warn(){}}
  });
  const flush = () => { for (const o of [...observers]) if(o.target) o.fn(); };
  return {
    doc, native, apple, links, flush, link, head,
    tick: () => new Promise(resolve=>setImmediate(resolve)),
    toggle(value){listener?.({enabled:{newValue:value}},'local');},
    mount(){doc.documentElement=root; doc.head=head; flush();},
    get image(){return image;},get imageCount(){return imageCount;},
    get renderCount(){return renderCount;}
  };
}
for (const browser of ['firefox','chromium']) {
  test(browser+' restores title and favicon in both directions',async()=>{
    const f=fixture(browser); await f.tick();
    assert.equal(f.doc.title,'Тема · Arizona Guard Forum');
    assert.equal(f.native.getAttribute('rel'),'shortcut icon');
    assert.equal(f.image.src,'https://forum.arzguard.com/data/assets/logo/logo.svg');
    f.image.onload(); f.flush();
    assert.equal(f.native.getAttribute('rel'),'');
    assert.equal(f.apple.getAttribute('rel'),'apple-touch-icon');
    const custom=f.links.find(l=>l.getAttribute('rel')==='icon');
    assert.equal(custom.getAttribute('href'),'data:image/png;base64,fixture');
    f.doc.title='Другая тема · Cerberus Forum'; f.flush();
    assert.equal(f.doc.title,'Другая тема · Arizona Guard Forum');
    const dynamic=f.link({rel:'icon',href:'/new.ico'}); f.head.appendChild(dynamic); f.flush();
    assert.equal(dynamic.getAttribute('rel'),'');
    f.toggle(false);
    assert.equal(f.doc.title,'Другая тема · Cerberus Forum');
    assert.equal(f.native.getAttribute('rel'),'shortcut icon');
    assert.equal(dynamic.getAttribute('rel'),'icon');
    assert.ok(!f.links.includes(custom));
    f.toggle(true); f.flush();
    assert.equal(f.doc.title,'Другая тема · Arizona Guard Forum');
    assert.equal(f.imageCount,1); assert.equal(f.renderCount,1);
  });
  test(browser+' does not touch disabled theme or a different origin',async()=>{
    const f=fixture(browser,{enabled:false}); await f.tick();
    assert.equal(f.doc.title,'Тема · Cerberus Forum'); assert.equal(f.imageCount,0);
    const g=fixture(browser,{origin:'https://example.com'}); await g.tick();
    assert.equal(g.doc.title,'Тема · Cerberus Forum'); assert.equal(g.imageCount,0);
  });
  test(browser+' late document and disabling during image load',async()=>{
    const f=fixture(browser,{noRoot:true,noHead:true,title:'Cerberus Forum'}); await f.tick();
    f.mount(); assert.equal(f.doc.title,'Arizona Guard Forum');
    f.toggle(false); f.image.onload(); f.flush();
    assert.equal(f.doc.title,'Cerberus Forum');
    assert.equal(f.native.getAttribute('rel'),'shortcut icon');
    assert.equal(f.links.length,2);
  });
  test(browser+' preserves security text and leaves native icon on wrong logo',async()=>{
    const f=fixture(browser,{title:'Подтверждение безопасности · Cerberus Forum'});await f.tick();
    assert.equal(f.doc.title,'Подтверждение безопасности · Arizona Guard Forum');
    f.image.naturalWidth=512;f.image.naturalHeight=512;f.image.onload();
    assert.equal(f.native.getAttribute('rel'),'shortcut icon');
    assert.equal(f.links.length,2);
    f.doc.title='Custom title';f.flush();f.toggle(false);
    assert.equal(f.doc.title,'Custom title');
  });
}
test('Chromium CSS failure leaves native tab untouched',async()=>{
  const f=fixture('chromium',{stylesReady:false});await f.tick();
  assert.equal(f.doc.title,'Тема · Cerberus Forum'); assert.equal(f.imageCount,0);
});
