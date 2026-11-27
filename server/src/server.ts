import app from "./app/app.js";
import connectDB from "./config/db.js";
import env from "./config/env.js";

/** Starts the HTTP server after invoking the MongoDB connection setup. */
const port = env.port;

await connectDB();
app.listen(port, () => {
  // Log only after the HTTP listener has started successfully.
  console.log(`Server running on port ${port}`);
});
