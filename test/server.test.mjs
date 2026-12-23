import assert from 'node:assert';
import { buildPayload, extractTranscript } from '../server.mjs';
assert.deepEqual(buildPayload('file_abc'), { model: 'iris.5.view', input: { file_id: 'file_abc' }, response_format: 'json' });
const regions = extractTranscript({ result: { text: 'Hello everyone', duration: 2.1, segments: [{ start: 0.2, end: 2.1, text: 'Hello everyone' }] } });
assert.equal(regions[0].text, 'Hello everyone'); assert.equal(regions[0].start, 0.2);
assert.deepEqual(extractTranscript({ result: { text: 'Hi', duration: 1 } }), [{ text: 'Hi', start: 0, end: 1, confidence: null }]);
assert.throws(() => buildPayload(''));
console.log('OK 4 tests');
