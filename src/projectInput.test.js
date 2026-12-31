import assert from 'node:assert/strict';
import { test } from 'node:test';
import {observeProjectInput} from './projectInput.js';

test('pointer close/focus restoration stays quiet; keyboard navigation reinstates focus indicators',()=>{
 const doc=new EventTarget(); const site={dataset:{}}; const cleanup=observeProjectInput(site,doc);
 const key=k=>doc.dispatchEvent(Object.assign(new Event('keydown'),{key:k}));
 key('Tab'); assert.equal(site.dataset.projectInput,'keyboard');
 doc.dispatchEvent(new Event('pointerdown')); assert.equal(site.dataset.projectInput,'pointer');
 key('Escape'); assert.equal(site.dataset.projectInput,'pointer'); // pointer-open escape shouldn't create a stale ring
 key('Tab'); assert.equal(site.dataset.projectInput,'keyboard');
 key('Escape'); assert.equal(site.dataset.projectInput,'keyboard');
 doc.dispatchEvent(new Event('pointerdown')); assert.equal(site.dataset.projectInput,'pointer');
 key('Enter'); assert.equal(site.dataset.projectInput,'keyboard');
 cleanup(); assert.equal(site.dataset.projectInput,undefined);
 doc.dispatchEvent(new Event('pointerdown')); assert.equal(site.dataset.projectInput,undefined);
});
