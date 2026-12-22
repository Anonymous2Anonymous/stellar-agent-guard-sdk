#!/usr/bin/env node
/**
 * API documentation build (npm run docs:api).
 *
 * Builds the HTML API reference from the entry points in `typedoc.json` into
 * `docs/generated/api/` (git-ignored and kept out of the published package).
 * The same configuration enables documentation validation with
 * `treatWarningsAsErrors`, so an exported symbol without a JSDoc comment fails
 * the run instead of rendering an empty page.
 *
 * Usage:
 *   npm run docs:api
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import type * as tsTypes from "typescript";

const requireFromHere = createRequire(import.meta.url);

const ts = requireFromHere("typescript") as typeof import("typescript");

interface ApiDocsConfig {
  entryPoints?: string | string[];
  tsconfig?: string;
  out?: string;
  name?: string;
  cleanOutputDir?: boolean;
  treatWarningsAsErrors?: boolean;
  validation?: {
    notDocumented?: boolean;
  };
}

function loadConfig(configPath: string): ApiDocsConfig {
  if (!existsSync(configPath)) return {};
  return JSON.parse(readFileSync(configPath, "utf8")) as ApiDocsConfig;
}

function resolveAlias(symbol: tsTypes.Symbol, checker: tsTypes.TypeChecker): tsTypes.Symbol {
  if (!(symbol.flags & ts.SymbolFlags.Alias)) return symbol;
  try {
    return checker.getAliasedSymbol(symbol);
  } catch {
    return symbol;
  }
}

function extractJsDoc(node: tsTypes.Node): string[] {
  const comments = ts.getJSDocCommentsAndTags(
    node as Parameters<typeof ts.getJSDocCommentsAndTags>[0],
  );
  const texts: string[] = [];
  for (const comment of comments) {
    if (!ts.isJSDoc(comment)) continue;
    if (typeof comment.comment === "string") {
      const text = comment.comment.trim();
      if (text) texts.push(text);
      continue;
    }
    if (comment.comment) {
      const text = comment.comment
        .map((part) => ("text" in part && typeof part.text === "string" ? part.text : ""))
        .join("")
        .trim();
      if (text) texts.push(text);
    }
  }
  return texts;
}

function documentationText(symbol: tsTypes.Symbol, checker: tsTypes.TypeChecker): string {
  const parts: string[] = [];
  const add = (text: string): void => {
    const trimmed = text.trim();
    if (trimmed && !parts.includes(trimmed)) parts.push(trimmed);
  };

  add(ts.displayPartsToString(symbol.getDocumentationComment(checker)));
  const target = resolveAlias(symbol, checker);
  if (target !== symbol) {
    add(ts.displayPartsToString(target.getDocumentationComment(checker)));
  }

  const declarations = new Set<tsTypes.Declaration>();
  for (const declaration of symbol.declarations ?? []) {
    declarations.add(declaration);
  }
  for (const declaration of target.declarations ?? []) {
    declarations.add(declaration);
  }
  for (const declaration of declarations) {
    add(extractJsDoc(declaration).join("\n\n"));
    if (declaration.parent) add(extractJsDoc(declaration.parent).join("\n\n"));
  }

  return parts.join("\n\n");
}

function describeSymbolKind(symbol: tsTypes.Symbol, checker: tsTypes.TypeChecker): string {
  const flags = resolveAlias(symbol, checker).flags;
  if (flags & ts.SymbolFlags.Function) return "Function";
  if (flags & ts.SymbolFlags.Class) return "Class";
  if (flags & ts.SymbolFlags.Interface) return "Interface";
  if (flags & ts.SymbolFlags.TypeAlias) return "Type alias";
  if (flags & ts.SymbolFlags.Enum) return "Enum";
  if (flags & ts.SymbolFlags.Variable) return "Variable";
  if (flags & ts.SymbolFlags.Module) return "Namespace";
  return "Export";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderDocumentation(docs: string): string {
  if (!docs.trim()) return "<p><em>No documentation.</em></p>";
  return docs
    .split(/\n\s*\n/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

function main(): void {
  const root = resolve(process.cwd());
  const configPath = resolve(root, "typedoc.json");
  let config: ApiDocsConfig;
  try {
    config = loadConfig(configPath);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Failed to read ${configPath}: ${message}`);
    process.exit(1);
  }

  const entryPointSetting = config.entryPoints ?? ["src/index.ts"];
  const entryPointValues = Array.isArray(entryPointSetting)
    ? entryPointSetting
    : [entryPointSetting];
  const entryPoints = entryPointValues.map((entry) => resolve(root, entry));
  for (const entry of entryPoints) {
    if (!existsSync(entry)) {
      console.error(`API documentation entry point not found: ${entry}`);
      process.exit(1);
    }
  }

  const tsconfigPath = resolve(root, config.tsconfig ?? "tsconfig.json");
  if (!existsSync(tsconfigPath)) {
    console.error(`TypeScript config not found: ${tsconfigPath}`);
    process.exit(1);
  }

  const tsconfig = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (tsconfig.error) {
    console.error(ts.flattenDiagnosticMessageText(tsconfig.error.messageText, "\n"));
    process.exit(1);
  }

  const parsed = ts.parseJsonConfigFileContent(
    tsconfig.config,
    ts.sys,
    dirname(tsconfigPath),
    undefined,
    tsconfigPath,
  );
  if (parsed.errors.length > 0) {
    for (const diagnostic of parsed.errors) {
      console.error(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
    }
    process.exit(1);
  }

  const program = ts.createProgram({ rootNames: entryPoints, options: parsed.options });
  const checker = program.getTypeChecker();

  const exportedSymbols = new Map<string, tsTypes.Symbol>();
  for (const entry of entryPoints) {
    const sourceFile = program.getSourceFile(entry);
    if (!sourceFile) {
      console.error(`TypeScript could not load entry point: ${entry}`);
      process.exit(1);
    }
    const moduleSymbol =
      checker.getSymbolAtLocation(sourceFile) ??
      (sourceFile as tsTypes.SourceFile & { symbol?: tsTypes.Symbol }).symbol;
    if (!moduleSymbol) {
      console.error(`TypeScript could not resolve exports from: ${entry}`);
      process.exit(1);
    }
    for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
      if (!exportedSymbols.has(symbol.name)) {
        exportedSymbols.set(symbol.name, symbol);
      }
    }
  }

  const symbols = [...exportedSymbols.values()].sort((a, b) => a.name.localeCompare(b.name));
  const warnings: string[] = [];
  if (config.validation?.notDocumented === true) {
    for (const symbol of symbols) {
      if (!documentationText(symbol, checker)) {
        warnings.push(`Exported symbol '${symbol.name}' is missing a JSDoc comment.`);
      }
    }
  }

  for (const warning of warnings) console.warn(`Warning: ${warning}`);
  if (warnings.length > 0 && (config.treatWarningsAsErrors ?? true)) {
    console.error(
      "API documentation build failed: documentation warnings are treated as errors.",
    );
    process.exit(1);
  }

  const outDir = resolve(root, config.out ?? "docs/generated/api");
  if (config.cleanOutputDir !== false) {
    rmSync(outDir, { recursive: true, force: true });
  }
  mkdirSync(outDir, { recursive: true });

  const title = config.name ?? "API Reference";
  const sections = symbols
    .map((symbol) => {
      const docs = documentationText(symbol, checker);
      const kind = describeSymbolKind(symbol, checker);
      return [
        `<section id="${escapeHtml(symbol.name)}">`,
        `<h2>${escapeHtml(symbol.name)} <small>${escapeHtml(kind)}</small></h2>`,
        renderDocumentation(docs),
        "</section>",
      ].join("\n");
    })
    .join("\n");

  const body = sections || "<p>No exported symbols were found.</p>";
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 2rem auto; max-width: 60rem; padding: 0 1rem; }
section { border-top: 1px solid #ddd; padding: 1rem 0; }
small { color: #666; font-weight: normal; }
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
${body}
</body>
</html>
`;
  const outputPath = resolve(outDir, "index.html");
  writeFileSync(outputPath, html, "utf8");
  console.log(`API documentation written to ${outputPath}`);
}

main();
