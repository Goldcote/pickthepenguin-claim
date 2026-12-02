#!/usr/bin/env node
// Check a pickthepenguin.com page's proof yourself, from public Ethereum data, without trusting us:
//
//   npx github:Goldcote/pickthepenguin-claim#v1.3.0 1234
//   npx github:Goldcote/pickthepenguin-claim#v1.3.0 lil-1234
//   npx github:Goldcote/pickthepenguin-claim#v1.3.0 merlin.pickthepenguin.com --rpc https://your-own-node.example
//
// It reads the page's proof (/proof.json), checks the signed message word for word and its signature (or the transfer
// to goldcote.eth), then reads who holds the penguin today. It only reads: no wallet, no key, nothing sent. It fetches
// the address you give it, and follows its redirects: run it yourself, never as a service for addresses others send.
//
// It ends with 0 when the proof holds and its wallet still holds the penguin (or acts for its holder), 4 when the proof
// held but another wallet holds the penguin today, 1 when the proof doesn't hold, 2 when it was given nothing to check
// and 3 when Ethereum couldn't be read.

import { checkProof } from '../src/check.js';
import { nodeRpc, PUBLIC_NODES } from '../src/chain.js';
import { COLLECTIONS } from '../src/collections.js';
import { VERSION } from '../src/version.js';

const args = process.argv.slice(2);
const at = args.indexOf('--rpc');
const nodes = at >= 0 && args[at + 1] ? [args[at + 1]] : PUBLIC_NODES;
const target = args.find((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1));
if (!target || args.includes('--help')) {
  console.log(`Check a pickthepenguin.com page’s proof yourself:\n  npx github:Goldcote/pickthepenguin-claim#v${VERSION} <penguin number, lil-<number> for a Lil Pudgy, or page address> [--rpc <your Ethereum node>]`);
  process.exit(args.includes('--help') ? 0 : 2);
}
try {
  const r = await checkProof(target, { rpc: nodeRpc(nodes) });
  console.log(r.lines.join('\n'));
  if (Object.values(COLLECTIONS).some((c) => r.lines[0]?.startsWith(`${c.name} #`))) console.log(`(Ethereum read through ${nodes.join(' or ')}; checked with pickthepenguin-claim ${VERSION})`);
  process.exit(!r.ok ? 1 : r.held === 'now' ? 0 : 4);
} catch (e) {
  console.log(`Ethereum could not be read (${e?.message ?? e}). Try again, or give your own node with --rpc.`);
  process.exit(3);
}
