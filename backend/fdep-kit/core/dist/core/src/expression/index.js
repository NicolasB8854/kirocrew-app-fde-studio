/**
 * Expression evaluator — sandboxed DSL for `applicability[].when`.
 *
 * Hand-rolled recursive-descent parser → AST → evaluator.
 * No `eval`, no `Function` constructor, no `require`, no dynamic `import`.
 *
 * Grammar (EBNF):
 *   Expr        = LogicalOr
 *   LogicalOr   = LogicalAnd ( "||" LogicalAnd )*
 *   LogicalAnd  = Unary ( "&&" Unary )*
 *   Unary       = "!" Unary | Comparison
 *   Comparison  = Primary ( ( "===" | "!==" | "<" | "<=" | ">" | ">=" ) Primary )?
 *   Primary     = Literal | Identifier Chain | "(" Expr ")"
 *   Chain       = ( "." Ident ( "(" Arg ")" )? )*
 *   Literal     = String | Number | Boolean | Null
 */
import { ALLOWED_IDENTIFIERS } from "./ast.js";
/* ------------------------------------------------------------------ */
/*  Lexer                                                              */
/* ------------------------------------------------------------------ */
export class ExpressionSyntaxError extends Error {
    line;
    column;
    constructor(message, line, column) {
        super(`${message} at ${line}:${column}`);
        this.line = line;
        this.column = column;
        this.name = "ExpressionSyntaxError";
    }
}
function tokenize(src) {
    const tokens = [];
    let i = 0;
    let line = 1;
    let col = 1;
    function loc() {
        return { line, column: col };
    }
    function advance(n = 1) {
        for (let k = 0; k < n; k++) {
            if (src[i] === "\n") {
                line++;
                col = 1;
            }
            else {
                col++;
            }
            i++;
        }
    }
    while (i < src.length) {
        const ch = src[i];
        // Whitespace
        if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
            advance();
            continue;
        }
        // Two-char operators
        if (i + 2 < src.length) {
            const two = src.slice(i, i + 2);
            if (two === "&&") {
                tokens.push({ type: "and", value: "&&", loc: loc() });
                advance(2);
                continue;
            }
            if (two === "||") {
                tokens.push({ type: "or", value: "||", loc: loc() });
                advance(2);
                continue;
            }
            if (two === "<=") {
                tokens.push({ type: "lte", value: "<=", loc: loc() });
                advance(2);
                continue;
            }
            if (two === ">=") {
                tokens.push({ type: "gte", value: ">=", loc: loc() });
                advance(2);
                continue;
            }
        }
        // Three-char operators
        if (i + 2 < src.length) {
            const three = src.slice(i, i + 3);
            if (three === "===") {
                tokens.push({ type: "eq", value: "===", loc: loc() });
                advance(3);
                continue;
            }
            if (three === "!==") {
                tokens.push({ type: "neq", value: "!==", loc: loc() });
                advance(3);
                continue;
            }
        }
        // Single-char tokens
        if (ch === "!") {
            tokens.push({ type: "not", value: "!", loc: loc() });
            advance();
            continue;
        }
        if (ch === "<") {
            tokens.push({ type: "lt", value: "<", loc: loc() });
            advance();
            continue;
        }
        if (ch === ">") {
            tokens.push({ type: "gt", value: ">", loc: loc() });
            advance();
            continue;
        }
        if (ch === "(") {
            tokens.push({ type: "lparen", value: "(", loc: loc() });
            advance();
            continue;
        }
        if (ch === ")") {
            tokens.push({ type: "rparen", value: ")", loc: loc() });
            advance();
            continue;
        }
        if (ch === ".") {
            tokens.push({ type: "dot", value: ".", loc: loc() });
            advance();
            continue;
        }
        // String literals
        if (ch === "'" || ch === '"') {
            const quote = ch;
            const start = loc();
            advance(); // skip opening quote
            let val = "";
            while (i < src.length && src[i] !== quote) {
                if (src[i] === "\\") {
                    advance();
                    if (i < src.length) {
                        val += src[i];
                        advance();
                    }
                }
                else {
                    val += src[i];
                    advance();
                }
            }
            if (i >= src.length)
                throw new ExpressionSyntaxError("Unterminated string", start.line, start.column);
            advance(); // skip closing quote
            tokens.push({ type: "string", value: val, loc: start });
            continue;
        }
        // Number literals
        if (ch >= "0" && ch <= "9") {
            const start = loc();
            let num = "";
            while (i < src.length && ((src[i] >= "0" && src[i] <= "9") || src[i] === ".")) {
                num += src[i];
                advance();
            }
            tokens.push({ type: "number", value: num, loc: start });
            continue;
        }
        // Identifiers and keywords
        if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_") {
            const start = loc();
            let ident = "";
            while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) {
                ident += src[i];
                advance();
            }
            if (ident === "true" || ident === "false") {
                tokens.push({ type: "boolean", value: ident, loc: start });
            }
            else if (ident === "null") {
                tokens.push({ type: "null", value: "null", loc: start });
            }
            else {
                tokens.push({ type: "ident", value: ident, loc: start });
            }
            continue;
        }
        throw new ExpressionSyntaxError(`Unexpected character '${ch}'`, line, col);
    }
    tokens.push({ type: "eof", value: "", loc: loc() });
    return tokens;
}
/* ------------------------------------------------------------------ */
/*  Parser                                                             */
/* ------------------------------------------------------------------ */
class Parser {
    tokens;
    pos = 0;
    constructor(tokens) {
        this.tokens = tokens;
    }
    peek() {
        return this.tokens[this.pos];
    }
    eat(type) {
        const t = this.peek();
        if (t.type !== type) {
            throw new ExpressionSyntaxError(`Expected ${type} but got ${t.type} ('${t.value}')`, t.loc.line, t.loc.column);
        }
        this.pos++;
        return t;
    }
    parse() {
        const node = this.parseLogicalOr();
        if (this.peek().type !== "eof") {
            const t = this.peek();
            throw new ExpressionSyntaxError(`Unexpected token '${t.value}'`, t.loc.line, t.loc.column);
        }
        return node;
    }
    parseLogicalOr() {
        let left = this.parseLogicalAnd();
        while (this.peek().type === "or") {
            const op = this.eat("or");
            const right = this.parseLogicalAnd();
            left = {
                type: "LogicalExpr",
                operator: "||",
                left,
                right,
                location: op.loc,
            };
        }
        return left;
    }
    parseLogicalAnd() {
        let left = this.parseUnary();
        while (this.peek().type === "and") {
            const op = this.eat("and");
            const right = this.parseUnary();
            left = {
                type: "LogicalExpr",
                operator: "&&",
                left,
                right,
                location: op.loc,
            };
        }
        return left;
    }
    parseUnary() {
        if (this.peek().type === "not") {
            const op = this.eat("not");
            const argument = this.parseUnary();
            return {
                type: "UnaryExpr",
                operator: "!",
                argument,
                location: op.loc,
            };
        }
        return this.parseComparison();
    }
    parseComparison() {
        const left = this.parsePrimary();
        const t = this.peek();
        const compOps = ["eq", "neq", "lt", "lte", "gt", "gte"];
        if (compOps.includes(t.type)) {
            this.pos++;
            const right = this.parsePrimary();
            const opMap = {
                eq: "===",
                neq: "!==",
                lt: "<",
                lte: "<=",
                gt: ">",
                gte: ">=",
            };
            return {
                type: "BinaryExpr",
                operator: opMap[t.type],
                left,
                right,
                location: t.loc,
            };
        }
        return left;
    }
    parsePrimary() {
        const t = this.peek();
        // Parenthesized expression
        if (t.type === "lparen") {
            this.eat("lparen");
            const expr = this.parseLogicalOr();
            this.eat("rparen");
            return expr;
        }
        // Literals
        if (t.type === "string") {
            this.pos++;
            return { type: "Literal", valueType: "string", value: t.value, location: t.loc };
        }
        if (t.type === "number") {
            this.pos++;
            return { type: "Literal", valueType: "number", value: Number(t.value), location: t.loc };
        }
        if (t.type === "boolean") {
            this.pos++;
            return { type: "Literal", valueType: "boolean", value: t.value === "true", location: t.loc };
        }
        if (t.type === "null") {
            this.pos++;
            return { type: "Literal", valueType: "null", value: null, location: t.loc };
        }
        // Identifier (must be in allowed set)
        if (t.type === "ident") {
            if (!ALLOWED_IDENTIFIERS.includes(t.value)) {
                throw new ExpressionSyntaxError(`Unknown identifier '${t.value}'; allowed: ${ALLOWED_IDENTIFIERS.join(", ")}`, t.loc.line, t.loc.column);
            }
            this.pos++;
            let node = {
                type: "Identifier",
                name: t.value,
                location: t.loc,
            };
            // Member access chain and method calls
            while (this.peek().type === "dot") {
                const dotTok = this.eat("dot");
                const prop = this.eat("ident");
                // Check for method call: .includes(arg)
                if (prop.value === "includes" && this.peek().type === "lparen") {
                    this.eat("lparen");
                    const arg = this.parseCallArgument();
                    this.eat("rparen");
                    node = {
                        type: "CallExpr",
                        callee: node,
                        method: "includes",
                        argument: arg,
                        location: dotTok.loc,
                    };
                }
                else {
                    node = {
                        type: "MemberExpr",
                        object: node,
                        property: prop.value,
                        location: dotTok.loc,
                    };
                }
            }
            return node;
        }
        throw new ExpressionSyntaxError(`Unexpected token '${t.value}'`, t.loc.line, t.loc.column);
    }
    parseCallArgument() {
        const t = this.peek();
        if (t.type === "string") {
            this.pos++;
            return { type: "Literal", valueType: "string", value: t.value, location: t.loc };
        }
        if (t.type === "number") {
            this.pos++;
            return { type: "Literal", valueType: "number", value: Number(t.value), location: t.loc };
        }
        if (t.type === "boolean") {
            this.pos++;
            return { type: "Literal", valueType: "boolean", value: t.value === "true", location: t.loc };
        }
        if (t.type === "null") {
            this.pos++;
            return { type: "Literal", valueType: "null", value: null, location: t.loc };
        }
        if (t.type === "ident") {
            if (!ALLOWED_IDENTIFIERS.includes(t.value)) {
                throw new ExpressionSyntaxError(`Unknown identifier '${t.value}' in call argument`, t.loc.line, t.loc.column);
            }
            this.pos++;
            let node = {
                type: "Identifier",
                name: t.value,
                location: t.loc,
            };
            while (this.peek().type === "dot") {
                const dotTok = this.eat("dot");
                const prop = this.eat("ident");
                node = {
                    type: "MemberExpr",
                    object: node,
                    property: prop.value,
                    location: dotTok.loc,
                };
            }
            return node;
        }
        throw new ExpressionSyntaxError(`Expected literal or identifier in call argument, got '${t.value}'`, t.loc.line, t.loc.column);
    }
}
/* ------------------------------------------------------------------ */
/*  Public parse function                                              */
/* ------------------------------------------------------------------ */
/**
 * Parse a `when` expression string into an AST.
 * Throws {@link ExpressionSyntaxError} synchronously on invalid input.
 */
