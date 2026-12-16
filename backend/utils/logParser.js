const net = require("node:net");

const BRUTE_FORCE_THRESHOLD = 3;
const CREDENTIAL_STUFFING_THRESHOLD = 2;
const ATTACK_TYPES = {
  BRUTE_FORCE: "Brute-Force",
  CREDENTIAL_STUFFING: "Credential Stuffing",
  PRIVILEGED_TARGETING: "Privileged Account Targeting"
};

function parseFailedAttempt(line) {
  const failedPassword = line.match(
    /Failed password for (?:invalid user )?(\S+) from ([^\s]+)(?: port \d+)?/i
  );
  const invalidUser = line.match(
    /Invalid user (\S+) from ([^\s]+)(?: port \d+)?/i
  );
  const pamFailure = line.match(
    /authentication failure;.*?\brhost=([^\s]+).*?\buser=(\S+)/i
  );

  const username = failedPassword?.[1] || invalidUser?.[1] || pamFailure?.[2];
  const ip = failedPassword?.[2] || invalidUser?.[2] || pamFailure?.[1];
  if (!username || username.length > 128 || !ip || net.isIP(ip) === 0) {
    return null;
  }

  return { ip, username };
}

function parseLogText(rawLogs) {
  const failuresByIp = new Map();
  let totalLines = 0;

  if (typeof rawLogs !== "string") {
    return createReportData(totalLines, failuresByIp);
  }

  for (const line of rawLogs.split(/\r?\n/)) {
    if (!line.trim()) {
      continue;
    }

    totalLines += 1;
    const attempt = parseFailedAttempt(line);
    if (!attempt) {
      continue;
    }

    const attempts = failuresByIp.get(attempt.ip) || [];
    attempts.push(attempt.username);
    failuresByIp.set(attempt.ip, attempts);
  }

  return createReportData(totalLines, failuresByIp);
}

function createReportData(totalLines, failuresByIp) {
  const alerts = [];

  for (const [ip, usernames] of failuresByIp) {
    const distinctUsernames = [...new Set(usernames.map((name) => name.toLowerCase()))];
    const privilegedUsernames = [
      ...new Set(
        usernames.filter((name) => ["root", "admin"].includes(name.toLowerCase()))
      )
    ];

    if (usernames.length >= BRUTE_FORCE_THRESHOLD) {
      alerts.push({
        ip,
        attackType: ATTACK_TYPES.BRUTE_FORCE,
        severity: "High",
        count: usernames.length,
        details: `${usernames.length} failed authentication attempts from ${ip}.`
      });
    }

    if (distinctUsernames.length >= CREDENTIAL_STUFFING_THRESHOLD) {
      alerts.push({
        ip,
        attackType: ATTACK_TYPES.CREDENTIAL_STUFFING,
        severity: "High",
        count: distinctUsernames.length,
        details: `Attempts targeted ${distinctUsernames.length} distinct usernames from ${ip}.`
      });
    }

    if (privilegedUsernames.length > 0) {
      alerts.push({
        ip,
        attackType: ATTACK_TYPES.PRIVILEGED_TARGETING,
        severity: "Medium",
        count: privilegedUsernames.length,
        details: `Privileged account attempt(s): ${privilegedUsernames.join(", ")}.`
      });
    }
  }

  const attackTypes = new Set(alerts.map((alert) => alert.attackType));
  let riskLevel = "Low";
  if (attackTypes.size >= 2) {
    riskLevel = "Critical";
  } else if (attackTypes.has(ATTACK_TYPES.BRUTE_FORCE) ||
      attackTypes.has(ATTACK_TYPES.CREDENTIAL_STUFFING)) {
    riskLevel = "High";
  } else if (attackTypes.has(ATTACK_TYPES.PRIVILEGED_TARGETING)) {
    riskLevel = "Medium";
  }

  const uniqueSuspiciousIPs = [...new Set(alerts.map((alert) => alert.ip))];
  const failedAttempts = [...failuresByIp.values()].reduce(
    (total, usernames) => total + usernames.length,
    0
  );

  return {
    totalLines,
    failedAttempts,
    uniqueSuspiciousIPs,
    alerts,
    riskLevel
  };
}

module.exports = {
  analyzeLogText: parseLogText,
  parseLogText
};
