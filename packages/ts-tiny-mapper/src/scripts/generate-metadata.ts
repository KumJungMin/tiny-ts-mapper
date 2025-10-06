import ts from 'typescript';
import fs from 'fs';
import path from 'path';
import { extractMeta } from '../core/extractor.js';
import { isLiteral } from '../core/literal-utils.js';
import { MetaType } from '../core/types.js';

export function generateMetadataFromProject(): void {
  const cwd = process.cwd();
  const configPath = path.resolve(cwd, 'tsconfig.json');
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, cwd);

  const program = ts.createProgram(parsed.fileNames, parsed.options);
  const checker = program.getTypeChecker();
  const metadata: Record<string, MetaType> = {};

  for (const sf of program.getSourceFiles()) {
    if (sf.isDeclarationFile) continue;

    ts.forEachChild(sf, (node) => {
      if (
        ts.isInterfaceDeclaration(node) ||
        ts.isTypeAliasDeclaration(node) ||
        ts.isEnumDeclaration(node)
      ) {
        const symbol = checker.getSymbolAtLocation(node.name);
        if (!symbol) return;
        const name = symbol.getName();

        if (ts.isEnumDeclaration(node)) {
          const values: Array<string | number> = [];
          for (const m of node.members) {
            const mSym = checker.getSymbolAtLocation(m.name)!;
            const mType = checker.getTypeOfSymbolAtLocation(mSym, m);
            const lit = isLiteral(mType);
            if (lit.ok) values.push(lit.value as any);
          }
          metadata[name] = { kind: 'enum', values };
          return;
        }

        const type = checker.getTypeAtLocation(node);
        metadata[name] = extractMeta(type, checker);
      }
    });
  }

  const outPath = path.resolve(cwd, 'metadata.json');
  fs.writeFileSync(outPath, JSON.stringify(metadata, null, 2), 'utf-8');
  console.log(
    `✅ [tiny-ts-mapper] metadata.json built (${Object.keys(metadata).length} types)`
  );
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  generateMetadataFromProject();
}
