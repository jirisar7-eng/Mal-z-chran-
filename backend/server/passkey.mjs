/**
 * Passkey (WebAuthn) pro rodičovský účet — vlastní ověření bez
 * externí závislosti (node:crypto). Podporované algoritmy:
 * ES256 (-7, P-256), RS256 (-257), EdDSA (-8, Ed25519).
 * Attestation "none" (vyžadujeme ji v options) — veřejný klíč se
 * bere z attested credential data, podpis při přihlášení se ověřuje
 * proti němu. Soukromý klíč nikdy neopouští zařízení rodiče;
 * v DB je jen veřejný klíč (JWK), id credentialu a sign count.
 *
 * RP ID: env PASSKEY_RP_ID, výchozí zachranar.tatovacesta.cz.
 * Povolené originy: env PASSKEY_ORIGINS (čárkou oddělené),
 * výchozí https://zachranar.tatovacesta.cz.
 * Challenge: náhodná, platnost 5 minut, jednorázová, v DB jen otisk.
 */
import {
  randomBytes,
  createHash,
  createPublicKey,
  verify as cryptoVerify,
  constants,
} from "node:crypto";

export const PASSKEY_RP_ID = process.env.PASSKEY_RP_ID ?? "zachranar.tatovacesta.cz";
export const PASSKEY_RP_NAME = "Bezpečně se Samem";
export const PASSKEY_ORIGINS = (process.env.PASSKEY_ORIGINS ?? "https://zachranar.tatovacesta.cz")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

