import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const ROOT_ORDER = ['about', 'experience', 'projects', 'education'];
const EXPERIENCE_ORDER = [
  'braze-support-engineer',
  'technical-support-consultant',
  'scrum-master-dev',
  'metro-sp'
];
const EDUCATION_ORDER = ['univesp', 'fatec-sp', 'instituto-proa'];
const PROJECTS_ORDER = ['prumo', 'second-brain', 'healthcheck'];

function sortEntries(entries, orderList = []) {
  return [...entries].sort((a, b) => {
    const aKey = a.replace(/\.md$/, '');
    const bKey = b.replace(/\.md$/, '');
    const aIdx = orderList.indexOf(aKey);
    const bIdx = orderList.indexOf(bKey);
    if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
    if (aIdx !== -1) return -1;
    if (bIdx !== -1) return 1;
    return a.localeCompare(b);
  });
}

function buildNode(dirPath, isRoot = false, parentPath = '~', category = 'about') {
  const nodeName = isRoot ? '~' : path.basename(dirPath);
  const nodePath = isRoot ? '~' : `${parentPath}/${nodeName}`;
  const node = {
    name: nodeName,
    path: nodePath,
    type: 'directory',
    children: {}
  };

  const rawItems = fs.readdirSync(dirPath);
  const orderList = isRoot
    ? ROOT_ORDER
    : nodeName === 'experience'
      ? EXPERIENCE_ORDER
      : nodeName === 'education'
        ? EDUCATION_ORDER
        : nodeName === 'projects'
          ? PROJECTS_ORDER
          : [];
  const items = sortEntries(rawItems, orderList);

  for (const item of items) {
    const itemPath = path.join(dirPath, item);
    const stat = fs.statSync(itemPath);

    if (stat.isDirectory()) {
      node.children[item] = buildNode(itemPath, false, nodePath, item);
    } else if (item.endsWith('.md')) {
      const fileContents = fs.readFileSync(itemPath, 'utf8');
      const { data, content } = matter(fileContents);
      const nameWithoutExt = item.replace(/\.md$/, '');

      node.children[nameWithoutExt] = {
        name: item,
        path: `${nodePath}/${item}`,
        category: isRoot ? 'about' : category,
        type: 'file',
        content: content.trim(),
        ...data
      };
    }
  }

  return node;
}

export function buildPortfolioTree(contentDir = path.join(process.cwd(), 'content')) {
  if (!fs.existsSync(contentDir)) {
    return {
      pt: { root: { name: '~', path: '~', type: 'directory', children: {} } },
      en: { root: { name: '~', path: '~', type: 'directory', children: {} } }
    };
  }

  const langs = fs.readdirSync(contentDir).filter(item => {
    return fs.statSync(path.join(contentDir, item)).isDirectory();
  });

  const tree = {};
  for (const lang of langs) {
    const langDir = path.join(contentDir, lang);
    tree[lang] = {
      root: buildNode(langDir, true)
    };
  }

  return tree;
}
