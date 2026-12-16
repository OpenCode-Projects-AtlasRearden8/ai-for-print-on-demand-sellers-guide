#!/usr/bin/env node
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const SITE_TITLE = 'Print on Demand Without the Panic';
export const COPYRIGHT_LINE = 'Copyright (c) 2026 Asdale Dynamics, LLC';

export const NAV = [
  { slug: 'index', label: 'Start here' },
  { slug: '01-ai-brainstorming', label: 'AI brainstorming' },
  { slug: '02-niche-research', label: 'Niche research' },
  { slug: '03-listing-copy', label: 'Listing copy' },
  { slug: '04-ip-caution', label: 'IP caution' },
  { slug: '05-mockup-checks', label: 'Mockup checks' },
  { slug: '06-weekly-workflow', label: 'Weekly workflow' },
  { slug: 'printables', label: 'Printables' },
];

const PAGE_DESCRIPTIONS = {
  index: 'A calm, plain-English beginner manual for Etsy, Amazon Merch on Demand, and Redbubble print-on-demand sellers: AI brainstorming, niche research, listing copy, IP caution, and mockup checks.',
  '01-ai-brainstorming': 'How to use AI chat assistants to brainstorm print-on-demand designs without copying, with copy-paste prompts and a thirty-minute session.',
  '02-niche-research': 'How to find and score a focused print-on-demand niche using free marketplace search bars, Google Trends, and a simple scorecard.',
  '03-listing-copy': 'How to write honest, human listing titles, descriptions, and tags for Etsy, Amazon Merch on Demand, and Redbubble.',
  '04-ip-caution': 'Plain-English copyright, trademark, and publicity-rights basics for print-on-demand sellers, plus a six-step Trademark-Verification Routine and a takedown checklist.',
  '05-mockup-checks': 'How to check print files, thumbnails, spelling, color, placement, and mockup honesty before uploading a print-on-demand design.',
  '06-weekly-workflow': 'A calm three-hour weekly workflow for print-on-demand sellers, including a low-energy version, folder structure, and a monthly reset.',
  printables: 'How to use the printable design planner, listing checklist, and trademark check log that come with the manual.',
};

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function rewriteHref(href, { docSlug, isIndex }) {
  if (/^(https?:|mailto:|tel:)/i.test(href) || href.startsWith('#')) {
    return href;
  }
  if (href.startsWith('../site/')) {
    const rest = href.slice('../site/'.length);
    return isIndex ? rest : `../${rest}`;
  }
  const [filePart, anchor] = href.split('#');
  if (filePart.endsWith('.md')) {
    const base = filePart.slice(0, -'.md'.length);
    let target;
    if (base === 'index' || base === './index') {
      target = isIndex ? 'index.html' : '../index.html';
    } else if (isIndex) {
      target = `guide/${base}.html`;
    } else {
      target = `${base}.html`;
    }
    return anchor ? `${target}#${anchor}` : target;
  }
  return href;
}

function formatEmphasis(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
}

function renderInline(text, linkCtx) {
  const codes = [];
  let value = text.replace(/`([^`]+)`/g, (_, code) => {
    codes.push(code);
    return `\u0000${codes.length - 1}\u0000`;
  });
  value = escapeHtml(value);
  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const target = rewriteHref(href, linkCtx);
    return `<a href="${escapeHtml(target)}">${formatEmphasis(escapeHtml(label))}</a>`;
  });
  value = formatEmphasis(value);
  value = value.replace(/\u0000(\d+)\u0000/g, (_, index) => `<code>${escapeHtml(codes[Number(index)])}</code>`);
  return value;
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableStart(lines, index) {
  const line = lines[index];
  const next = lines[index + 1];
  return (
    typeof line === 'string' &&
    line.trim().startsWith('|') &&
    typeof next === 'string' &&
    /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(next) &&
    next.includes('-')
  );
}

function isBlockStart(lines, index) {
  const line = lines[index];
  const trimmed = line.trim();
  return (
    trimmed === '' ||
    /^#{1,6}\s+/.test(trimmed) ||
    trimmed.startsWith('```') ||
    trimmed === '---' ||
    trimmed.startsWith('>') ||
    /^([-*]|\d+\.)\s+/.test(trimmed) ||
    isTableStart(lines, index)
  );
}

