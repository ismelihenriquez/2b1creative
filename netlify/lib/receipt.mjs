import { createHmac } from 'node:crypto';

export function fingerprint(id,brief,key) {
  return createHmac('sha256',key).update('brief-v1:'+id+':'+JSON.stringify(brief)).digest('hex');
}
