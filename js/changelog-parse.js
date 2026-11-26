/* Pure parser for CHANGELOG.md, with no DOM access, so bun test can import it.
   Returns [{ version, date, blocks }], where a block is a heading, paragraph,
   list or image. Only the markdown the changelog uses is understood. */
export function parseChangelog(text) {
  const entries = [];
  let entry = null;
  let para = null;
  let list = null;

  const end = () => { para = null; list = null; };

  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const release = line.match(/^## +(\S+)(?: +[-–] +(.+))?$/);
    if (release) {
      end();
      entry = { version: release[1].replace(/^v/, ''), date: release[2] ?? null, blocks: [] };
      entries.push(entry);
      continue;
    }
    if (!entry) continue;
    if (!line.trim()) { end(); continue; }

    const heading = line.match(/^#{3,6} +(.+)$/);
    if (heading) { end(); entry.blocks.push({ type: 'heading', text: heading[1] }); continue; }

    const image = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (image) { end(); entry.blocks.push({ type: 'image', alt: image[1], src: image[2] }); continue; }

    const item = line.match(/^[-*] +(.+)$/);
    if (item) {
      para = null;
      if (!list) { list = { type: 'list', items: [] }; entry.blocks.push(list); }
      list.items.push(item[1]);
      continue;
    }
    // A wrapped line continues the open list item or paragraph.
    if (list && /^\s+\S/.test(raw)) { list.items[list.items.length - 1] += ` ${line.trim()}`; continue; }
    if (para) { para.text += ` ${line.trim()}`; continue; }
    list = null;
    para = { type: 'paragraph', text: line.trim() };
    entry.blocks.push(para);
  }
  return entries;
}
