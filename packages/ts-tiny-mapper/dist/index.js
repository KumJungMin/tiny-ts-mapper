function w(r) {
  throw new Error("This should be replaced by transformer");
}
const d = {
  kind: "union",
  types: [
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "string"
        }
      }
    },
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "number"
        }
      }
    },
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "boolean"
        }
      }
    },
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "literal"
        },
        value: {
          kind: "union",
          types: [
            {
              kind: "literal",
              value: null
            },
            {
              kind: "string"
            },
            {
              kind: "number"
            },
            {
              kind: "literal",
              value: !1
            },
            {
              kind: "literal",
              value: !0
            }
          ]
        }
      }
    },
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "enum"
        },
        values: {
          kind: "array",
          elementType: {
            kind: "union",
            types: [
              {
                kind: "unknown"
              },
              {
                kind: "unknown"
              }
            ]
          }
        }
      }
    },
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "array"
        },
        elementType: {
          kind: "unknown"
        }
      }
    },
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "union"
        },
        types: {
          kind: "array",
          elementType: {
            kind: "unknown"
          }
        }
      }
    },
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "object"
        },
        properties: {
          kind: "unknown"
        },
        optional: {
          kind: "union",
          types: [
            {
              kind: "unknown"
            },
            {
              kind: "array",
              elementType: {
                kind: "unknown"
              }
            }
          ]
        }
      },
      optional: [
        "optional"
      ]
    },
    {
      kind: "object",
      properties: {
        kind: {
          kind: "literal",
          value: "unknown"
        }
      }
    }
  ]
}, p = {
  kind: "object",
  properties: {
    id: {
      kind: "number"
    },
    name: {
      kind: "string"
    },
    roles: {
      kind: "array",
      elementType: {
        kind: "enum",
        values: [
          "admin",
          "user",
          "guest"
        ]
      }
    },
    profile: {
      kind: "object",
      properties: {
        age: {
          kind: "unknown"
        },
        nickname: {
          kind: "union",
          types: [
            {
              kind: "unknown"
            },
            {
              kind: "unknown"
            }
          ]
        }
      },
      optional: [
        "nickname"
      ]
    }
  }
}, c = {
  kind: "object",
  properties: {
    id: {
      kind: "number"
    },
    name: {
      kind: "string"
    },
    active: {
      kind: "enum",
      values: [
        !1,
        !0
      ]
    },
    joinedAt: {
      kind: "unknown"
    }
  }
}, y = {
  kind: "enum",
  values: [
    "admin",
    "user",
    "guest"
  ]
}, b = {
  kind: "object",
  properties: {
    age: {
      kind: "number"
    },
    nickname: {
      kind: "union",
      types: [
        {
          kind: "unknown"
        },
        {
          kind: "string"
        }
      ]
    }
  },
  optional: [
    "nickname"
  ]
}, m = {
  MetaType: d,
  User: p,
  UserDTO: c,
  Role: y,
  Profile: b
}, s = class s {
  static get(o) {
    return this.registry.get(o);
  }
  static all() {
    return Object.fromEntries(this.registry);
  }
};
s.registry = new Map(
  Object.entries(m)
);
let k = s;
function j(r, o) {
  const l = k.get(r);
  if (!l) throw new Error(`Unknown type: ${r}`);
  function t(n, e) {
    switch (n.kind) {
      case "string":
        return typeof e == "string";
      case "number":
        return typeof e == "number";
      case "boolean":
        return typeof e == "boolean";
      case "literal":
        return e === n.value;
      case "enum":
        return n.values.includes(e);
      case "array":
        return Array.isArray(e) && e.every((i) => t(n.elementType, i));
      case "union":
        return n.types.some((i) => t(i, e));
      case "object": {
        if (typeof e != "object" || e === null) return !1;
        const i = new Set(n.optional ?? []);
        return Object.entries(n.properties).every(([a, u]) => e[a] === void 0 ? i.has(a) : t(u, e[a]));
      }
      default:
        return !0;
    }
  }
  return t(l, o);
}
export {
  k as MapperRegistry,
  w as is,
  j as validate
};