export function renderMarkdown(markdown, linkCtx, state = { anchors: new Map() }) {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;

  const uniqueId = (text) => {
    const base = slugify(text) || 'section';
    const count = state.anchors.get(base) || 0;
    state.anchors.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === '') {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = uniqueId(text);
      out.push(`<h${level} id="${id}">${renderInline(text, linkCtx)}</h${level}>`);
      i += 1;
      continue;
    }

    if (trimmed === '---') {
      out.push('<hr>');
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quote = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quote.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>${renderMarkdown(quote.join('\n'), linkCtx, state)}</blockquote>`);
      continue;
    }

    if (isTableStart(lines, i)) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const headHtml = headers.map((cell) => `<th scope="col">${renderInline(cell, linkCtx)}</th>`).join('');
      const bodyHtml = rows
        .map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell, linkCtx)}</td>`).join('')}</tr>`)
        .join('\n');
      out.push(`<div class="table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`);
      continue;
    }

    const listMatch = /^([-*]|\d+\.)\s+/.exec(trimmed);
    if (listMatch) {
      const ordered = /\d+\./.test(listMatch[1]);
      const items = [];
      let hasCheckbox = false;
      while (i < lines.length) {
        const current = lines[i].trim();
        const match = ordered ? /^\d+\.\s+(.*)$/.exec(current) : /^[-*]\s+(.*)$/.exec(current);
        if (!match) break;
        let content = match[1];
        const box = /^\[([ xX])\]\s+(.*)$/.exec(content);
        if (box) {
          hasCheckbox = true;
          const mark = box[1].toLowerCase() === 'x' ? '☑' : '☐';
          items.push(`<li class="check"><span class="box" aria-hidden="true">${mark}</span><span>${renderInline(box[2], linkCtx)}</span></li>`);
        } else {
          items.push(`<li>${renderInline(content, linkCtx)}</li>`);
        }
        i += 1;
      }
      const tag = ordered ? 'ol' : 'ul';
      const cls = hasCheckbox ? ' class="checklist"' : '';
      out.push(`<${tag}${cls}>\n${items.join('\n')}\n</${tag}>`);
      continue;
    }

    const paragraph = [];
    while (i < lines.length && !isBlockStart(lines, i)) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    out.push(`<p>${renderInline(paragraph.join(' '), linkCtx)}</p>`);
  }

  return out.join('\n');
}

function pageTemplate({ title, description, body, prefix, activeSlug, isIndex }) {
  const navLinks = NAV.map((item) => {
    let href;
    if (item.slug === 'index') {
      href = isIndex ? 'index.html' : '../index.html';
    } else {
      href = isIndex ? `guide/${item.slug}.html` : `${item.slug}.html`;
    }
    const active = item.slug === activeSlug ? ' aria-current="page" class="active"' : '';
    return `<a href="${href}"${active}>${escapeHtml(item.label)}</a>`;
  }).join('\n        ');

  const printableLinks = [
    ['Design Planner', 'design-planner.html'],
    ['Listing Checklist', 'listing-checklist.html'],
    ['Trademark Check Log', 'trademark-check-log.html'],
  ]
    .map(([label, file]) => `<a href="${isIndex ? '' : '../'}printables/${file}">${label}</a>`)
    .join('\n        ');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} · ${escapeHtml(SITE_TITLE)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="stylesheet" href="${prefix}assets/style.css">
</head>
<body>
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="${isIndex ? 'index.html' : '../index.html'}">
        <span class="brand-mark" aria-hidden="true">POD</span>
        <span class="brand-text">${escapeHtml(SITE_TITLE)}</span>
      </a>
      <nav class="site-nav" aria-label="Manual chapters">
        ${navLinks}
      </nav>
    </div>
  </header>
  <main id="content" class="wrap prose">
${body}
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div>
        <p class="footer-title">${escapeHtml(SITE_TITLE)}</p>
        <p>${escapeHtml(COPYRIGHT_LINE)} · Licensed under the <a href="${isIndex ? '' : '../'}../LICENSE">MIT License</a>.</p>
        <p class="footer-note">General education, not legal, tax, or financial advice. Platform rules and fees change; always check the current official help pages.</p>
      </div>
      <div class="footer-links">
        <p class="footer-title">Printables</p>
        ${printableLinks}
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

export async function build({ root = ROOT, outDir = path.join(root, 'site') } = {}) {
  const docsDir = path.join(root, 'docs');
  const entries = (await readdir(docsDir)).filter((name) => name.endsWith('.md')).sort();
  const slugs = entries.map((name) => name.slice(0, -'.md'.length));
  const guideDir = path.join(outDir, 'guide');

  await rm(guideDir, { recursive: true, force: true });
  await mkdir(guideDir, { recursive: true });

  const built = [];
  for (const slug of slugs) {
    const markdown = await readFile(path.join(docsDir, `${slug}.md`), 'utf8');
    const isIndex = slug === 'index';
    const linkCtx = { docSlug: slug, isIndex };
    const body = renderMarkdown(markdown, linkCtx);
    const titleMatch = /^#\s+(.+)$/m.exec(markdown);
    const title = titleMatch ? titleMatch[1].replace(/\*/g, '').trim() : slug;
    const description = PAGE_DESCRIPTIONS[slug] || `${title} — part of ${SITE_TITLE}.`;
    const prefix = isIndex ? '' : '../';
    const html = pageTemplate({ title, description, body, prefix, activeSlug: slug, isIndex });
    const target = isIndex ? path.join(outDir, 'index.html') : path.join(guideDir, `${slug}.html`);
    await writeFile(target, html, 'utf8');
    built.push({ slug, target: path.relative(outDir, target), words: countWords(markdown) });
  }

  return { outDir, built };
}

export function countWords(markdown) {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, ' ');
  const withoutUrls = withoutCode.replace(/\]\([^)]+\)/g, ']');
  const plain = withoutUrls
    .replace(/^[#>*\-|\s]+/gm, ' ')
    .replace(/[*_`|#>]/g, ' ');
  return plain.split(/\s+/).filter((token) => /[A-Za-z0-9]/.test(token)).length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { built, outDir } = await build();
  const totalWords = built.reduce((sum, page) => sum + page.words, 0);
  console.log(`Built ${built.length} pages into ${path.relative(ROOT, outDir)}/ (${totalWords} words).`);
  for (const page of built) {
    console.log(`  ${page.target} (${page.words} words)`);
  }
}
