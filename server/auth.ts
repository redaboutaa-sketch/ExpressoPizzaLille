import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";
import type { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import type { IStorage } from "./storage";
import { pool } from "./db";

const isProduction = process.env.NODE_ENV === "production";

// Hachage factice : la comparaison bcrypt est toujours effectuée, même pour un
// utilisateur inconnu, afin de ne pas révéler l'existence d'un compte.
const DUMMY_HASH = bcrypt.hashSync("unused-dummy-password", 10);

export function setupAuth(app: Express, storage: IStorage) {
  const sessionSecret = process.env.SESSION_SECRET;
  if (isProduction && (!sessionSecret || sessionSecret.length < 32)) {
    throw new Error("SESSION_SECRET (>= 32 caractères) est obligatoire en production");
  }

  // Derrière Traefik : nécessaire pour les cookies « secure » et l'IP réelle du client.
  app.set("trust proxy", parseInt(process.env.TRUST_PROXY_HOPS || "1", 10));

  const PgStore = connectPgSimple(session);

  app.use(
    session({
      // Sessions persistantes en base : survivent aux redémarrages et reconstructions.
      store: new PgStore({ pool, tableName: "user_sessions", createTableIfMissing: true }),
      name: "epl.sid",
      secret: sessionSecret || "dev-only-insecure-secret-do-not-use-in-production",
      resave: false,
      saveUninitialized: false,
      rolling: true,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction && process.env.COOKIE_SECURE !== "false",
        maxAge: 8 * 60 * 60 * 1000,
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        const isValid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
        if (!user || !isValid) {
          // Message générique : ne pas indiquer si c'est l'identifiant ou le mot de passe.
          return done(null, false, { message: "Identifiants incorrects" });
        }
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user ?? false);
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

// Liste facultative de comptes administrateurs supplémentaires (variable d'environnement).
// Par défaut vide : seul le drapeau is_admin en base fait foi.
const ADMIN_USERNAMES = (process.env.ADMIN_USERNAMES || "")
  .split(",")
  .map((u) => u.trim())
  .filter(Boolean);

export function isAdminUser(user: any): boolean {
  return !!(user?.isAdmin || (user?.username && ADMIN_USERNAMES.includes(user.username)));
}

export function requireAdmin(req: any, res: any, next: any) {
  if (req.isAuthenticated() && isAdminUser(req.user)) {
    return next();
  }
  res.status(403).json({ error: "Accès interdit - Admin uniquement" });
}

// ─── Limitation des tentatives de connexion (en mémoire, par IP et par identifiant) ───
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = parseInt(process.env.LOGIN_MAX_ATTEMPTS || "5", 10);
const attempts = new Map<string, { count: number; first: number }>();

function keysFor(req: Request): string[] {
  const username = typeof req.body?.username === "string" ? req.body.username.toLowerCase().slice(0, 64) : "";
  return [`ip:${req.ip}`, `user:${username}`];
}

export function loginRateLimit(req: Request, res: Response, next: NextFunction) {
  const now = Date.now();
  for (const k of keysFor(req)) {
    const a = attempts.get(k);
    if (a && now - a.first < WINDOW_MS && a.count >= MAX_ATTEMPTS) {
      const retry = Math.ceil((a.first + WINDOW_MS - now) / 1000);
      res.setHeader("Retry-After", String(retry));
      return res.status(429).json({ error: "Trop de tentatives. Réessayez plus tard." });
    }
  }
  next();
}

export function recordLoginFailure(req: Request) {
  const now = Date.now();
  for (const k of keysFor(req)) {
    const a = attempts.get(k);
    if (!a || now - a.first >= WINDOW_MS) attempts.set(k, { count: 1, first: now });
    else a.count++;
  }
  if (attempts.size > 10_000) {
    attempts.forEach((v, k) => {
      if (now - v.first >= WINDOW_MS) attempts.delete(k);
    });
  }
}

export function clearLoginFailures(req: Request) {
  for (const k of keysFor(req)) attempts.delete(k);
}

// ─── Protection CSRF ─────────────────────────────────────────────────────────
// Les requêtes de modification de l'API doivent être en JSON : un formulaire d'un
// site tiers ne peut pas envoyer ce type de contenu sans requête CORS préalable
// (refusée, aucune en-tête CORS n'étant émise). Complète le cookie SameSite=Lax.
export function requireJsonForMutations(req: Request, res: Response, next: NextFunction) {
  // DELETE est exclu : un formulaire HTML ne peut émettre que GET/POST.
  if (["POST", "PUT", "PATCH"].includes(req.method) && req.path.startsWith("/api/")) {
    if (!req.is("application/json")) {
      return res.status(415).json({ error: "Content-Type application/json requis" });
    }
  }
  next();
}
