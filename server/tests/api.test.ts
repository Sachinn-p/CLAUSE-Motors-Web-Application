import assert from "node:assert/strict";
import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { createConfig } from "../src/config/env.js";
import { hashPasswordParts } from "../src/services/authService.js";
import {
  isValidImageFilename,
  resolveSafeImagePath,
  saveUploadedJpeg,
} from "../src/utils/imageStorage.js";
import {
  categorySchema,
  changePasswordSchema,
  siteSettingsSchema,
  vehicleSchema,
} from "../src/validators/schemas.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");

interface ApiCallResult {
  res: Response;
  json: {
    success?: boolean;
    data?: Record<string, any>;
    error?: { code: string; message: string };
  } | null;
}

test("env validation enforces HTTPS SITE_URL when LIVE=yes", () => {
  assert.throws(
    () => createConfig({ LIVE: "yes", SITE_URL: "http://example.com" }),
    /https:\/\//i,
  );
  const cfg = createConfig({ LIVE: "yes", SITE_URL: "https://example.com" });
  assert.equal(cfg.live, true);
  assert.equal(cfg.isHttps, true);
  assert.equal(cfg.origin, "https://example.com");
});

test("validators accept valid inputs and reject invalid ones", () => {
  assert.equal(categorySchema.parse({ name: " E-Loader " }).name, "E-Loader");
  assert.throws(() => categorySchema.parse({ name: "   " }));

  const validSite = siteSettingsSchema.parse({
    phone: "917047289488",
    whatsapp: "917047289488",
    email: "hello@clause.example",
    map: "https://maps.app.goo.gl/abc123",
    address: "West Bengal",
    hours: "9 AM - 6 PM",
    about: "CLAUSE EV",
  });
  assert.equal(validSite.phone, "917047289488");
  assert.throws(() => siteSettingsSchema.parse({ ...validSite, phone: "12345" }));
  assert.throws(() => siteSettingsSchema.parse({ ...validSite, map: "http://evil.example" }));
  assert.throws(() => siteSettingsSchema.parse({ ...validSite, email: "not-an-email" }));

  const sampleObjectId = new mongoose.Types.ObjectId().toString();
  const validVehicle = vehicleSchema.parse({
    category: sampleObjectId,
    code: "ASI016",
    min: 145000,
    max: 155000,
    description: "Test",
    specs: { Seats: "4", Empty: "   " },
    images: ["A1.webp"],
    approved: true,
  });
  assert.deepEqual(validVehicle.specs, { Seats: "4" });
  assert.throws(() => vehicleSchema.parse({ ...validVehicle, min: 200000, max: 100000 }));
  assert.throws(() => vehicleSchema.parse({ ...validVehicle, images: [] }));

  const protoSafe = vehicleSchema.parse({
    ...validVehicle,
    specs: JSON.parse('{"__proto__":"bad","Seats":"4"}') as Record<string, string>,
  });
  assert.equal(Object.hasOwn(protoSafe.specs, "__proto__"), false);
  assert.deepEqual(protoSafe.specs, { Seats: "4" });
  assert.throws(() =>
    vehicleSchema.parse({ ...validVehicle, specs: { constructor: "bad" } }),
  );
  assert.throws(() =>
    vehicleSchema.parse({ ...validVehicle, specs: { prototype: "bad" } }),
  );

  assert.throws(() =>
    changePasswordSchema.parse({
      current: "old-password-1234",
      next: "short",
      confirm: "short",
    }),
  );
  assert.throws(() =>
    changePasswordSchema.parse({
      current: "same-password-1234",
      next: "same-password-1234",
      confirm: "same-password-1234",
    }),
  );
});

