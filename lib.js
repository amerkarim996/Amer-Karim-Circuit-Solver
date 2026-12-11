// Amer Karim Circuit Solver: equivalent resistance of series/parallel expressions, e.g. "(10+20)||30"
function parse(s){let p=0;s=s.replace(/\s+/g,'');
 function num(){const m=/^\d+(\.\d+)?/.exec(s.slice(p));if(!m)throw new Error('expected number at '+p);p+=m[0].length;const v=parseFloat(m[0]);if(v<=0)throw new Error('resistance must be positive');return v}
 function atom(){if(s[p]==='('){p++;const v=par();if(s[p]!==')')throw new Error('missing )');p++;return v}return num()}
 function ser(){let v=atom();while(s[p]==='+'){p++;v+=atom()}return v}
 function par(){let v=ser();while(s.slice(p,p+2)==='||'){p+=2;const w=ser();v=v*w/(v+w)}return v}
 const r=par();if(p!==s.length)throw new Error('unexpected '+s[p]);return r}
function current(V,expr){return V/parse(expr)}
if(typeof module!=='undefined')module.exports={parse,current};