const {parse,current}=require('./lib');const a=require('assert');
a.strictEqual(parse('10+20'),30);a.ok(Math.abs(parse('10||10')-5)<1e-12);a.ok(Math.abs(parse('(10+20)||30')-15)<1e-12);
a.ok(Math.abs(current(12,'4||4')-6)<1e-12);
for(const bad of['','10+','(10','10||','0','a'])a.throws(()=>parse(bad));
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
for(let i=0;i<300;i++){const x=1+Math.floor(rnd()*100),y=1+Math.floor(rnd()*100);
 a.ok(Math.abs(parse(x+'||'+y)-1/(1/x+1/y))<1e-9);a.strictEqual(parse(x+'+'+y),x+y);a.ok(parse(x+'||'+y)<Math.min(x,y))}
console.log('circuit tests passed')