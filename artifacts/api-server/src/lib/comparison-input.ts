import { lookup as dnsLookup } from "node:dns/promises";
import { isIP } from "node:net";

export type ComparisonInput = { inputType: "url" | "text"; inputValue: string };
type DnsLookup = (hostname: string) => Promise<Array<{ address: string }>>;

function isPrivateIpv4(address: string): boolean {
  const octets = address.split(".").map(Number);
  if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return true;
  const [a, b, c] = octets;
  return a === 0 || a === 10 || a === 127 || a >= 224
    || (a === 100 && b! >= 64 && b! <= 127)
    || (a === 169 && b === 254)
    || (a === 172 && b! >= 16 && b! <= 31)
    || (a === 192 && (b === 168 || (b === 0 && c === 0) || (b === 0 && c === 2)))
    || (a === 198 && ((b === 18 || b === 19) || (b === 51 && c === 100)))
    || (a === 203 && b === 0 && c === 113);
}

function embeddedIpv4(address: string): string | null {
  const normalized = address.toLowerCase().split("%")[0] ?? address;
  const mapped = normalized.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped) return mapped[1]!;
  const hexMapped = normalized.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (!hexMapped) return null;
  const high = Number.parseInt(hexMapped[1]!, 16);
  const low = Number.parseInt(hexMapped[2]!, 16);
  return `${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`;
}

export function isPrivateOrInternalIp(address: string): boolean {
  const version = isIP(address);
  if (version === 4) return isPrivateIpv4(address);
  if (version !== 6) return true;
  const normalized = address.toLowerCase().split("%")[0] ?? address;
  const mapped = embeddedIpv4(normalized);
  if (mapped) return isPrivateIpv4(mapped);
  return normalized === "::" || normalized === "::1"
    || normalized.startsWith("fc") || normalized.startsWith("fd")
    || /^fe[89ab]/.test(normalized) || normalized.startsWith("ff");
}

export async function validateComparisonInput(
  inputType: "url" | "text",
  inputValue: unknown,
  lookup: DnsLookup = async (hostname) => dnsLookup(hostname, { all: true, verbatim: true }),
): Promise<ComparisonInput> {
  if (typeof inputValue !== "string") throw new Error("Enter a URL or description.");
  if (inputType === "text") {
    if (inputValue.trim().length < 20 || inputValue.length > 5000) {
      throw new Error("Description must be between 20 and 5000 characters.");
    }
    return { inputType, inputValue: inputValue.trim() };
  }
  if (inputType !== "url") throw new Error("Choose URL or text input.");

  let url: URL;
  try {
    url = new URL(inputValue.trim());
  } catch {
    throw new Error("Enter a valid public http(s) URL.");
  }
  if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password) {
    throw new Error("Enter a valid public http(s) URL.");
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase().replace(/\.$/, "");
  if (!hostname.includes(".") || hostname === "localhost" || /\.(localhost|local|internal|test|invalid)$/.test(hostname)) {
    throw new Error("Local and internal addresses are not allowed.");
  }
  if (isIP(hostname)) {
    if (isPrivateOrInternalIp(hostname)) throw new Error("Private and internal IP addresses are not allowed.");
    return { inputType, inputValue: url.toString() };
  }

  let addresses: Array<{ address: string }>;
  try {
    addresses = await lookup(hostname);
  } catch {
    throw new Error("The public website host could not be resolved.");
  }
  if (!addresses.length || addresses.some(({ address }) => isPrivateOrInternalIp(address))) {
    throw new Error("Private and internal IP addresses are not allowed.");
  }
  return { inputType, inputValue: url.toString() };
}
