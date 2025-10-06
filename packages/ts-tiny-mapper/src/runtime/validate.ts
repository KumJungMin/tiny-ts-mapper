import { MapperRegistry } from './MapperRegistry';

export function validate(typeName: string, value: any): boolean {
  const meta: any = MapperRegistry.get(typeName);

  if (!meta) throw new Error(`Unknown type: ${typeName}`);

  function check(m: any, v: any): boolean {
    switch (m.kind) {
      case 'string':
        return typeof v === 'string';
      case 'number':
        return typeof v === 'number';
      case 'boolean':
        return typeof v === 'boolean';
      case 'literal':
        return v === m.value;
      case 'enum':
        return m.values.includes(v);
      case 'array':
        return Array.isArray(v) && v.every((e: any) => check(m.elementType, e));
      case 'union':
        return m.types.some((t: any) => check(t, v));
      case 'object': {
        if (typeof v !== 'object' || v === null) return false;
        const opt = new Set(m.optional ?? []);
        return Object.entries(m.properties).every(([k, child]) => {
          if ((v as any)[k] === undefined) return opt.has(k);
          return check(child, (v as any)[k]);
        });
      }
      default:
        return true;
    }
  }

  return check(meta, value);
}
