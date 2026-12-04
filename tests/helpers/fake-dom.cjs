// DOM mínimo para testar interface no Node: só o que os módulos usam.
class FakeEl {
  constructor(doc, tag) {
    this.ownerDocument = doc; this.tagName = tag.toUpperCase();
    this.children = []; this.parent = null; this.attrs = {}; this.listeners = {};
    this.className = ''; this.textContent = ''; this.value = ''; this.hidden = false;
  }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'value') this.value = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  removeAttribute(k) { delete this.attrs[k]; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  append(...cs) { cs.forEach(c => this.appendChild(c)); }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); }
  fire(type) { (this.listeners[type] || []).forEach(fn => fn({ type, target: this })); }
  find(cls) {
    if (this.className.split(' ').includes(cls)) return this;
    for (const c of this.children) { const r = c.find(cls); if (r) return r; }
    return null;
  }
}
function makeDoc() {
  const frames = new Map();
  let nextId = 1;
  const win = {
    requestAnimationFrame(fn) { const id = nextId++; frames.set(id, fn); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
    /** Roda os quadros pendentes no instante `now` (ms). */
    flush(now) { const fns = [...frames.values()]; frames.clear(); fns.forEach(fn => fn(now)); },
    pending: () => frames.size
  };
  const doc = { defaultView: win, listeners: {} };
  doc.createElement = tag => new FakeEl(doc, tag);
  doc.addEventListener = FakeEl.prototype.addEventListener;
  doc.removeEventListener = FakeEl.prototype.removeEventListener;
  doc.body = new FakeEl(doc, 'body');
  return doc;
}

module.exports = { FakeEl, makeDoc };
