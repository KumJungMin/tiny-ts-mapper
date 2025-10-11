import fs from 'fs';
import path from 'path';
import * as swc from '@swc/core';
import { emitCheck } from './emitter.js';
import type { MetaType } from './types.js';

function loadMetadata(cwd: string): Record<string, MetaType> {
  const file = path.resolve(cwd, 'metadata.json');
  if (!fs.existsSync(file)) {
    console.warn(
      '[tiny-ts-mapper] metadata.json not found. Run `generate:metadata` first.'
    );
    return {};
  }

  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    console.warn('[tiny-ts-mapper] Failed to parse metadata.json');
    return {};
  }
}

export default function transformer() {
  return {
    name: 'tiny-ts-mapper',
    enforce: 'pre' as const,
    async transform(code: string, id: string) {
      if (!id.endsWith('.ts') && !id.endsWith('.tsx')) return null;

      const metaMap = loadMetadata(process.cwd());
      if (!Object.keys(metaMap).length) return null;

      const ast = await swc.parse(code, {
        syntax: 'typescript',
        tsx: id.endsWith('.tsx'),
      });

      const newAst = walkAndReplace(ast, metaMap);

      const out = await (swc as any).transformFromAst(newAst, code, {
        jsc: { parser: { syntax: 'typescript', tsx: id.endsWith('.tsx') } },
      });

      return { code: out.code, map: out.map };
    },
  };
}

function walkAndReplace(node: any, metaMap: Record<string, MetaType>): any {
  if (!node || typeof node !== 'object') return node;

  if (isTypeGuardCall(node)) {
    const typeName = getTypeNameFromArgs(node);
    if (typeName && metaMap[typeName]) {
      return transformIsCall(node, metaMap[typeName]);
    }
  }

  for (const key of Object.keys(node)) {
    node[key] = walkAndReplace(node[key], metaMap);
  }

  return node;
}

function isTypeGuardCall(node: any): boolean {
  return (
    node.type === 'CallExpression' &&
    node.callee?.type === 'Identifier' &&
    node.callee.value === 'is'
  );
}

function getTypeNameFromArgs(node: any): string | null {
  const typeArgs = node.typeArguments?.params;
  if (
    typeArgs &&
    typeArgs.length === 1 &&
    typeArgs[0].type === 'TsTypeRef' &&
    typeArgs[0].typeName?.type === 'Identifier'
  ) {
    return typeArgs[0].typeName.value;
  }
  return null;
}

function transformIsCall(node: any, meta: MetaType): any {
  const argExpression = node.arguments?.[0]?.expression ?? node.arguments?.[0];
  const checkExpression = emitCheck(meta, argExpression);

  return {
    type: 'CallExpression',
    callee: {
      type: 'ArrowFunctionExpression',
      params: [{ type: 'Identifier', value: 'input' }],
      body: {
        type: 'BlockStatement',
        stmts: [{ type: 'ReturnStatement', argument: checkExpression }],
      },
      async: false,
      generator: false,
      expression: false,
    },
    arguments: node.arguments,
  };
}
