import { createHmac } from "node:crypto";

type SignInput = {
  secretId: string;
  secretKey: string;
  source?: string;
  datetime?: string;
};

export type SignResult = {
  authorization: string;
  xDate: string;
  xSource: string;
};

const normalizeDate = (input?: string): string => {
  if (!input) {
    return new Date().toUTCString();
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid datetime");
  }

  return parsed.toUTCString();
};

export const buildTencentApigwSignature = (
  input: SignInput
): SignResult => {
  const xSource = input.source?.trim() || "market";
  const xDate = normalizeDate(input.datetime);
  const signingText = `x-date: ${xDate}\nx-source: ${xSource}`;
  const signature = createHmac("sha1", input.secretKey)
    .update(signingText)
    .digest("base64");

  return {
    authorization: `hmac id="${input.secretId}", algorithm="hmac-sha1", headers="x-date x-source", signature="${signature}"`,
    xDate,
    xSource
  };
};