export function parse(src) {
    const tokens = tokenize(src);
    return new Parser(tokens).parse();
}
/**
 * Evaluate a parsed AST against a context, returning a boolean.
 *
 * The evaluator is pure: no I/O, no network, no process spawning.
 * It terminates in bounded time because the AST has no loops or recursion
 * constructs — it is a finite tree walked once.
 */
export function evaluate(node, ctx) {
    const result = evalNode(node, ctx);
    return Boolean(result);
}
function evalNode(node, ctx) {
    switch (node.type) {
        case "Literal":
            return node.value;
        case "Identifier":
            return resolveIdentifier(node.name, ctx);
        case "MemberExpr":
            return resolveMember(node, ctx);
        case "UnaryExpr":
            return !evalNode(node.argument, ctx);
        case "LogicalExpr":
            if (node.operator === "&&") {
                return evalNode(node.left, ctx) && evalNode(node.right, ctx);
            }
            return evalNode(node.left, ctx) || evalNode(node.right, ctx);
        case "BinaryExpr":
            return evalBinary(node, ctx);
        case "CallExpr":
            return evalCall(node, ctx);
    }
}
function resolveIdentifier(name, ctx) {
    switch (name) {
        // Legacy identifiers.
        case "intent":
            return ctx.intent;
        case "aimTier":
            return ctx.aimTier;
        case "intake":
            return ctx.intake;
        // Intention-driven identifiers. Missing fields return `undefined`,
        // matching the existing member-access semantics.
        case "industry":
            return ctx.industry;
        case "regulated":
            return ctx.regulated;
        case "aim":
            return ctx.aim;
        case "cloud":
            return ctx.cloud;
        case "goals":
            return ctx.goals;
        case "production":
            return ctx.production;
        case "team":
            return ctx.team;
        case "workload":
            return ctx.workload;
        default:
            return undefined;
    }
}
function resolveMember(node, ctx) {
    const obj = node.object.type === "MemberExpr"
        ? resolveMember(node.object, ctx)
        : resolveIdentifier(node.object.name, ctx);
    if (obj == null || typeof obj !== "object")
        return undefined;
    return obj[node.property];
}
function evalBinary(node, ctx) {
    const left = evalNode(node.left, ctx);
    const right = evalNode(node.right, ctx);
    switch (node.operator) {
        case "===": return left === right;
        case "!==": return left !== right;
        case "<": return left < right;
        case "<=": return left <= right;
        case ">": return left > right;
        case ">=": return left >= right;
    }
}
function evalCall(node, ctx) {
    const receiver = node.callee.type === "Identifier"
        ? resolveIdentifier(node.callee.name, ctx)
        : resolveMember(node.callee, ctx);
    const arg = node.argument.type === "Literal"
        ? node.argument.value
        : node.argument.type === "Identifier"
            ? resolveIdentifier(node.argument.name, ctx)
            : resolveMember(node.argument, ctx);
    if (Array.isArray(receiver)) {
        return receiver.includes(arg);
    }
    if (typeof receiver === "string") {
        return receiver.includes(String(arg));
    }
    return false;
}
/* ------------------------------------------------------------------ */
/*  Printer                                                            */
/* ------------------------------------------------------------------ */
/**
 * Emit a canonical textual form from an AST.
 * Stable parenthesization and whitespace for round-trip fidelity.
 */
