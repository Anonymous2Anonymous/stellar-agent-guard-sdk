import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadConfig() {
  const typedocPath = path.join(ROOT, "typedoc.json");
  const typedocConfig = fs.existsSync(typedocPath)
    ? readJson(typedocPath)
    : {};
  const entryPoints = Array.isArray(typedocConfig.entryPoints)
    ? typedocConfig.entryPoints
    : ["src/index.ts"];
  const outDir = path.resolve(
    ROOT,
    typeof typedocConfig.out === "string"
      ? typedocConfig.out
      : "docs/api/generated",
  );
  const failUndocumented =
    typedocConfig.validation?.notDocumented === true &&
    typedocConfig.treatWarningsAsErrors === true;
  return { entryPoints, outDir, failUndocumented };
}

function createProgram() {
  const configPath = path.join(ROOT, "tsconfig.build.json");
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
  if (configFile.error) {
    const message = ts.flattenDiagnosticMessageText(
      configFile.error.messageText,
      "\n",
    );
    throw new Error(`Could not read tsconfig.build.json: ${message}`);
  }
  const parsed = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    ROOT,
    { noEmit: true },
    configPath,
  );
  if (parsed.errors.length > 0) {
    const messages = parsed.errors
      .map((diagnostic) =>
        ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
      )
      .join("\n");
    throw new Error(`Could not parse tsconfig.build.json:\n${messages}`);
  }
  return ts.createProgram(parsed.fileNames, parsed.options);
}

function resolveSymbol(symbol, checker) {
  if (!symbol || !(symbol.flags & ts.SymbolFlags.Alias)) return symbol;
  try {
    return checker.getAliasedSymbol(symbol);
  } catch {
    return symbol;
  }
}

function getDeclaration(symbol, resolvedSymbol) {
  const candidates = [
    ...(resolvedSymbol?.getDeclarations() ?? []),
    ...(symbol.getDeclarations() ?? []),
  ];
  return (
    candidates.find(
      (declaration) =>
        !ts.isExportSpecifier(declaration) &&
        !ts.isExportAssignment(declaration),
    ) ?? candidates[0]
  );
}

function commentText(comment) {
  if (!comment) return "";
  if (typeof comment === "string") return comment.trim();
  return comment
    .map((part) =>
      typeof part === "string" ? part : (part.text ?? ""),
    )
    .join("")
    .trim();
}

function getDocumentation(symbol, resolvedSymbol, checker) {
  for (const candidate of [symbol, resolvedSymbol]) {
    if (!candidate) continue;
    try {
      const parts = candidate.getDocumentationComment(checker);
      const text = ts.displayPartsToString(parts).trim();
      if (text) return text;
    } catch {
      // Fall through to declaration-level JSDoc extraction.
    }
  }
  const declarations = [
    ...(resolvedSymbol?.getDeclarations() ?? []),
    ...(symbol.getDeclarations() ?? []),
  ];
  for (const declaration of declarations) {
    const nodes = [declaration];
    if (ts.isVariableDeclaration(declaration)) {
      const list = declaration.parent;
      if (list && ts.isVariableDeclarationList(list) && list.parent) {
        nodes.push(list.parent);
      }
    }
    for (const node of nodes) {
      const jsDocs = ts
        .getJSDocCommentsAndTags(node)
        .filter((comment) => ts.isJSDoc(comment));
      for (const jsDoc of jsDocs) {
        const text = commentText(jsDoc.comment);
        if (text) return text;
      }
    }
  }
  return "";
}

function getKind(declaration) {
  if (!declaration) return "export";
  if (ts.isFunctionDeclaration(declaration)) return "function";
  if (ts.isClassDeclaration(declaration)) return "class";
  if (ts.isInterfaceDeclaration(declaration)) return "interface";
  if (ts.isTypeAliasDeclaration(declaration)) return "type";
  if (ts.isEnumDeclaration(declaration)) return "enum";
  if (ts.isVariableDeclaration(declaration)) return "variable";
  if (ts.isModuleDeclaration(declaration)) return "namespace";
  if (ts.isPropertyDeclaration(declaration)) return "property";
  if (ts.isMethodDeclaration(declaration)) return "method";
  return "export";
}

