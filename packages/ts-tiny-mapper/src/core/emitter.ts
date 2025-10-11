import {
  arr,
  includes,
  every,
  and,
  or,
  typeofEq,
  eq,
  lit,
  member,
} from './ast-utils.js';
import type { MetaType } from './types.js';

export function emitCheck(meta: MetaType, input: any): any {
  switch (meta.kind) {
    case 'string':
    case 'number':
    case 'boolean':
      return typeofEq(input, meta.kind);
    case 'literal':
      return eq(input, lit(meta.value));
    case 'enum':
      return includes(arr(meta.values.map(lit)), input);
    case 'array':
      return _emitArrayCheck(meta as any, input);
    case 'union':
      return _emitUnionCheck(meta as any, input);
    case 'object':
      return _emitObjectCheck(meta as any, input);
    default:
      return { type: 'BooleanLiteral', value: true };
  }
}

function _emitArrayCheck(
  meta: MetaType & { elementType: MetaType },
  input: any
) {
  const isArrayCall = {
    type: 'CallExpression',
    callee: {
      type: 'MemberExpression',
      object: { type: 'Identifier', value: 'Array' },
      property: { type: 'Identifier', value: 'isArray' },
    },
    arguments: [{ expression: input }],
  };

  const everyCall = every(
    input,
    'e',
    emitCheck(meta.elementType, { type: 'Identifier', value: 'e' })
  );

  return and(isArrayCall, everyCall);
}

function _emitUnionCheck(meta: { types: MetaType[] }, input: any) {
  const parts = meta.types.map((t) => emitCheck(t, input));
  return parts.reduce((acc, cur) => or(acc, cur));
}

function _emitObjectCheck(
  meta: {
    properties: Record<string, MetaType>;
    optional?: string[];
  },
  input: any
) {
  const baseCheck = and(typeofEq(input, 'object'), {
    type: 'BinaryExpression',
    operator: '!==',
    left: input,
    right: { type: 'NullLiteral' },
  });

  const optional = new Set(meta.optional ?? []);

  const fieldChecks = Object.entries(meta.properties).map(([key, child]) => {
    const memberExpr = member(input, key);

    if (optional.has(key)) {
      return or(
        eq(memberExpr, { type: 'Identifier', value: 'undefined' }),
        emitCheck(child, memberExpr)
      );
    }

    return emitCheck(child, memberExpr);
  });

  return fieldChecks.reduce((acc, cur) => and(acc, cur), baseCheck);
}
