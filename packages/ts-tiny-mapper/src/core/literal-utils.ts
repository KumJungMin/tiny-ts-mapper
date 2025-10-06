import ts from 'typescript';

type LiteralResult =
  | { ok: true; value: string | number | boolean | null }
  | { ok: false };

export function isLiteral(type: ts.Type): LiteralResult {
  if (type.isStringLiteral()) return { ok: true, value: type.value };

  if ('value' in type && typeof (type as any).value === 'number') {
    return { ok: true, value: (type as any).value };
  }

  if (type.flags & ts.TypeFlags.BooleanLiteral) {
    const intrinsicName = (type as any).intrinsicName;
    return { ok: true, value: intrinsicName === 'true' };
  }

  if (type.flags & ts.TypeFlags.Null) {
    return { ok: true, value: null };
  }

  return { ok: false };
}

export function primitiveOf(
  type: ts.Type
): 'string' | 'number' | 'boolean' | null {
  if (type.flags & ts.TypeFlags.StringLike) return 'string';

  if (type.flags & ts.TypeFlags.NumberLike) return 'number';

  if (type.flags & ts.TypeFlags.BooleanLike) return 'boolean';

  return null;
}