function getSignature(symbol, declaration, checker) {
  if (!declaration) return "";
  try {
    if (
      ts.isFunctionDeclaration(declaration) ||
      ts.isMethodDeclaration(declaration) ||
      ts.isMethodSignature(declaration) ||
      ts.isCallSignatureDeclaration(declaration) ||
      ts.isConstructorDeclaration(declaration)
    ) {
      const signature = checker.getSignatureFromDeclaration(declaration);
      if (signature) {
        return checker.signatureToString(
          signature,
          declaration,
          ts.TypeFormatFlags.NoTruncation,
        );
      }
    }
    if (ts.isVariableDeclaration(declaration)) {
      const type = checker.getTypeAtLocation(declaration.name);
      const typeText = checker.typeToString(
        type,
        declaration,
        ts.TypeFormatFlags.NoTruncation,
      );
      return `const ${declaration.name.getText()}: ${typeText}`;
    }
    if (ts.isTypeAliasDeclaration(declaration)) {
      return `type ${declaration.name.text} = ${declaration.type.getText()}`;
    }
    if (ts.isInterfaceDeclaration(declaration)) {
      return `interface ${declaration.name.text}`;
    }
    if (ts.isClassDeclaration(declaration)) {
      return `class ${declaration.name?.text ?? symbol.getName()}`;
    }
    if (ts.isEnumDeclaration(declaration)) {
      return `enum ${declaration.name.text}`;
    }
    if (ts.isModuleDeclaration(declaration)) {
      return `namespace ${declaration.name.getText()}`;
    }
  } catch {
    // Fall back to the declaration text below.
  }
  return declaration.getText().split("\n")[0]?.trim() ?? "";
}

function isLocalDeclaration(declaration) {
  if (!declaration) return false;
  const relative = path.relative(
    ROOT,
    declaration.getSourceFile().fileName,
  );
  return !relative.startsWith("..") && relative.split(path.sep)[0] === "src";
}

function collectExports(program, entryPoints, checker) {
  const entries = [];
  for (const entry of entryPoints) {
    const sourceFile = program.getSourceFile(path.resolve(ROOT, entry));
    if (!sourceFile) {
      throw new Error(`Entry point not found in program: ${entry}`);
    }
    const moduleSymbol =
      checker.getSymbolAtLocation(sourceFile) ?? sourceFile.symbol;
    if (!moduleSymbol) {
      throw new Error(`Entry point is not an external module: ${entry}`);
    }
    for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
      const resolvedSymbol = resolveSymbol(symbol, checker);
      const declaration = getDeclaration(symbol, resolvedSymbol);
      entries.push({
        name: symbol.getName(),
        kind: getKind(declaration),
        signature: getSignature(symbol, declaration, checker),
        documentation: getDocumentation(symbol, resolvedSymbol, checker),
        isLocal: isLocalDeclaration(declaration),
      });
    }
  }

  const byName = new Map();
  for (const entry of entries) {
    const existing = byName.get(entry.name);
    if (
      !existing ||
      entry.documentation.length > existing.documentation.length
    ) {
      byName.set(entry.name, entry);
    }
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderHtml(entries) {
  const sections = entries
    .map((entry) => {
      const documentation = escapeHtml(entry.documentation).replaceAll(
        "\n",
        "<br>",
      );
      const signature = entry.signature
        ? `<pre><code>${escapeHtml(entry.signature)}</code></pre>`
        : "";
      return `<section id="${escapeHtml(entry.name)}">
  <h2>${escapeHtml(entry.name)} <span class="kind">${escapeHtml(entry.kind)}</span></h2>
  ${signature}
  <p>${documentation}</p>
</section>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Stellar Agent Guard SDK — API reference</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 72rem; line-height: 1.5; padding: 0 1rem; }
    h2 .kind { font-size: 0.75rem; color: #555; font-weight: normal; }
    pre { background: #f5f5f5; padding: 0.75rem; overflow-x: auto; }
    section { border-top: 1px solid #ddd; padding-top: 1rem; }
  </style>
</head>
<body>
  <h1>Stellar Agent Guard SDK — API reference</h1>
  <p>Generated from <code>src/index.ts</code> by <code>npm run docs:api</code>.</p>
  ${sections}
</body>
</html>
`;
}

function main() {
  const { entryPoints, outDir, failUndocumented } = loadConfig();
  const program = createProgram();
  const checker = program.getTypeChecker();
  const entries = collectExports(program, entryPoints, checker);
  const undocumented = entries.filter(
    (entry) => entry.isLocal && entry.documentation.length === 0,
  );

  if (undocumented.length > 0) {
    const message = [
      "Undocumented exported symbols:",
      ...undocumented.map((entry) => `  - ${entry.name}`),
    ].join("\n");
    if (failUndocumented) {
      throw new Error(message);
    }
    console.warn(message);
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "index.html"),
    renderHtml(entries),
    "utf8",
  );
  console.log(
    `Generated API docs for ${entries.length} exports at ${path.relative(
      ROOT,
      outDir,
    )}/index.html`,
  );
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
