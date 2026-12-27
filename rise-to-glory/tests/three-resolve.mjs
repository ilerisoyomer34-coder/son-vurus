import { register } from 'node:module'; import { pathToFileURL } from 'node:url';
const u = new URL('../lib/three.module.js', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:${JSON.stringify(u)},shortCircuit:true}:n(s,c)}`));
