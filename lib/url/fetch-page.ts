import "server-only";
import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import zlib from "node:zlib";
import type { Readable } from "node:stream";

const TIMEOUT_MS = 8_000;
const MAX_BYTES = 1024 * 1024;
const MAX_REDIRECTS = 3;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";

export type FetchPageResult =
  | { ok: true; finalUrl: string; html: string; truncated: boolean }
  | { ok: false; status: "blocked" | "failed"; reason: string };

/** 내부망·루프백·링크로컬 주소 목록 (SSRF 방지) */
const blockList = new net.BlockList();
blockList.addSubnet("0.0.0.0", 8, "ipv4");
blockList.addSubnet("127.0.0.0", 8, "ipv4");
blockList.addSubnet("10.0.0.0", 8, "ipv4");
blockList.addSubnet("172.16.0.0", 12, "ipv4");
blockList.addSubnet("192.168.0.0", 16, "ipv4");
blockList.addSubnet("169.254.0.0", 16, "ipv4");
blockList.addSubnet("100.64.0.0", 10, "ipv4");
blockList.addAddress("::", "ipv6");
blockList.addAddress("::1", "ipv6");
blockList.addSubnet("fc00::", 7, "ipv6");
blockList.addSubnet("fe80::", 10, "ipv6");

class BlockedAddressError extends Error {}

export function isBlockedAddress(raw: string): boolean {
  const address = raw.split("%")[0].toLowerCase();
  const mapped = address.startsWith("::ffff:") ? address.slice(7) : null;
  if (mapped && net.isIPv4(mapped)) return blockList.check(mapped, "ipv4");
  if (net.isIPv4(address)) return blockList.check(address, "ipv4");
  if (net.isIPv6(address)) return blockList.check(address, "ipv6");
  return true;
}

function bareHostname(url: URL): string {
  return url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
}

/** 요청 전에 호스트를 DNS 조회해 내부 주소면 차단한다. */
async function assertPublicHost(url: URL): Promise<void> {
  const host = bareHostname(url);
  if (host === "localhost" || host.endsWith(".localhost")) {
    throw new BlockedAddressError(`허용되지 않는 호스트: ${host}`);
  }
  if (net.isIP(host)) {
    if (isBlockedAddress(host)) throw new BlockedAddressError(`내부 네트워크 주소: ${host}`);
    return;
  }
  const addresses = await dns.promises.lookup(host, { all: true });
  if (addresses.length === 0 || addresses.some((a) => isBlockedAddress(a.address))) {
    throw new BlockedAddressError(`내부 네트워크 주소로 연결되는 호스트: ${host}`);
  }
}

/** 실제 연결 시점의 DNS 결과도 다시 검사한다 (DNS rebinding 방지). */
const safeLookup = ((
  hostname: string,
  options: dns.LookupOptions,
  callback: (err: Error | null, address: string | dns.LookupAddress[], family?: number) => void,
) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, "");
    if (addresses.length === 0 || addresses.some((a) => isBlockedAddress(a.address))) {
      return callback(new BlockedAddressError(`내부 네트워크 주소로 연결되는 호스트: ${hostname}`), "");
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
}) as unknown as net.LookupFunction;

type HopResult = { statusCode: number; headers: http.IncomingHttpHeaders; body?: Buffer; truncated?: boolean };

function decompress(res: http.IncomingMessage): Readable {
  const encoding = String(res.headers["content-encoding"] ?? "").toLowerCase();
  if (encoding === "gzip" || encoding === "x-gzip") return res.pipe(zlib.createGunzip());
  if (encoding === "deflate") return res.pipe(zlib.createInflate());
  if (encoding === "br") return res.pipe(zlib.createBrotliDecompress());
  return res;
}

