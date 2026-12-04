import { parentPort, workerData } from 'node:worker_threads';
import { extractDocument } from './documents.mjs';

try {
  const text = await extractDocument(workerData.name, Buffer.from(workerData.bytes));
  parentPort.postMessage({ text });
} catch (error) {
  parentPort.postMessage({
    error: error.name === 'PasswordException'
      ? 'Use an unlocked PDF, a DOCX, or paste your résumé text.'
      : error.message
  });
}
