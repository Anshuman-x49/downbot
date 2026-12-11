/** @file Loads, validates, and exports the application's environment configuration. */
import "dotenv/config";

/** Reads a required environment variable, throwing if missing or blank. */
function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variables: ${name}`);
  }
  return value;
}

const nodeEnv = requireEnv("NODE_ENV");
const portRaw = requireEnv("PORT");
const mongoUri = requireEnv("MONGO_URI");
const accessTokenSecret = requireEnv("ACCESS_TOKEN_SECRET");
const refreshTokenSecret = requireEnv("REFRESH_TOKEN_SECRET");
const groqApiKey = requireEnv("GROQ_API_KEY");
const cohereApiKey = requireEnv("COHERE_API_KEY");
const tavilyApiKey = requireEnv("TAVILY_API_KEY");
const googleClientId = requireEnv("GOOGLE_CLIENT_ID");
const googleClientSecret = requireEnv("GOOGLE_CLIENT_SECRET");
const googleCallbackUrl = requireEnv("GOOGLE_CALLBACK_URL");
const clientUrl = requireEnv("CLIENT_URL");

const port = Number(portRaw) || 3000;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be 1-65535");
}

if (!/^mongodb(\+srv)?:\/\/\S+$/.test(mongoUri)) {
  throw new Error("MONGO_URI must be a MongoDB connection string");
}

for (const [key, secret] of [
  ["ACCESS_TOKEN_SECRET", accessTokenSecret],
  ["REFRESH_TOKEN_SECRET", refreshTokenSecret],
] as const) {
  if (secret.length < 32) {
    throw new Error(`${key} must contain at least 32 characters`);
  }
}

if (accessTokenSecret === refreshTokenSecret) {
  throw new Error("Access and refresh token secrets must be different");
}

if (!cohereApiKey.startsWith("cohere_")) {
  console.warn(
    "COHERE_API_KEY does not start with the expected cohere_ prefix",
  );
}

if (!tavilyApiKey.startsWith("tvly-")) {
  console.warn("TAVILY_API_KEY does not start with the expected tvly_ prefix");
}

if (!groqApiKey.startsWith("gsk_")) {
  console.warn("GROQ_API_KEY does not start with the expected gsk_ prefix");
}

const env = Object.freeze({
  nodeEnv,
  port,
  mongoUri,
  accessTokenSecret,
  refreshTokenSecret,
  groqApiKey,
  cohereApiKey,
  tavilyApiKey,
  googleClientId,
  googleClientSecret,
  googleCallbackUrl,
  clientUrl,
});

export default env;
