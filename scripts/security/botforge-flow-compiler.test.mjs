import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import {
  createFlowIR,
  createFlowTypeScript,
  serializeFlowIR,
  simulateFlow,
  validateFlowSketch,
} from "../../src/lib/botforge/flow-compiler.ts";

const validFlow = {
  name: "Support reply",
  keyword: "!help",
  reply: "Open the help page for support.",
};

test("validates required fields, limits, and control characters", () => {
  assert.deepEqual(validateFlowSketch(validFlow), {});
  assert.equal(
    validateFlowSketch({ ...validFlow, name: " " }).name,
    "required",
  );
  assert.equal(
    validateFlowSketch({ ...validFlow, keyword: "k".repeat(81) }).keyword,
    "too-long",
  );
  assert.equal(
    validateFlowSketch({ ...validFlow, reply: "x".repeat(2001) }).reply,
    "too-long",
  );
  assert.equal(
    validateFlowSketch({ ...validFlow, reply: "bad\u0000text" }).reply,
    "invalid-control-character",
  );
  assert.throws(
    () => createFlowIR({ ...validFlow, keyword: "" }),
    /invalid fields/i,
  );
});

test("compiles a portable IR with a visible simulation-only boundary", () => {
  const ir = createFlowIR(validFlow);
  assert.equal(ir.schemaVersion, "botforge.flow.v2");
  assert.equal(ir.adapter.id, "discord");
  assert.equal(ir.adapter.officialApiOnly, true);
  assert.deepEqual(
    ir.nodes.map((node) => node.type),
    ["trigger.message.received", "condition.text.contains", "action.message.send"],
  );
  assert.equal(ir.nodes[1].caseSensitive, false);
  assert.equal(ir.execution.mode, "simulation-only");
  assert.equal(ir.execution.credentialPolicy, "external-runtime-environment");
  assert.deepEqual(ir.execution.requiredCapabilities, ["message.read", "message.send"]);
  assert.equal("token" in ir, false);
  assert.deepEqual(JSON.parse(serializeFlowIR(validFlow)), ir);
});

test("simulates case-insensitive matches and clean no-match results", () => {
  assert.deepEqual(simulateFlow(validFlow, "Could you show !HELP?"), {
    matched: true,
    reply: validFlow.reply,
    explanation: "keyword-found",
  });
  assert.deepEqual(simulateFlow(validFlow, "hello there"), {
    matched: false,
    reply: null,
    explanation: "keyword-not-found",
  });
});

test("generates safe TypeScript string literals for user-authored content", () => {
  const maliciousLooking = {
    name: 'Flow "one"',
    keyword: '"; throw new Error("no"); //',
    reply: "line one\n</script>\nline three",
  };
  const source = createFlowTypeScript(maliciousLooking);
  assert.ok(source.includes('flowName = "Flow \\"one\\""'));
  assert.ok(source.includes(JSON.stringify(maliciousLooking.keyword)));
  assert.ok(source.includes(JSON.stringify(maliciousLooking.reply)));
  assert.equal(source.includes("\n</script>\n"), false);
  assert.equal(source.includes("not a connected bot runtime"), true);
  const compiled = ts.transpileModule(source, { reportDiagnostics: true });
  assert.equal(
    compiled.diagnostics?.some(
      (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
    ),
    false,
  );
});
