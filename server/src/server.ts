/** @file Application entry point that connects to MongoDB and starts the HTTP server. */
import app from "./app/app.js";
import connectDB from "./config/db.js";
import env from "./config/env.js";

/** Starts the HTTP server after invoking the MongoDB connection setup. */
try {
  await connectDB();
} catch {
  console.error("Failed to connect to MongoDB. Shutting down.");
  process.exit(1);
}

app.listen(env.port, () => {
  // Log only after the HTTP listener has started successfully.
  console.log(`Server running on port ${env.port}`);
});
