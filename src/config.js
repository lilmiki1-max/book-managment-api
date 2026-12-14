export function getPort(env = process.env) {
  if (env.PORT === undefined || env.PORT === "") {
    return 3000;
  }

  const parsed = Number(env.PORT);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid PORT value: "${env.PORT}". Expected an integer between 1 and 65535.`);
  }

  return parsed;
}