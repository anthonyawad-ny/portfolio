// Verifies the puzzle presets: solvable, optimal length, and path validity.
const { solve, manhattan, PRESETS, GOAL } = require('../site/puzzle.js');
// Independent BFS for ground truth optimal length.
function bfs(s){const k=b=>b.join(''),g=k(GOAL),seen=new Set([k(s)]);let q=[s],d=0;
 while(q.length){const n=[];for(const b of q){if(k(b)===g)return d;const z=b.indexOf(0),r=z/3|0,c=z%3;
 for(const[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]]){const R=r+dr,C=c+dc;if(R<0||R>2||C<0||C>2)continue;const x=b.slice();x[z]=x[R*3+C];x[R*3+C]=0;if(!seen.has(k(x))){seen.add(k(x));n.push(x)}}}q=n;d++}return -1}
const want = process.argv[2] ? null : { classic: 2, medium: 8, hard: 20 };
let ok = true;
for (const [name, b] of Object.entries(PRESETS)) {
  const r = solve(b), opt = bfs(b), len = r.path.length - 1;
  for (let i = 1; i < r.path.length; i++) { // each step moves exactly one tile into the blank
    const diff = r.path[i].map((v, j) => v !== r.path[i-1][j]).filter(Boolean).length;
    if (diff !== 2) ok = false;
  }
  const good = len === opt && (!want || want[name] === len);
  if (!good) ok = false;
  console.log(`${name}: [${b}] A*=${len} BFS=${opt} h0=${manhattan(b)} expanded=${r.expanded} ${good ? 'OK' : 'MISMATCH'}`);
}
process.exit(ok ? 0 : 1);
