import { timingSafeEqual } from "node:crypto";
import { json, text } from "./http.js";

const UNAUTHORIZED_RESPONSE = {
  code: "UNAUTHORIZED",
  message: "Invalid token"
} as const;

const toBuffer = (value: string): Buffer => Buffer.from(value, "utf8");

const safeEqual = (left: string, right: string): boolean => {
  const leftBuffer = toBuffer(left);
  const rightBuffer = toBuffer(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
};

const decodeBasicCredentials = (
  authorization: string | null
): { username: string; password: string } | null => {
  if (!authorization) {
    return null;
  }

  const [scheme, encoded] = authorization.trim().split(/\s+/, 2);
  if (!scheme || !encoded || scheme.toLowerCase() !== "basic") {
    return null;
  }

  try {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    const separatorIndex = decoded.indexOf(":");

    if (separatorIndex === -1) {
      return null;
    }

    return {
      username: decoded.slice(0, separatorIndex),
      password: decoded.slice(separatorIndex + 1)
    };
  } catch {
    return null;
  }
};

export const ensureBearerAuth = (
  authorization: string | null,
  expectedToken?: string
): Response | null => {
  if (!expectedToken) {
    return json(UNAUTHORIZED_RESPONSE, { status: 401 });
  }

  const [scheme, token] = authorization?.trim().split(/\s+/, 2) ?? [];
  if (!scheme || !token || scheme.toLowerCase() !== "bearer") {
    return json(UNAUTHORIZED_RESPONSE, { status: 401 });
  }

  if (!safeEqual(token, expectedToken)) {
    return json(UNAUTHORIZED_RESPONSE, { status: 401 });
  }

  return null;
};

export const ensureDocsBasicAuth = (
  authorization: string | null,
  username: string,
  password?: string
): Response | null => {
  if (!password) {
    return text("DOCS_PASSWORD is not configured", { status: 500 });
  }

  const credentials = decodeBasicCredentials(authorization);
  if (
    !credentials ||
    !safeEqual(credentials.username, username) ||
    !safeEqual(credentials.password, password)
  ) {
    return text("Unauthorized", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Docs"'
      }
    });
  }

  return null;
};
