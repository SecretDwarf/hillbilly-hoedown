import test from 'node:test';
import assert from 'node:assert/strict';
import {homeClaimChoices,pendingHomeSquares} from '../dist/art-prototype/homestead/progress.mjs';
import {resolvePlotPreview} from '../dist/art-prototype/homestead/plot-preview.mjs';
import {homeTileEdges} from '../dist/art-prototype/homestead/walkway.mjs';

test('H10.02: hover takes precedence and the preview touches the selected outer edge',()=>{
 const choices=homeClaimChoices({henRound:'h',hayRound:'y',claims:['east']});
 const edges=homeTileEdges(['east']);
 const focus=resolvePlotPreview(choices,{focused:'west'});
 assert.equal(focus.left+focus.size,edges.left);
 const hover=resolvePlotPreview(choices,{hovered:'east',focused:'west'});
 assert.equal(hover.column,2);
 assert.equal(hover.left,edges.right);
 assert.deepEqual(resolvePlotPreview(choices,{hovered:'invalid',focused:'west'}),focus);
 assert.equal(resolvePlotPreview(choices),null);
});

test('H10.02: a preview never changes the ownership model or persists input state',()=>{
 const state=Object.freeze({henRound:'h',hayRound:null,claims:Object.freeze([])});
 const before=JSON.stringify(state);
 const choices=homeClaimChoices(state).map(Object.freeze);
 const input=Object.freeze({hovered:'west',focused:'east'});
 assert.equal(resolvePlotPreview(Object.freeze(choices),input).column,-1);
 assert.equal(resolvePlotPreview(choices,{focused:'east'}).column,1);
 assert.equal(JSON.stringify(state),before);
 assert.equal(pendingHomeSquares(state),1);
 assert.equal(resolvePlotPreview(homeClaimChoices({...state,claims:['west']}),input),null);
});
