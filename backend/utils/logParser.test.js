const assert = require("node:assert/strict");
const test = require("node:test");
const { parseLogText } = require("./logParser");

test("parses timestamp-free SSH failure lines and identifies brute force", () => {
  const result = parseLogText(
    [
      "Failed password for root from 192.168.1.45",
      "Failed password for alice from 192.168.1.45 port 22 ssh2",
      "Failed password for root from 192.168.1.45 port 22 ssh2"
    ].join("\n")
  );

  assert.equal(result.totalLines, 3);
  assert.equal(result.failedAttempts, 3);
  assert.deepEqual(result.uniqueSuspiciousIPs, ["192.168.1.45"]);
  assert.equal(result.riskLevel, "Critical");
  assert.deepEqual(
    result.alerts.map((alert) => alert.attackType).sort(),
    ["Brute-Force", "Credential Stuffing", "Privileged Account Targeting"].sort()
  );
});

test("detects credential stuffing from two distinct usernames on one IP", () => {
  const result = parseLogText(
    [
      "Failed password for alice from 192.0.2.10",
      "Failed password for bob from 192.0.2.10"
    ].join("\n")
  );

  assert.equal(result.failedAttempts, 2);
  assert.equal(result.riskLevel, "High");
  assert.equal(result.alerts.length, 1);
  assert.equal(result.alerts[0].attackType, "Credential Stuffing");
  assert.equal(result.alerts[0].count, 2);
});

test("detects privileged targeting alone at medium risk", () => {
  const result = parseLogText(
    "Failed password for admin from 198.51.100.5"
  );

  assert.equal(result.riskLevel, "Medium");
  assert.equal(result.alerts[0].severity, "Medium");
  assert.deepEqual(result.uniqueSuspiciousIPs, ["198.51.100.5"]);
});

test("uses high risk for brute force and low risk when no alert is found", () => {
  const bruteForce = parseLogText(
    [
      "Failed password for alice from 203.0.113.7",
      "Failed password for alice from 203.0.113.7",
      "Failed password for alice from 203.0.113.7"
    ].join("\n")
  );
  const lowRisk = parseLogText("Accepted password for alice from 203.0.113.7");

  assert.equal(bruteForce.riskLevel, "High");
  assert.equal(bruteForce.alerts[0].attackType, "Brute-Force");
  assert.equal(lowRisk.riskLevel, "Low");
  assert.equal(lowRisk.failedAttempts, 0);
});

test("ignores malformed lines and non-string input without throwing", () => {
  const result = parseLogText([
    "unparseable line",
    "Failed password for bob from not-an-ip",
    `Failed password for ${"x".repeat(129)} from 192.0.2.1`
  ].join("\n"));

  assert.equal(result.totalLines, 3);
  assert.equal(result.failedAttempts, 0);
  assert.equal(parseLogText(null).riskLevel, "Low");
});

test("counts invalid-user SSH failures as privileged attempts when targeted", () => {
  const result = parseLogText("Invalid user root from 203.0.113.10 port 22");

  assert.equal(result.failedAttempts, 1);
  assert.equal(result.riskLevel, "Medium");
  assert.equal(result.alerts[0].attackType, "Privileged Account Targeting");
});
