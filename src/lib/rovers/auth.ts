export function extractBearerToken(authorization: string | null): string {
  if (!authorization) return "";
  const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
  return match?.[1]?.trim() || "";
}