test("imageStorage rejects traversal and saves valid JPEG", () => {
  const tempDir = mkdtempSync(path.join(tmpdir(), "clause-img-"));
  try {
    assert.equal(isValidImageFilename("../secret.jpeg"), false);
    assert.equal(isValidImageFilename("A1.webp"), true);
    assert.equal(resolveSafeImagePath("../../etc/passwd", tempDir), null);
    assert.ok(resolveSafeImagePath("A1.webp", tempDir));

    const sampleJpeg = readFileSync(path.join(ROOT_DIR, "seed/D2.jpeg")).toString("base64");
    const savedName = saveUploadedJpeg(`data:image/jpeg;base64,${sampleJpeg}`, tempDir);
    assert.match(savedName, /^[0-9a-f]{64}\.jpeg$/);

    assert.throws(() => saveUploadedJpeg("data:image/png;base64,abc", tempDir));
    assert.throws(() => saveUploadedJpeg("data:image/jpeg;base64,notajpeg", tempDir));
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("hashPasswordParts returns salted scrypt payload", () => {
  const h1 = hashPasswordParts("super-secret-password");
  const h2 = hashPasswordParts("super-secret-password");
  assert.equal(h1.salt.length, 64);
  assert.equal(h1.hash.length, 128);
  assert.notEqual(h1.salt, h2.salt);
  assert.notEqual(h1.hash, h2.hash);
});

test(
  "MongoDB full API workflow: catalog, auth, updates, password change, live gating",
  { skip: !process.env.MONGODB_URI },
  async (t) => {
    const uri = new URL(process.env.MONGODB_URI!);
    uri.pathname = `/clause_test_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    const mongoUri = uri.toString();
    const tempDir = mkdtempSync(path.join(tmpdir(), "clause-e2e-"));
    const port = String(22000 + Math.floor(Math.random() * 15000));
    const url = `http://127.0.0.1:${port}`;
    const password = `test-only-${Date.now()}`;
    let child: ChildProcess | undefined;
    let cookie = "";

    async function startServer(live: boolean): Promise<void> {
      const serverEntry = path.join(ROOT_DIR, "server/src/index.ts");
      const tsxLoader = path.join(ROOT_DIR, "node_modules/tsx/dist/cli.mjs");
      child = spawn(process.execPath, [tsxLoader, serverEntry], {
        env: {
          ...process.env,
          MONGODB_URI: mongoUri,
          DATA_DIR: tempDir,
          PORT: port,
          HOST: "127.0.0.1",
          SITE_URL: live ? "https://example.org" : url,
          CORS_ORIGIN: url,
          ADMIN_PASSWORD: password,
          LIVE: live ? "yes" : "no",
        },
        stdio: ["ignore", "pipe", "pipe"],
      });

      await new Promise<void>((resolve, reject) => {
        let output = "";
        const proc = child!;
        const onData = (chunk: Buffer) => {
          output += chunk.toString();
          if (output.includes("CLAUSE server listening")) {
            cleanup();
            resolve();
          }
        };
        const onExit = (code: number | null) => {
          cleanup();
          reject(new Error(`Server exited early with code ${code}: ${output}`));
        };
        const cleanup = () => {
          proc.stdout?.off("data", onData);
          proc.off("exit", onExit);
        };
        proc.stdout?.on("data", onData);
        proc.on("exit", onExit);
      });
    }

    t.after(async () => {
      child?.kill();
      rmSync(tempDir, { recursive: true, force: true });
      await mongoose.connect(mongoUri);
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    });

    const api = async (
      route: string,
      opts: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
    ): Promise<ApiCallResult> => {
      const headers: Record<string, string> = {
        origin: url,
        ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
        ...(cookie ? { cookie } : {}),
        ...opts.headers,
      };
      const res = await fetch(`${url}${route}`, {
        method: opts.method,
        headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      });
      const json = (await res.json().catch(() => null)) as ApiCallResult["json"];
      return { res, json };
    };

    await startServer(false);

    const health = await api("/api/health");
    assert.equal(health.res.status, 200);
    assert.equal(health.json?.data?.database, "connected");

    const catalog = await api("/api/catalog");
    assert.equal(catalog.res.status, 200);
    assert.equal(catalog.json?.data?.site.phone, "917047289488");
    assert.equal(catalog.json?.data?.vehicles.length, 6);

    for (const v of catalog.json!.data!.vehicles as Array<{ images: string[] }>) {
      const imgRes = await fetch(`${url}/images/${v.images[0]}`);
      assert.equal(imgRes.status, 200);
    }

    const blocked = await api("/api/admin/categories", {
      method: "POST",
      body: { name: "Other" },
    });
    assert.equal(blocked.res.status, 401);

    const login = await api("/api/auth/login", {
      method: "POST",
      body: { password },
    });
    assert.equal(login.res.status, 200);
    cookie = login.res.headers.get("set-cookie")!.split(";")[0];

    const catOk = await api("/api/admin/categories", {
      method: "POST",
      body: { name: "Other" },
    });
    assert.equal(catOk.res.status, 201);
    const catDup = await api("/api/admin/categories", {
      method: "POST",
      body: { name: "other" },
    });
    assert.equal(catDup.res.status, 409);

    const firstVehicleId = (catalog.json!.data!.vehicles as Array<{ id: string }>)[0].id;
    assert.match(firstVehicleId, /^[0-9a-f]{24}$/);

    const updated = await api(`/api/admin/vehicles/${firstVehicleId}`, {
      method: "PUT",
      body: {
        category: catOk.json!.data!.id,
        code: "ASI016",
        min: 145100,
        max: 155000,
        description: "Verified demo",
        specs: { Seats: "4" },
        approved: true,
        images: ["A1.webp"],
      },
    });
    assert.equal(updated.res.status, 200);
    assert.equal(updated.json?.data?.min, 145100);
    assert.ok(updated.json?.data?.publishedAt);

    const jpegBase64 = readFileSync(path.join(ROOT_DIR, "seed/D2.jpeg")).toString("base64");
    const created = await api("/api/admin/vehicles", {
      method: "POST",
      body: {
        category: catOk.json!.data!.id,
        code: "NEW001",
        min: 120000,
        max: 130000,
        description: "Draft model",
        specs: {},
        approved: false,
        images: [`data:image/jpeg;base64,${jpegBase64}`],
      },
    });
    assert.equal(created.res.status, 201);

    const nextPassword = `${password}-next`;
    const pwChange = await api("/api/auth/password", {
      method: "PUT",
      body: { current: password, next: nextPassword, confirm: nextPassword },
    });
    assert.equal(pwChange.res.status, 200);

    const oldSessionCheck = await api("/api/admin/overview");
    assert.equal(oldSessionCheck.res.status, 401);

    const oldLogin = await api("/api/auth/login", {
      method: "POST",
      body: { password },
    });
    assert.equal(oldLogin.res.status, 401);

    const newLogin = await api("/api/auth/login", {
      method: "POST",
      body: { password: nextPassword },
    });
    assert.equal(newLogin.res.status, 200);
    cookie = newLogin.res.headers.get("set-cookie")!.split(";")[0];

    await api("/api/auth/logout", { method: "POST" });
    cookie = "";

    child!.kill();
    await once(child!, "exit");
    await startServer(true);

    const liveCatalog = await api("/api/catalog");
    assert.equal(liveCatalog.res.status, 200);
    assert.equal(liveCatalog.json?.data?.vehicles.length, 1);
    assert.equal(liveCatalog.json?.data?.vehicles[0].code, "ASI016");

    const draftImage = await fetch(`${url}/images/F1.webp`);
    assert.equal(draftImage.status, 404);
  },
);
