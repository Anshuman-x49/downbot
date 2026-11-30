/** @file Provides bcrypt helpers for hashing and verifying passwords and tokens. */
import bcrypt from "bcryptjs";

/** Generates a salt used to hash passwords and tokens. */
function generateSalt() {
  // Ten rounds set the work factor used by bcrypt for these hashes.
  return bcrypt.genSalt(10);
}

/** Returns a bcrypt hash of the supplied value. */
async function hash({ input }: { input: string }):Promise<string> {
  const salt = await generateSalt();
  // A fresh salt ensures identical inputs do not produce identical hashes.
  return await bcrypt.hash(input, salt);
}

/** Compares a supplied value with its stored bcrypt hash. */
async function verify({
  userInput,
  userData,
}: {
  userInput: string;
  userData: string;
}): Promise<Boolean> {
  // Compare the submitted value without exposing the stored hash.
  return await bcrypt.compare(userInput, userData);
}

export { hash, verify };
