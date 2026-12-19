const ns='http://www.w3.org/2000/svg';
function element(name,attributes={}){
 const el=document.createElementNS(ns,name);
 for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
 return el;
}
function rect(el,{left,top,right,bottom}){
 el.setAttribute('x',left);el.setAttribute('y',top);
 el.setAttribute('width',right-left);el.setAttribute('height',bottom-top);
}

// This top-down tool is a preview only. It never calls place or save.
export function makeFootprintPreview(builder){
 const section=document.createElement('section');
 section.id='builder-preview';
 section.innerHTML='<h3>Hen house footprint</h3><p>Move over the grid, tap it, or use the sliders. The dashed outline shows every cell it covers. Nothing is placed.</p><div class="preview-sliders"><label>East / west <input type="range" id="preview-x"></label><label>North / south <input type="range" id="preview-y"></label></div><p id="preview-coordinates" role="status"></p>';
 const {x,y,w,h,step}=builder.previewGrid,pad=1.5;
 const left=x-w/2,right=x+w/2,top=y-h/2,bottom=y+h/2;
 const svg=element('svg',{id:'builder-grid',viewBox:[left-pad,top-pad,w+2*pad,h+2*pad].join(' '),role:'img','aria-label':'Top-down ranch grid with a hen house footprint'});
 const grid=element('pattern',{id:'builder-grid-lines',width:step,height:step,patternUnits:'userSpaceOnUse'});
 grid.append(element('path',{d:'M '+step+' 0 H 0 V '+step,fill:'none',stroke:'#819174','stroke-width':.04}));
 const hatch=element('pattern',{id:'blocked-footprint-hatch',width:.25,height:.25,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'});
 hatch.append(element('rect',{width:.25,height:.25,fill:'#fbdfd1'}),element('path',{d:'M 0 0 V .25',stroke:'#943b2e','stroke-width':.14}));
 const defs=element('defs');defs.append(grid,hatch);
 const land=element('rect',{fill:'#dce5ce',stroke:'#61734e','stroke-width':.045});
 const gridLines=element('rect',{fill:'url(#builder-grid-lines)'});
 rect(land,{left,top,right,bottom});rect(gridLines,{left,top,right,bottom});
 const cells=element('rect',{id:'preview-cells',fill:'none',stroke:'#274835','stroke-width':.07,'stroke-dasharray':'.14 .09','pointer-events':'none'});
 const footprint=element('rect',{id:'preview-footprint',fill:'#467458','fill-opacity':.75,stroke:'#253e31','stroke-width':.055,'pointer-events':'none'});
 svg.append(defs,land,gridLines,footprint,cells);
 section.insertBefore(svg,section.querySelector('.preview-sliders'));
 const sliders=['x','y'].map(id=>section.querySelector('#preview-'+id));
 const status=section.querySelector('#preview-coordinates');
 function render(rawX,rawY){
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const p=builder.previewCoop(clamp(rawX,left,right),clamp(rawY,top,bottom));
  if(!p)return;
  sliders[0].value=p.x;sliders[1].value=p.y;
  rect(cells,p.cells);rect(footprint,p.footprint);
  const blocked=p.reason!==null;
  footprint.setAttribute('fill',blocked?'url(#blocked-footprint-hatch)':'#467458');
  footprint.setAttribute('fill-opacity',blocked?'1':'.75');
  footprint.setAttribute('stroke',blocked?'#943b2e':'#253e31');
  const message=(blocked?p.reason+'.':'Placement allowed here.')+' Preview center: '+p.x+', '+p.y+'.';
  if(status.textContent!==message)status.textContent=message;
 }
 sliders.forEach((control,i)=>{
  control.min=i===0?left:top;control.max=i===0?right:bottom;control.step=step;
  control.addEventListener('input',()=>render(...sliders.map(s=>Number(s.value))));
 });
 function fromPointer(event){
  const matrix=svg.getScreenCTM();
  if(!matrix)return;
  const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  render(point.x,point.y);
 }
 svg.addEventListener('click',fromPointer);
 svg.addEventListener('pointermove',event=>{if(event.pointerType!=='touch')fromPointer(event);});
 const coop=builder.layout.coop;
 render(coop?.x??0,coop?.y??0);
 return section;
}
