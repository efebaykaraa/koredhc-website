import MarkdownIt from 'markdown-it';

const documents = import.meta.glob('../../kore-dhc-markdown/*/*.md', {
  query: '?raw', import: 'default'
});
const images = import.meta.glob('../../kore-dhc-markdown/**/*.{png,jpg,jpeg,webp,gif,avif}', {
  query: '?url', import: 'default', eager: true
});

const markdown = new MarkdownIt({ html: false, linkify: true });

// Resolve image paths from the Markdown file's own directory.
const renderImage = markdown.renderer.rules.image;
markdown.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const src = token.attrGet('src');
  if (!/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(src)) {
    const url = new URL(src, env.documentUrl);
    const asset = images[`../..${url.pathname}`];
    if (asset) token.attrSet('src', asset);
  }
  token.attrSet('loading', 'lazy');
  token.attrSet('decoding', 'async');
  return renderImage(tokens, index, options, env, renderer);
};

// Nest the document's headings below the reader's h2.
for (const rule of ['heading_open', 'heading_close']) {
  markdown.renderer.rules[rule] = (tokens, index, options, env, renderer) => {
    const token = tokens[index];
    token.tag = `h${Math.min(Number(token.tag[1]) + 2, 6)}`;
    return renderer.renderToken(tokens, index, options);
  };
}

export async function renderDocument(path) {
  const file = `/kore-dhc-markdown/${path}.md`;
  const load = documents[`../..${file}`];
  if (!load) throw new Error(`Markdown file not found: ${path}`);
  const documentUrl = new URL(file, 'https://markdown.invalid');
  return markdown.render(await load(), { documentUrl });
}
