import "dotenv/config";

/** Environment variables required before the application can start. */
const requiredEnv = [
  "NODE_ENV",
  "PORT",
  "MONGO_URI",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
];

for (const envName of requiredEnv) {
  // Fail fast when a required setting is absent or contains only whitespace.
  if (!process.env[envName]?.trim()) {
    throw new Error(`Missing required environment variables: ${envName}`);
  }
}

const env = {
  nodeEnv: process.env.NODE_ENV,
  port: process.env.PORT,
  mongoUri: process.env.MONGO_URI,
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
};

export default env;
