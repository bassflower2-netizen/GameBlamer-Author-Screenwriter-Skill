// Node.js, no dependencies. Structured fixture, NOT a screenplay parser.
const fixture=[
  {
    "scene": "S01",
    "pre": {
      "ring": "f19",
      "glove": "f12",
      "key": "Rolf",
      "door": "closed",
      "buzz": "on",
      "audienceRing": false,
      "frankaRing": false
    },
    "post": {
      "ring": "Rolf",
      "glove": "cart",
      "key": "Rolf",
      "door": "closed",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": false
    },
    "events": [
      "take-ring",
      "move-glove"
    ],
    "knows": []
  },
  {
    "scene": "S02",
    "pre": {
      "ring": "Rolf",
      "glove": "cart",
      "key": "Rolf",
      "door": "closed",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": false
    },
    "post": {
      "ring": "Rolf",
      "glove": "cart",
      "key": "Rolf",
      "door": "closed",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": false
    },
    "events": [
      "bell-first",
      "light-off-on",
      "try-door"
    ],
    "knows": []
  },
  {
    "scene": "S03",
    "pre": {
      "ring": "Rolf",
      "glove": "cart",
      "key": "Rolf",
      "door": "closed",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": false
    },
    "post": {
      "ring": "Rolf",
      "glove": "f12",
      "key": "Rolf",
      "door": "closed",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": false
    },
    "events": [
      "return-glove",
      "partial-door"
    ],
    "knows": []
  },
  {
    "scene": "S04",
    "pre": {
      "ring": "Rolf",
      "glove": "f12",
      "key": "Rolf",
      "door": "closed",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": false
    },
    "post": {
      "ring": "Rolf",
      "glove": "f12",
      "key": "counter",
      "door": "closed",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": false
    },
    "events": [
      "put-key"
    ],
    "knows": []
  },
  {
    "scene": "S05",
    "pre": {
      "ring": "Rolf",
      "glove": "f12",
      "key": "counter",
      "door": "closed",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": false
    },
    "post": {
      "ring": "f19",
      "glove": "f12",
      "key": "counter",
      "door": "open",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": true
    },
    "events": [
      "return-ring",
      "bell-final",
      "open-door"
    ],
    "knows": [
      "franka-sees-ring"
    ]
  },
  {
    "scene": "S06",
    "pre": {
      "ring": "f19",
      "glove": "f12",
      "key": "counter",
      "door": "open",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": true
    },
    "post": {
      "ring": "f19",
      "glove": "f12",
      "key": "Rolf",
      "door": "open",
      "buzz": "on",
      "audienceRing": true,
      "frankaRing": true
    },
    "events": [
      "pick-key",
      "leave"
    ],
    "knows": []
  }
];
function validate(rows){const errors=[],seen=new Set();for(let i=0;i<rows.length;i++){const x=rows[i];if(i)for(const k of Object.keys(x.pre))if(x.pre[k]!==rows[i-1].post[k])errors.push("boundary:"+x.scene+":"+k);for(const e of x.events){if(seen.has(e))errors.push("duplicate:"+e);seen.add(e)}if(x.post.frankaRing&&!x.pre.frankaRing&&!x.knows.includes("franka-sees-ring"))errors.push("knowledge:"+x.scene);if(x.post.door==="open"&&(x.post.ring!=="f19"||x.post.glove!=="f12"))errors.push("door:"+x.scene);if(x.post.ring!==x.pre.ring&&!x.events.some(e=>e==="take-ring"||e==="return-ring"))errors.push("ring:"+x.scene);if(x.post.key!==x.pre.key&&!x.events.some(e=>e==="put-key"||e==="pick-key"))errors.push("key:"+x.scene);}return errors;}
const copy=()=>JSON.parse(JSON.stringify(fixture));
const variants=[["baseline",x=>{},false],
["boundary",x=>x[3].pre.ring="f19",true],
["duplicate",x=>x[4].events.push("return-glove"),true],
["knowledge",x=>x[4].knows=[],true],
["door",x=>{x[4].post.ring="Rolf";x[5].pre.ring="Rolf"},true],
["key",x=>x[5].events=x[5].events.filter(e=>e!=="pick-key"),true]];
const results=variants.map(([name,mutate,expected])=>{const x=copy();mutate(x);const errors=validate(x);return {name,errors,pass:(errors.length>0)===expected}});
console.log(JSON.stringify(results,null,2));
if(results.some(x=>!x.pass))process.exitCode=1;
