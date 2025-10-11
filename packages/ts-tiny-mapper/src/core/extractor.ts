import ts from 'typescript';
import { MetaType } from './types.js';
import { isLiteral, primitiveOf } from './literal-utils.js';

export function extractMeta(
  type: ts.Type,
  checker: ts.TypeChecker,
  seen = new Set<ts.Type>()
): MetaType {
  if (seen.has(type)) return { kind: 'unknown' };
  seen.add(type);

  const literalCheck = isLiteral(type);
  if (literalCheck.ok) {
    return _getLiteralMeta(literalCheck);
  }

  const isUnion = typeof type.isUnion === 'function' && type.isUnion();
  if (isUnion) {
    return _getUnionMeta(type, checker, seen);
  }

  const isArray = checker.isArrayType?.(type) ?? false;
  if (isArray) {
    return _getArrayMeta(type, checker, seen);
  }

  const primitive = primitiveOf(type);
  if (primitive) {
    return _getPrimitiveMeta(primitive);
  }

  const props = type.getProperties?.() ?? [];
  if (props.length > 0) {
    return _getObjectMeta(props, checker, seen);
  }

  return { kind: 'unknown' };
}

function _getLiteralMeta(literalCheck: { value: any }): MetaType {
  return { kind: 'literal', value: literalCheck.value };
}

function _getUnionMeta(
  union: ts.UnionType,
  checker: ts.TypeChecker,
  seen: Set<ts.Type>
): MetaType {
  const members = union.types.map((t) => extractMeta(t, checker, seen));
  const allLiterals = members.every((m) => m.kind === 'literal');

  if (allLiterals) {
    return { kind: 'enum', values: (members as any[]).map((m) => m.value) };
  } else {
    return { kind: 'union', types: members };
  }
}

function _getArrayMeta(
  type: ts.Type,
  checker: any,
  seen: Set<ts.Type>
): MetaType {
  const el = checker.getElementTypeOfArrayType?.(type) ?? checker.getAnyType();
  return { kind: 'array', elementType: extractMeta(el, checker, seen) };
}

function _getPrimitiveMeta(
  primitive: 'string' | 'number' | 'boolean'
): MetaType {
  return { kind: primitive };
}

function _getObjectMeta(
  props: ts.Symbol[],
  checker: ts.TypeChecker,
  seen: Set<ts.Type>
): MetaType {
  const properties: Record<string, MetaType> = {};
  const optional: string[] = [];

  for (const prop of props) {
    const decl = prop.valueDeclaration ?? prop.declarations?.[0];
    if (!decl) continue;

    if (prop.flags & ts.SymbolFlags.Optional) {
      optional.push(prop.getName());
    }
    const propType = checker.getTypeOfSymbolAtLocation(prop, decl);
    properties[prop.getName()] = extractMeta(propType, checker, seen);
  }

  const obj: MetaType = { kind: 'object', properties };
  if (optional.length) {
    obj.optional = optional;
  }
  return obj;
}