function requestOnce(url: URL, signal: AbortSignal): Promise<HopResult> {
  const client = url.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    const req = client.request(
      url,
      {
        method: "GET",
        signal,
        lookup: safeLookup,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
          "Accept-Encoding": "gzip, deflate, br",
        },
      },
      (res) => {
        const statusCode = res.statusCode ?? 0;
        if (statusCode >= 300 && statusCode < 400) {
          res.resume();
          return resolve({ statusCode, headers: res.headers });
        }
        if (statusCode < 200 || statusCode >= 300) {
          res.resume();
          return resolve({ statusCode, headers: res.headers });
        }
        const chunks: Buffer[] = [];
        let size = 0;
        let done = false;
        const finish = (truncated: boolean) => {
          if (done) return;
          done = true;
          resolve({ statusCode, headers: res.headers, body: Buffer.concat(chunks), truncated });
        };
        const stream = decompress(res);
        stream.on("data", (chunk: Buffer) => {
          if (done) return;
          const room = MAX_BYTES - size;
          if (chunk.length >= room) {
            chunks.push(chunk.subarray(0, room));
            size = MAX_BYTES;
            finish(true);
            req.destroy();
            return;
          }
          chunks.push(chunk);
          size += chunk.length;
        });
        stream.on("end", () => finish(false));
        stream.on("error", (err) => (done ? undefined : reject(err)));
      },
    );
    req.on("error", reject);
    req.end();
  });
}

function decodeHtml(body: Buffer, contentType: string): string {
  const fromHeader = /charset=([^;\s]+)/i.exec(contentType)?.[1];
  const head = body.subarray(0, 4096).toString("latin1");
  const fromMeta = /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1];
  const label = (fromHeader ?? fromMeta ?? "utf-8").replace(/["']/g, "").toLowerCase();
  try {
    return new TextDecoder(label).decode(body);
  } catch {
    return new TextDecoder("utf-8").decode(body);
  }
}

function describeError(err: unknown): string {
  if (err instanceof BlockedAddressError) return err.message;
  if (err instanceof Error) {
    if (err.name === "AbortError" || err.name === "TimeoutError") return "응답 시간 초과(8초)";
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOTFOUND" || code === "EAI_AGAIN") return "도메인을 찾을 수 없습니다";
    if (code === "ECONNREFUSED") return "연결이 거부되었습니다";
    if (err.cause instanceof BlockedAddressError) return err.cause.message;
    return `네트워크 오류${code ? ` (${code})` : ""}`;
  }
  return "알 수 없는 오류";
}

/** 공개 웹 페이지 HTML을 안전하게 가져온다. 예외를 던지지 않는다. */
export async function fetchPage(rawUrl: string): Promise<FetchPageResult> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { ok: false, status: "failed", reason: "올바른 URL 형식이 아닙니다" };
  }
  const signal = AbortSignal.timeout(TIMEOUT_MS);

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return { ok: false, status: "failed", reason: "http/https 주소만 허용됩니다" };
      }
      await assertPublicHost(url);
      const res = await requestOnce(url, signal);

      if (res.statusCode >= 300 && res.statusCode < 400) {
        const location = res.headers.location;
        if (!location) return { ok: false, status: "failed", reason: `리다이렉트 위치 없음 (${res.statusCode})` };
        url = new URL(location, url);
        continue;
      }
      if (res.statusCode === 403 || res.statusCode === 429) {
        return { ok: false, status: "blocked", reason: `사이트가 접근을 차단했습니다 (HTTP ${res.statusCode})` };
      }
      if (!res.body) return { ok: false, status: "failed", reason: `HTTP ${res.statusCode} 응답` };

      const contentType = String(res.headers["content-type"] ?? "");
      if (contentType && !/html|xml|text\/plain/i.test(contentType)) {
        return { ok: false, status: "failed", reason: `HTML이 아닌 응답 (${contentType.split(";")[0]})` };
      }
      return {
        ok: true,
        finalUrl: url.toString(),
        html: decodeHtml(res.body, contentType),
        truncated: res.truncated ?? false,
      };
    }
    return { ok: false, status: "failed", reason: `리다이렉트가 ${MAX_REDIRECTS}회를 넘었습니다` };
  } catch (err) {
    return { ok: false, status: "failed", reason: describeError(err) };
  }
}
