// Optional editorial maintenance: refresh the accessible HTML/file-URL fallback from authoritative JSON.
// The hosted website reads JSON directly and never requires a build step.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const order = ['biography', 'education', 'technical-skills', 'experience', 'resume', 'interests', 'community', 'achievements'];
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const sections = order.map(name => {
  const content = JSON.parse(fs.readFileSync(path.join(root, 'content', name + '.json'), 'utf8'));
  return `<section id="${escape(content.id)}" aria-labelledby="${escape(content.id)}-heading"><h2 id="${escape(content.id)}-heading">${escape(content.title)}</h2>${content.html}</section>`;
}).join('\n');
const file = path.join(root, 'street.html');
const html = fs.readFileSync(file, 'utf8').replace(/<!-- PROFILE_CONTENT_START -->[\s\S]*?<!-- PROFILE_CONTENT_END -->/, () => `<!-- PROFILE_CONTENT_START -->\n${sections}\n<!-- PROFILE_CONTENT_END -->`);
fs.writeFileSync(file, html);
console.log('Published content fallback refreshed from content/*.json.');
