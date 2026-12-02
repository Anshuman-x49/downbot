import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import env from "./env.js";
import {
  createUser,
  findUserByEmail,
  findUserByGoogleId,
} from "../DAO/user.dao.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: env.googleClientId,
      clientSecret: env.googleClientSecret,
      callbackURL: env.googleCallbackUrl,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const rawEmail = profile.emails?.[0]?.value?.trim().toLowerCase();
        if (!rawEmail) {
          return done(new Error("Google account did not provide an email address"));
        }

        let user =
          (await findUserByGoogleId(profile.id)) ??
          (await findUserByEmail({ email: rawEmail }));

        if (user) {
          return done(null, user);
        }

        const rawName = (profile.displayName ?? "").trim();
        const emailPrefix = rawEmail.split("@")[0]?.trim() ?? "";
        const baseName =
          rawName.length >= 3
            ? rawName
            : emailPrefix.length >= 3
              ? emailPrefix
              : "Google User";

        user = await createUser({
          googleId: profile.id,
          email: rawEmail,
          name: baseName.slice(0, 50),
          authProvider: "google",
        });

        return done(null, user);
      } catch (error) {
        return done(error as Error);
      }
    },
  ),
);

export default passport;
