import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=readFileSync('kinkuma-christmas-0.2.html','utf8').split('<script type=module>')[1].split('</script>')[0]
const mock=`
const stub=()=>{},ctx=new Proxy({},{get:()=>()=>({addColorStop:stub})}),el=()=>({append:stub,remove:stub,style:{},getContext:()=>ctx,getBoundingClientRect:()=>({width:450,height:432,left:0,top:0})}),els={},document={body:{classList:{toggle:stub}},createElement:el,querySelector:el,getElementById:k=>els[k]??=el()},matchMedia=()=>({matches:true}),Image=class{decode(){}},cancelAnimationFrame=stub,requestAnimationFrame=stub,setInterval=stub,setTimeout=stub
`
const checks=`
const next=()=>$('next').onclick()
for(const steps of [[2,0,1,2,3],[6,0,2,4,4],[0,2,1,3,5,7]]){
 $('reset').onclick()
 for(let i=0;i<book[level].split;i++)next()
 assert.equal(mode,'play')
 $('hint').onclick();$('photo').onclick();$('photo').onclick()
 for(let k of steps){let {x,y}=targets.find(t=>t.k===k);cv.onclick({clientX:x,clientY:y})}
 assert(done)
 for(let i=pos,n=book[level].lines.length;i<n;i++)next()
}
assert.equal(level,3)
next();next();next();cv.onclick({clientX:222,clientY:366});next()
assert.equal($('msg').textContent,'……届きました。')
next();assert.equal(mode,'end');next();assert.equal(level,0)
console.log('3 puzzles, ending, replay OK')
`
new Function('assert',mock+code.replace('export const Ham','const Ham')+checks)(assert)
