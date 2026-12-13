/**
 * Testy SMTP TLS s připnutou CA (1.18.19) — interní poštovní
 * server (poštovní server) se self-signed certifikátem jen s CN, bez SAN.
 *
 * Mock STARTTLS server běží lokálně se self-signed certifikátem
 * vygenerovaným openssl (CN=localhost, bez SAN — stejně jako
 * živý poštovní server). Ověřuje:
 *  - bez SMTP_TLS_CA_FILE se self-signed odmítne (kód v chybě),
 *  - se správnou CA odeslání projde včetně AUTH a zprávy,
 *  - se špatnou CA se odmítne,
 *  - nečitelný soubor CA odesílání vypne (fail closed).
 * Ověřování certifikátu se nikdy nevypíná.
 */
import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import tls from "node:tls";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseMailConfig, sendMail } from "./server/mail.mjs";

const dir = mkdtempSync(join(tmpdir(), "mz-mail-tls-"));
function selfSigned(name, cn) {
  const key = join(dir, `${name}-key.pem`);
  const cert = join(dir, `${name}-cert.pem`);
  execFileSync("openssl", [
    "req", "-x509", "-newkey", "rsa:2048", "-nodes",
    "-keyout", key, "-out", cert, "-days", "2", "-subj", `/CN=${cn}`,
  ], { stdio: "ignore" });
  return { key, cert };
}
const serverCert = selfSigned("server", "localhost");
const wrongCert = selfSigned("wrong", "localhost");
test.after(() => rmSync(dir, { recursive: true, force: true }));

/** Mock SMTP: plain uvítání + EHLO, STARTTLS upgrade, pak AUTH/DATA. */
function startMockStarttls() {
  const captured = { messages: [], authPass: null };
  const server = net.createServer((socket) => {
    let buffer = "";
    let dataMode = false;
    let dataBuffer = "";
    socket.write("220 mock.local ESMTP\r\n");
    function handle(sock) {
      sock.setEncoding("utf8");
      sock.on("data", (chunk) => {
        buffer += chunk;
        for (;;) {
          if (dataMode) {
            const end = buffer.indexOf("\r\n.\r\n");
            if (end === -1) return;
            dataBuffer += buffer.slice(0, end + 2);
            buffer = buffer.slice(end + 5);
            dataMode = false;
            captured.messages.push(dataBuffer);
            dataBuffer = "";
            sock.write("250 OK\r\n");
            continue;
          }
          const nl = buffer.indexOf("\r\n");
          if (nl === -1) return;
          const line = buffer.slice(0, nl);
          buffer = buffer.slice(nl + 2);
          if (/^EHLO/i.test(line)) {
            sock.write(sock.encrypted
              ? "250-mock.local\r\n250 AUTH PLAIN\r\n"
              : "250-mock.local\r\n250 STARTTLS\r\n");
          } else if (/^STARTTLS/i.test(line)) {
            sock.write("220 Ready\r\n");
            sock.removeAllListeners("data");
            buffer = "";
            const secure = new tls.TLSSocket(sock, {
              isServer: true,
              key: execFileSync("cat", [serverCert.key]),
              cert: execFileSync("cat", [serverCert.cert]),
            });
            secure.encrypted = true;
            secure.on("error", () => {});
            handle(secure);
            return;
          } else if (/^AUTH PLAIN/i.test(line)) {
            const decoded = Buffer.from(line.split(" ")[2] ?? "", "base64").toString("utf8");
            captured.authPass = decoded.split("\0")[2] ?? null;
            sock.write("235 OK\r\n");
          } else if (/^MAIL FROM/i.test(line) || /^RCPT TO/i.test(line)) {
            sock.write("250 OK\r\n");
          } else if (/^DATA/i.test(line)) {
            dataMode = true;
            sock.write("354 Go\r\n");
          } else if (/^QUIT/i.test(line)) {
            sock.end("221 Bye\r\n");
          } else {
            sock.write("502 Neznámý příkaz\r\n");
          }
        }
      });
    }
    socket.on("error", () => {});
    handle(socket);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () =>
      resolve({ server, port: server.address().port, captured }));
  });
}

function configFor(port, extraEnv = {}) {
  return parseMailConfig({
    SMTP_HOST: "localhost",
    SMTP_PORT: String(port),
    SMTP_SECURE: "starttls",
    SMTP_USER: "sam@example.cz",
    SMTP_PASS: "testovaci-heslo-123",
    SMTP_FROM: "sam@example.cz",
    ...extraEnv,
  }, []);
}

test("1.18.19: self-signed STARTTLS bez CA se odmítne s kódem chyby", async () => {
  const mock = await startMockStarttls();
  try {
    const config = configFor(mock.port);
    assert.equal(config.enabled, true);
    await assert.rejects(
      sendMail(config, { to: "rodic@example.cz", subject: "Test", text: "Text.\n" }),
      (err) => {
        assert.match(err.message, /STARTTLS handshake/);
        assert.match(err.message, /SELF_SIGNED|DEPTH_ZERO/);
        assert.ok(!err.message.includes("testovaci-heslo"));
        return true;
      },
    );
    assert.equal(mock.captured.messages.length, 0);
    assert.equal(mock.captured.authPass, null, "heslo nesmí odejít přes neověřené TLS");
  } finally {
    mock.server.close();
  }
});

test("1.18.19: se správnou CA (CN bez SAN) odeslání projde", async () => {
  const mock = await startMockStarttls();
  try {
    const config = configFor(mock.port, { SMTP_TLS_CA_FILE: serverCert.cert });
    assert.equal(config.enabled, true, config.warnings.join(" "));
    await sendMail(config, { to: "rodic@example.cz", subject: "Ověření", text: "Text zprávy.\n" });
    assert.equal(mock.captured.messages.length, 1);
    assert.equal(mock.captured.authPass, "testovaci-heslo-123");
  } finally {
    mock.server.close();
  }
});

test("1.18.19: se špatnou CA se odmítne", async () => {
  const mock = await startMockStarttls();
  try {
    const config = configFor(mock.port, { SMTP_TLS_CA_FILE: wrongCert.cert });
    assert.equal(config.enabled, true);
    await assert.rejects(
      sendMail(config, { to: "rodic@example.cz", subject: "Test", text: "Text.\n" }),
      /STARTTLS handshake/,
    );
    assert.equal(mock.captured.messages.length, 0);
    assert.equal(mock.captured.authPass, null);
  } finally {
    mock.server.close();
  }
});

test("1.18.19: nečitelný soubor CA odesílání vypne (fail closed)", () => {
  const config = configFor(587, { SMTP_TLS_CA_FILE: join(dir, "neexistuje.pem") });
  assert.equal(config.enabled, false);
  assert.ok(config.warnings.some((w) => w.includes("SMTP_TLS_CA_FILE")));
});
