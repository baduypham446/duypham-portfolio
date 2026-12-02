// V4.2: measure the browser's actual wrapped glyphs; never split or replace text.
type Glyph = {left:number; right:number; center:number};
type Line = {glyphs:Glyph[]; center:number; top:number; height:number};
type Layout = {lines:Line[]; count:number};
const clamp = (n:number) => Math.max(0,Math.min(1,n));

function measure(element:HTMLElement):Layout|null {
 const box=element.getBoundingClientRect();
 if(box.width<=0||box.height<=0)return null;
 const lineHeight=parseFloat(getComputedStyle(element).lineHeight)||parseFloat(getComputedStyle(element).fontSize)*1.2;
 const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
 const range=document.createRange();
 const glyphs:Glyph[]=[];
 let node:Node|null;
 while((node=walker.nextNode())){
  const value=node.nodeValue||"";
  let offset=0;
  for(const char of Array.from(value)){
   const end=offset+char.length;
   if(!/\s/u.test(char)){
    range.setStart(node,offset);range.setEnd(node,end);
    const rect=range.getBoundingClientRect();
    if(rect.width>.01&&rect.height>.01)glyphs.push({left:rect.left-box.left,right:rect.right-box.left,center:(rect.top+rect.bottom)/2-box.top});
   }
   offset=end;
  }
 }
 const lines:Line[]=[];
 for(const glyph of glyphs){
  let line=lines.find(row=>Math.abs(row.center-glyph.center)<Math.max(2,lineHeight*.45));
  if(!line){line={glyphs:[],center:glyph.center,top:0,height:0};lines.push(line);}
  line.glyphs.push(glyph);
 }
 lines.sort((a,b)=>a.center-b.center);
 lines.forEach((row,i)=>{
  row.glyphs.sort((a,b)=>a.left-b.left);
  row.top=i===0?0:(lines[i-1].center+row.center)/2;
  const bottom=i===lines.length-1?box.height:(row.center+lines[i+1].center)/2;
  row.height=Math.max(0,bottom-row.top);
 });
 return lines.length?{lines,count:glyphs.length}:null;
}

export function createSequentialReveal(elements:HTMLElement[]){
 const layouts=new Map<HTMLElement,Layout>();
 const supported=CSS.supports("background-clip","text")||CSS.supports("-webkit-background-clip","text");
 let progress=0;
 const clear=(el:HTMLElement)=>{
  el.classList.remove("sequential-manifesto");
  el.style.removeProperty("background-image");
  el.style.removeProperty("background-size");
  el.style.removeProperty("background-position");
 };
 function paint(next:number){
  progress=clamp(next);
  for(const el of elements){
   const layout=layouts.get(el);
   if(!supported||!layout){clear(el);continue;}
   el.classList.add("sequential-manifesto");
   let remaining=progress*layout.count;
   const images:string[]=[],sizes:string[]=[],positions:string[]=[];
   for(const row of layout.lines){
    const count=row.glyphs.length;
    let image="linear-gradient(transparent,transparent)";
    if(remaining>=count){
     image="linear-gradient(#fff,#fff)";
    }else if(remaining>0){
     const i=Math.floor(remaining),fraction=remaining-i;
     const glyph=row.glyphs[i];
     // Previous glyphs are white; the current glyph fades as scroll advances.
     const left=Math.max(0,glyph.left);
     const right=Math.max(left,glyph.right);
     image="linear-gradient(to right,#fff 0px,#fff "+left+"px,rgba(255,255,255,"+fraction+") "+left+"px,rgba(255,255,255,"+fraction+") "+right+"px,transparent "+right+"px,transparent 100%)";
    }
    remaining-=count;
    images.push(image);sizes.push("100% "+row.height+"px");positions.push("0px "+row.top+"px");
   }
   el.style.backgroundImage=images.join(",");
   el.style.backgroundSize=sizes.join(",");
   el.style.backgroundPosition=positions.join(",");
  }
 }
 function refresh(){
  layouts.clear();
  if(supported)for(const el of elements){const layout=measure(el);if(layout)layouts.set(el,layout);}
  paint(progress);
 }
 function dispose(){elements.forEach(clear);layouts.clear();}
 return {paint,refresh,dispose};
}
