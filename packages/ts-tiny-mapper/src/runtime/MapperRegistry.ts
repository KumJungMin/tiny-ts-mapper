import metadata from '../../../../metadata.json' assert { type: 'json' };

export class MapperRegistry {
  private static registry = new Map(
    Object.entries(metadata as Record<string, unknown>)
  );
  static get(typeName: string) {
    return this.registry.get(typeName);
  }
  static all() {
    return Object.fromEntries(this.registry);
  }
}
