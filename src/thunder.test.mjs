import {test} from 'node:test';import assert from 'node:assert/strict';
import {thunderCloth,recruitColumn} from './recruit-palette.ts';
import {getFormMenu} from './data/breathing.ts';
test('cloth palette preserves skin, alpha, uniform and recruit columns',()=>{const p=new Uint8ClampedArray([50,110,190,255,220,160,130,255,20,25,30,255,50,110,190,0]);thunderCloth(p);assert.ok(p[0]>p[1]&&p[1]>p[2]);assert.deepEqual([...p.slice(4)],[220,160,130,255,20,25,30,255,50,110,190,0]);assert.equal(recruitColumn('thunder','female'),1);assert.equal(recruitColumn('flame','male'),2);});
test('Thunder lists all seven forms with two starting grants through level thirty',()=>{const menu=getFormMenu('thunder',1);assert.equal(menu.length,7);assert.deepEqual(menu.map(f=>f.unlockLevel),[1,1,7,13,18,24,30]);assert.equal(menu.filter(f=>f.grantedOnStyleAcquisition).length,2);assert.equal(getFormMenu('sun',30).some(f=>f.levelEligible),false);});