export function createPasskeyTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS passkey_credentials (
      credential_id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      public_key_jwk TEXT NOT NULL,
      alg INTEGER NOT NULL,
      sign_count INTEGER NOT NULL DEFAULT 0,
      transports TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_used_at TEXT
    );
    CREATE TABLE IF NOT EXISTS passkey_challenges (
      challenge_hash TEXT PRIMARY KEY,
      purpose TEXT NOT NULL,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_passkey_user ON passkey_credentials(user_id);
  `);
}

export const b64url = (buf) => Buffer.from(buf).toString("base64url");
export function fromB64url(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error("Neplatné base64url kódování");
  }
  return Buffer.from(value, "base64url");
}

function hashChallenge(challenge) {
  return createHash("sha256").update(challenge).digest("hex");
}

/** Nová challenge pro daný účel; vrací base64url řetězec pro klienta. */
export function createPasskeyChallenge(db, purpose, userId = null) {
  const challenge = b64url(randomBytes(32));
  const expires = new Date(Date.now() + 5 * 60 * 1000).toISOString().slice(0, 19).replace("T", " ");
  db.prepare(
    "INSERT INTO passkey_challenges (challenge_hash, purpose, user_id, expires_at) VALUES (?, ?, ?, ?)",
  ).run(hashChallenge(challenge), purpose, userId, expires);
  return challenge;
}

/**
 * Jednorázové spotřebování challenge z clientDataJSON. Vrací řádek
 * (purpose, user_id) nebo null. Challenge se maže i při neúspěchu
 * dalšího ověření — volající ji spotřebuje jako první krok.
 */
export function consumePasskeyChallenge(db, challenge, purpose) {
  if (typeof challenge !== "string" || !challenge) return null;
  const hash = hashChallenge(challenge);
  const row = db
    .prepare(
      "SELECT purpose, user_id AS userId FROM passkey_challenges WHERE challenge_hash = ? AND expires_at > datetime('now')",
    )
    .get(hash);
  db.prepare("DELETE FROM passkey_challenges WHERE challenge_hash = ?").run(hash);
  if (!row || row.purpose !== purpose) return null;
  return row;
}

// ── Minimální CBOR dekodér (attestationObject + COSE klíč) ─────────
export function decodeCbor(buf, offset = 0) {
  let pos = offset;
  const readByte = () => {
    if (pos >= buf.length) throw new Error("CBOR: neočekávaný konec");
    return buf[pos++];
  };
  const readArg = (info) => {
    if (info < 24) return info;
    if (info === 24) return readByte();
    if (info === 25) {
      const v = buf.readUInt16BE(pos);
      pos += 2;
      return v;
    }
    if (info === 26) {
      const v = buf.readUInt32BE(pos);
      pos += 4;
      return v;
    }
    if (info === 27) {
      const v = buf.readBigUInt64BE(pos);
      pos += 8;
      if (v > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("CBOR: příliš velké číslo");
      return Number(v);
    }
    if (info === 31) return -1; // indefinite
    throw new Error("CBOR: neplatná délka");
  };
  const decode = () => {
    const initial = readByte();
    const major = initial >> 5;
    const info = initial & 0x1f;
    switch (major) {
      case 0:
        return readArg(info);
      case 1:
        return -1 - readArg(info);
      case 2:
      case 3: {
        const chunks = [];
        const len = readArg(info);
        if (len === -1) {
          for (;;) {
            if (buf[pos] === 0xff) {
              pos++;
              break;
            }
            chunks.push(decode());
          }
        } else {
          if (pos + len > buf.length) throw new Error("CBOR: neočekávaný konec řetězce");
          chunks.push(buf.subarray(pos, pos + len));
          pos += len;
        }
        const joined = Buffer.concat(chunks.map((c) => (Buffer.isBuffer(c) ? c : Buffer.from(String(c)))));
        return major === 2 ? joined : joined.toString("utf8");
      }
      case 4: {
        const len = readArg(info);
        const arr = [];
        if (len === -1) {
          while (buf[pos] !== 0xff) arr.push(decode());
          pos++;
        } else {
          for (let i = 0; i < len; i++) arr.push(decode());
        }
        return arr;
      }
      case 5: {
        const len = readArg(info);
        const map = new Map();
        const put = () => {
          const k = decode();
          map.set(k, decode());
        };
        if (len === -1) {
          while (buf[pos] !== 0xff) put();
          pos++;
        } else {
          for (let i = 0; i < len; i++) put();
        }
        return map;
      }
      case 6:
        readArg(info); // tag — hodnota následuje
        return decode();
      case 7: {
        if (info === 20) return false;
        if (info === 21) return true;
        if (info === 22) return null;
        if (info === 23) return undefined;
        if (info === 25) {
          // float16
          const half = buf.readUInt16BE(pos);
          pos += 2;
          const sign = half >> 15 ? -1 : 1;
          const exp = (half >> 10) & 0x1f;
          const frac = half & 0x3ff;
          if (exp === 0) return sign * (frac / 1024) * 2 ** -14;
          if (exp === 31) return frac ? NaN : sign * Infinity;
          return sign * (1 + frac / 1024) * 2 ** (exp - 15);
        }
        if (info === 26) {
          const v = buf.readFloatBE(pos);
          pos += 4;
          return v;
        }
        if (info === 27) {
          const v = buf.readDoubleBE(pos);
          pos += 8;
          return v;
        }
        if (info === 31) throw new Error("CBOR: neočekávaný break");
        return readArg(info);
      }
      default:
        throw new Error("CBOR: neznámý typ");
    }
  };
  const value = decode();
  return { value, bytesRead: pos - offset };
}

/** COSE veřejný klíč (Map) → JWK + alg. Podporuje ES256/RS256/EdDSA. */
export function coseToJwk(cose) {
  if (!(cose instanceof Map)) throw new Error("COSE klíč není mapa");
  const kty = cose.get(1);
  const alg = cose.get(3);
  if (kty === 2 && alg === -7) {
    // EC2 P-256
    if (cose.get(-1) !== 1) throw new Error("Nepodporovaná EC křivka");
    const x = cose.get(-2);
    const y = cose.get(-3);
    if (!Buffer.isBuffer(x) || !Buffer.isBuffer(y) || x.length !== 32 || y.length !== 32) {
      throw new Error("Neplatný EC veřejný klíč");
    }
    return { alg, jwk: { kty: "EC", crv: "P-256", x: b64url(x), y: b64url(y) } };
  }
  if (kty === 1 && alg === -8) {
    // OKP Ed25519
    if (cose.get(-1) !== 6) throw new Error("Nepodporovaná OKP křivka");
    const x = cose.get(-2);
    if (!Buffer.isBuffer(x) || x.length !== 32) throw new Error("Neplatný Ed25519 veřejný klíč");
    return { alg, jwk: { kty: "OKP", crv: "Ed25519", x: b64url(x) } };
  }
  if (kty === 3 && alg === -257) {
    const n = cose.get(-1);
    const e = cose.get(-2);
    if (!Buffer.isBuffer(n) || !Buffer.isBuffer(e)) throw new Error("Neplatný RSA veřejný klíč");
    return { alg, jwk: { kty: "RSA", n: b64url(n), e: b64url(e) } };
  }
  throw new Error("Nepodporovaný typ passkey klíče");
}

/** Rozparsuje authenticatorData. */
export function parseAuthData(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 37) throw new Error("Příliš krátká authenticatorData");
  const rpIdHash = buf.subarray(0, 32);
  const flags = buf[32];
  const signCount = buf.readUInt32BE(33);
  let offset = 37;
  let credentialId = null;
  let publicKey = null;
  if (flags & 0x40) {
    // AT: attested credential data
    if (buf.length < offset + 18) throw new Error("Chybí attested credential data");
    offset += 16; // AAGUID
    const credLen = buf.readUInt16BE(offset);
    offset += 2;
    if (buf.length < offset + credLen) throw new Error("Chybí credential id");
    credentialId = buf.subarray(offset, offset + credLen);
    offset += credLen;
    const { value: cose, bytesRead } = decodeCbor(buf, offset);
    publicKey = coseToJwk(cose);
    offset += bytesRead;
  }
  return {
    rpIdHash,
    userPresent: !!(flags & 0x01),
    userVerified: !!(flags & 0x04),
    signCount,
    credentialId,
    publicKey,
  };
}

/** Ověří clientDataJSON: typ, origin, challenge (vrací challenge). */
export function parseClientData(clientDataJSON, expectedType) {
  let data;
  try {
    data = JSON.parse(clientDataJSON.toString("utf8"));
  } catch {
    throw new Error("Neplatná clientDataJSON");
  }
  if (data.type !== expectedType) throw new Error("Špatný typ WebAuthn operace");
  if (!PASSKEY_ORIGINS.includes(data.origin)) throw new Error("Nepovolený origin");
  if (typeof data.challenge !== "string" || !data.challenge) throw new Error("Chybí challenge");
  return data;
}

function checkRpAndPresence(authData) {
  const expected = createHash("sha256").update(PASSKEY_RP_ID).digest();
  if (!authData.rpIdHash.equals(expected)) throw new Error("Passkey patří jiné doméně (RP ID)");
  if (!authData.userPresent) throw new Error("Chybí potvrzení přítomnosti uživatele");
}

/**
 * Ověří registraci (attestation "none"). Vrací
 * { credentialId, publicKeyJwk, alg, signCount, challenge }.
 */
export function verifyPasskeyRegistration({ clientDataJSON, attestationObject }) {
  const clientData = parseClientData(clientDataJSON, "webauthn.create");
  const { value: att } = decodeCbor(attestationObject);
  if (!(att instanceof Map)) throw new Error("Neplatný attestationObject");
  const fmt = att.get("fmt");
  if (fmt !== "none") throw new Error("Podporovaná je jen attestation none");
  const authDataBuf = att.get("authData");
  if (!Buffer.isBuffer(authDataBuf)) throw new Error("Chybí authData");
  const authData = parseAuthData(authDataBuf);
  checkRpAndPresence(authData);
  if (!authData.credentialId || !authData.publicKey) {
    throw new Error("Registrace neobsahuje veřejný klíč");
  }
  return {
    credentialId: b64url(authData.credentialId),
    publicKeyJwk: authData.publicKey.jwk,
    alg: authData.publicKey.alg,
    signCount: authData.signCount,
    challenge: clientData.challenge,
  };
}

/**
 * Ověří přihlášení (assertion): podpis přes
 * authenticatorData || SHA-256(clientDataJSON) uloženým veřejným
 * klíčem. Vrací { challenge, signCount }.
 */
export function verifyPasskeyAssertion({ clientDataJSON, authenticatorData, signature, publicKeyJwk, alg }) {
  const clientData = parseClientData(clientDataJSON, "webauthn.get");
  const authData = parseAuthData(authenticatorData);
  checkRpAndPresence(authData);
  const signed = Buffer.concat([
    authenticatorData,
    createHash("sha256").update(clientDataJSON).digest(),
  ]);
  const key = createPublicKey({ key: publicKeyJwk, format: "jwk" });
  let valid = false;
  if (alg === -7) {
    valid = cryptoVerify("sha256", signed, { key, dsaEncoding: "ieee-p1363" }, signature);
  } else if (alg === -257) {
    valid = cryptoVerify("sha256", signed, { key, padding: constants.RSA_PKCS1_PADDING }, signature);
  } else if (alg === -8) {
    valid = cryptoVerify(null, signed, key, signature);
  } else {
    throw new Error("Nepodporovaný algoritmus passkey");
  }
  if (!valid) throw new Error("Podpis passkey nesouhlasí");
  return { challenge: clientData.challenge, signCount: authData.signCount };
}
