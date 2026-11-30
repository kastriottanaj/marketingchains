// Turns an admin password into the ADMIN_PASSWORD_HASH value for .env.
// The password is read from standard input and never printed or stored.
//
//   Locally:     node deploy/hash-password.mjs
//   On the server, use deploy/set-admin-password.sh, which runs this for you.
//
// Format: scrypt.<N>.<r>.<p>.<salt>.<key> (base64url), checked by
// src/lib/admin-auth.ts. No "$" characters, so .env needs no quoting.
import { randomBytes, scrypt } from 'node:crypto';
import { createInterface } from 'node:readline';

const N = 16384;
const r = 8;
const p = 1;

const read = async () => {
  if (process.stdin.isTTY) {
    // Typed by hand: hide the characters.
    process.stdout.write('Admin password (at least 12 characters): ');
    process.stdin.setRawMode(true);
    let value = '';
    for await (const chunk of process.stdin) {
      for (const char of chunk.toString('utf8')) {
        if (char === '\r' || char === '\n') {
          process.stdin.setRawMode(false);
          process.stdout.write('\n');
          return value;
        }
        if (char === '\u0003') process.exit(130);
        value = char === '\u007f' ? value.slice(0, -1) : value + char;
      }
    }
  }
  const lines = createInterface({ input: process.stdin });
  for await (const line of lines) return line;
  return '';
};

const password = await read();
if (password.length < 12) {
  console.error('The password must be at least 12 characters.');
  process.exit(1);
}
const salt = randomBytes(16);
const key = await new Promise((resolve, reject) =>
  scrypt(password, salt, 32, { N, r, p }, (error, derived) => (error ? reject(error) : resolve(derived))),
);
console.log(`scrypt.${N}.${r}.${p}.${salt.toString('base64url')}.${key.toString('base64url')}`);
