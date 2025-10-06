export type MetaType =
  | { kind: 'string' }
  | { kind: 'number' }
  | { kind: 'boolean' }
  | { kind: 'literal'; value: string | number | boolean | null }
  | { kind: 'enum'; values: Array<string | number> }
  | { kind: 'array'; elementType: MetaType }
  | { kind: 'union'; types: MetaType[] }
  | {
      kind: 'object';
      properties: Record<string, MetaType>;
      optional?: string[];
    }
  | { kind: 'unknown' };
