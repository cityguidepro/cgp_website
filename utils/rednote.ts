// SyncPublication reserves these publisher domains, including a collision suffix.
export function redNoteId(domain?: string) {
  return /^xhs-([a-f0-9]{24})(?:-[a-z0-9]{6})?$/i.exec(domain || '')?.[1];
}

export function cleanTopics(text: string) {
  return text.replace(/[#＃]([^#＃\n]{1,100}?)\[(?:话题|話題)\][#＃]/g, '#$1');
}

export function noteText(content: string[]) {
  const tags = new Set<string>();
  let source = '';
  const paragraphs: string[] = [];
  for (const line of content) {
    const match =
      /^(.+?)\s*·\s*(https:\/\/(?:www\.)?(?:xiaohongshu|rednote)\.com\/explore\/[a-f0-9]{24})\s*$/i.exec(
        line,
      );
    if (match && line === content[content.length - 1]) {
      source = match[2];
      continue;
    }
    const rest = line
      .replace(/[#＃]([^#＃\n]{1,100}?)\[(?:话题|話題)\][#＃]/g, '')
      .trim();
    if (!rest) {
      for (const m of Array.from(
        line.matchAll(/[#＃]([^#＃\n]{1,100}?)\[(?:话题|話題)\][#＃]/g),
      ))
        tags.add(m[1].trim());
    } else paragraphs.push(cleanTopics(line));
  }
  return { paragraphs, tags: Array.from(tags), source };
}
