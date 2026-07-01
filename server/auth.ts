import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";
import type { Express } from "express";
import session from "express-session";
import type { IStorage } from "./storage";
import type { User } from "@shared/schema";

export function setupAuth(app: Express, storage: IStorage) {
  const sessionSecret = process.env.SESSION_SECRET || "expresso-pizza-secret-key-development";
  
  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000,
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Nom d'utilisateur incorrect" });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
          return done(null, false, { message: "Mot de passe incorrect" });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}

declare global {
  namespace Express {
    interface User {
      id: string;
      username: string;
      password: string;
      isAdmin: boolean;
    }
  }
}

export function requireAuth(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: "Non autorisé" });
}

const ADMIN_USERNAMES = (process.env.ADMIN_USERNAMES || "admin").split(",").map(u => u.trim());

export function isAdminUser(user: any): boolean {
  return !!(user?.isAdmin || ADMIN_USERNAMES.includes(user?.username));
}

export function requireAdmin(req: any, res: any, next: any) {
  if (req.isAuthenticated() && isAdminUser(req.user)) {
    return next();
  }
  res.status(403).json({ error: "Accès interdit - Admin uniquement" });
}