export function print(node) {
    switch (node.type) {
        case "Literal":
            if (node.valueType === "string")
                return `'${node.value}'`;
            if (node.valueType === "null")
                return "null";
            return String(node.value);
        case "Identifier":
            return node.name;
        case "MemberExpr":
            return `${print(node.object)}.${node.property}`;
        case "UnaryExpr":
            return `!${wrapIfNeeded(node.argument, "UnaryExpr")}`;
        case "LogicalExpr": {
            const l = wrapIfNeeded(node.left, node.type, node.operator);
            const r = wrapIfNeeded(node.right, node.type, node.operator);
            return `${l} ${node.operator} ${r}`;
        }
        case "BinaryExpr": {
            const l = wrapIfNeeded(node.left, "BinaryExpr");
            const r = wrapIfNeeded(node.right, "BinaryExpr");
            return `${l} ${node.operator} ${r}`;
        }
        case "CallExpr":
            return `${print(node.callee)}.${node.method}(${print(node.argument)})`;
    }
}
const PRECEDENCE = {
    "||": 1,
    "&&": 2,
    "BinaryExpr": 3,
    "UnaryExpr": 4,
};
function precedenceOf(node) {
    if (node.type === "LogicalExpr")
        return PRECEDENCE[node.operator] ?? 0;
    if (node.type === "BinaryExpr")
        return PRECEDENCE["BinaryExpr"] ?? 0;
    if (node.type === "UnaryExpr")
        return PRECEDENCE["UnaryExpr"] ?? 0;
    return 10; // literals, identifiers, members, calls — never need wrapping
}
function wrapIfNeeded(child, _parentType, parentOp) {
    const childPrec = precedenceOf(child);
    let parentPrec;
    if (parentOp) {
        parentPrec = PRECEDENCE[parentOp] ?? 0;
    }
    else {
        parentPrec = PRECEDENCE[_parentType] ?? 0;
    }
    const printed = print(child);
    if (childPrec < parentPrec)
        return `(${printed})`;
    return printed;
}
//# sourceMappingURL=index.js.map