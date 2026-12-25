import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parseSync } from "vite";

const SRC = join(import.meta.dirname, "..");
const ICON_CLASS = "material-symbols-outlined";
// The component that turns `name` into a glyph; its callers are read instead.
const ICON_COMPONENT = "components/practice/Icon.jsx";

export function sourceFiles() {
  return readdirSync(SRC, { recursive: true })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => /\.jsx?$/.test(file) && !/\.test\.|^test\/|^test-setup/.test(file))
    .map((file) => ({ file, code: readFileSync(join(SRC, file), "utf8") }));
}

function parse({ file, code }) {
  const { program, errors } = parseSync(relative(SRC, join(SRC, file)), code);
  if (errors.length) throw new Error(`${file}: ${errors[0].message}`);
  const nodes = [];
  const walk = (node, parent) => {
    if (Array.isArray(node)) return node.forEach((child) => walk(child, parent));
    if (!node || typeof node.type !== "string") return;
    nodes.push([node, parent]);
    for (const [key, value] of Object.entries(node)) {
      if (value && typeof value === "object" && key !== "parent") walk(value, node);
    }
  };
  walk(program, null);
  const declared = new Map(
    nodes.filter(([n]) => n.type === "VariableDeclarator" && n.id.type === "Identifier").map(([n]) => [n.id.name, n.init]),
  );
  return { file, code, nodes, declared, line: (node) => `${file}:${code.slice(0, node.start).split("\n").length}` };
}

const attribute = (el, name) => el.openingElement.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === name);
const tagName = (el) => el.openingElement.name.name;
const keyName = (prop) => prop.key?.name ?? prop.key?.value;

function isIcon(node, { code }) {
  if (node.type !== "JSXElement") return false;
  if (tagName(node) === "Icon") return true;
  const cls = attribute(node, "className")?.value;
  return Boolean(cls) && code.slice(cls.start, cls.end).includes(ICON_CLASS);
}

/** The nodes that can supply an icon's name: `name` on <Icon>, else its children. */
function nameNodes(el) {
  if (tagName(el) === "Icon") return [attribute(el, "name")?.value ?? el];
  return el.children.filter((c) => c.type !== "JSXText" || c.value.trim());
}

/**
 * Reads the names an expression can produce. Literals go to `found`, a variable
 * or property goes to `keys` (its values are then collected across the source),
 * and anything this cannot follow goes to `unresolved` so the test fails loudly.
 */
function readName(node, source, out) {
  const next = (child) => readName(child, source, out);
  const add = (name) => out.found.set(name, source.line(node));
  switch (node?.type) {
    case "JSXText": return add(node.value.trim());
    case "JSXExpressionContainer": return next(node.expression);
    case "ConditionalExpression": next(node.consequent); return next(node.alternate);
    case "LogicalExpression": if (node.operator !== "&&") next(node.left); return next(node.right);
    case "Identifier": if (node.name !== "undefined") out.keys.add(node.name); return;
    case "ChainExpression": return next(node.expression);
    case "MemberExpression": {
      if (!node.computed) return out.keys.add(node.property.name);
      const table = source.declared.get(node.object.name);
      if (table?.type === "ObjectExpression") return table.properties.forEach((p) => next(p.value));
      break;
    }
    case "Literal":
      if (typeof node.value === "string") return add(node.value);
      if (node.value === null || typeof node.value === "boolean") return;
  }
  out.unresolved.push(`${source.line(node)} ${source.code.slice(node.start, node.end)}`);
}

/** `for (const [a, icon] of rows)` and `rows.map(([a, icon]) => ...)`: read that column. */
function readColumn(pattern, parent, grand, key, source, out) {
  const column = pattern.elements.findIndex((el) => el?.type === "Identifier" && el.name === key);
  if (column < 0) return;
  let rows = grand?.type === "ForOfStatement" ? grand.right : parent.type === "ArrowFunctionExpression" && grand?.callee?.object;
  if (rows?.type === "Identifier") rows = source.declared.get(rows.name);
  if (rows?.type !== "ArrayExpression") {
    out.unresolved.push(`${source.line(pattern)} ${key} in ${source.code.slice(pattern.start, pattern.end)}`);
    return;
  }
  rows.elements.forEach((row) => readName(row.elements?.[column] ?? row, source, out));
}

function readKey(key, source, out) {
  const parentOf = new Map(source.nodes);
  for (const [node, parent] of source.nodes) {
    if (node.type === "Property" && parent.type === "ObjectExpression" && keyName(node) === key) readName(node.value, source, out);
    else if (node.type === "JSXAttribute" && node.name.name === key && node.value) readName(node.value, source, out);
    else if (node.type === "AssignmentPattern" && node.left.name === key) readName(node.right, source, out);
    else if (node.type === "VariableDeclarator" && node.id.name === key && node.init) readName(node.init, source, out);
    else if (node.type === "ArrayPattern") {
      const owner = parent.type === "VariableDeclarator" ? parentOf.get(parentOf.get(parent)) : parentOf.get(parent);
      readColumn(node, parent, owner, key, source, out);
    }
  }
}

/** Every icon name the source can render: { found: Map(name -> where), unresolved }. */
export function collectIconNames(files = sourceFiles()) {
  const sources = files.filter(({ file }) => file !== ICON_COMPONENT).map(parse);
  const out = { found: new Map(), keys: new Set(), unresolved: [] };
  for (const source of sources) {
    for (const [node] of source.nodes) {
      if (isIcon(node, source)) nameNodes(node).forEach((n) => readName(n, source, out));
    }
  }
  // A Set visits keys added while it is being read, so aliases are followed too.
  for (const key of out.keys) sources.forEach((source) => readKey(key, source, out));
  return { found: out.found, unresolved: [...new Set(out.unresolved)] };
}

function hasText(node, source) {
  if (node.type === "JSXText") return Boolean(node.value.trim());
  if (isIcon(node, source)) return false;
  if (node.type === "JSXElement") return node.children.length === 0 ? /^[A-Z]/.test(tagName(node) ?? "") : node.children.some((c) => hasText(c, source));
  if (node.type === "JSXFragment") return node.children.some((c) => hasText(c, source));
  if (node.type === "JSXExpressionContainer") return hasText(node.expression, source);
  if (node.type === "ConditionalExpression") return hasText(node.consequent, source) || hasText(node.alternate, source);
  if (node.type === "LogicalExpression") return hasText(node.right, source);
  return node.type !== "JSXEmptyExpression";
}

/** Icons a screen reader would spell out, and icon-only controls with no name. */
export function iconA11yProblems(files = sourceFiles()) {
  const exposed = [];
  const unlabelled = [];
  for (const source of files.map(parse)) {
    for (const [node] of source.nodes) {
      if (node.type !== "JSXElement") continue;
      if (isIcon(node, source) && tagName(node) !== "Icon" && attribute(node, "aria-hidden")?.value?.value !== "true") {
        exposed.push(source.line(node));
      }
      const control = ["button", "a", "Link", "NavLink"].includes(tagName(node));
      const iconInside = source.nodes.some(([n]) => n.start > node.start && n.end < node.end && isIcon(n, source));
      const labelled = attribute(node, "aria-label") || attribute(node, "aria-labelledby");
      if (control && iconInside && !labelled && !node.children.some((c) => hasText(c, source))) unlabelled.push(source.line(node));
    }
  }
  return { exposed, unlabelled };
}
