/** 배열 리터럴 생성 */
export function arr(values: any[]): any {
  return {
    type: 'ArrayExpression',
    elements: values.map((v) => ({ expression: v })),
  };
}

/** array.includes(target) AST 생성 */
export function includes(arrayExpr: any, target: any): any {
  return {
    type: 'CallExpression',
    callee: {
      type: 'MemberExpression',
      object: arrayExpr,
      property: { type: 'Identifier', value: 'includes' },
    },
    arguments: [{ expression: target }],
  };
}

/** array.every(e => body) AST 생성 */
export function every(arrayExpr: any, paramName: string, bodyExpr: any): any {
  return {
    type: 'CallExpression',
    callee: {
      type: 'MemberExpression',
      object: arrayExpr,
      property: { type: 'Identifier', value: 'every' },
    },
    arguments: [
      {
        expression: {
          type: 'ArrowFunctionExpression',
          params: [{ type: 'Identifier', value: paramName }],
          body: {
            type: 'BlockStatement',
            stmts: [{ type: 'ReturnStatement', argument: bodyExpr }],
          },
          async: false,
          generator: false,
          expression: false,
        },
      },
    ],
  };
}

/** 논리 연산자 AST (`a && b`) */
export const and = (a: any, b: any) => ({
  type: 'LogicalExpression',
  operator: '&&',
  left: a,
  right: b,
});

/** 논리 연산자 AST (`a || b`) */
export const or = (a: any, b: any) => ({
  type: 'LogicalExpression',
  operator: '||',
  left: a,
  right: b,
});

/** typeof expr === "string" | "number" | "boolean" */
export function typeofEq(
  expr: any,
  t: 'string' | 'number' | 'boolean' | 'object'
): any {
  return {
    type: 'BinaryExpression',
    operator: '===',
    left: { type: 'UnaryExpression', operator: 'typeof', argument: expr },
    right: { type: 'StringLiteral', value: t },
  };
}

/** a === b */
export const eq = (a: any, b: any) => ({
  type: 'BinaryExpression',
  operator: '===',
  left: a,
  right: b,
});

/** 리터럴 노드 생성기 */
export function lit(v: any): any {
  if (typeof v === 'string') return { type: 'StringLiteral', value: v };
  if (typeof v === 'number') return { type: 'NumericLiteral', value: v };
  if (typeof v === 'boolean') return { type: 'BooleanLiteral', value: v };
  if (v === null) return { type: 'NullLiteral' };
  return { type: 'Identifier', value: 'undefined' };
}

/** obj.key 멤버 접근 */
export const member = (obj: any, key: string) => ({
  type: 'MemberExpression',
  object: obj,
  property: { type: 'Identifier', value: key },
});
