// Cloudflare R2 (protocolo S3) para as fotos. Copiado do TMS
// (tms-magnalog/src/lib/r2.ts) com o contorno dos headers de checksum, que e
// essencial: sem ele o R2 responde 403 no PUT e o navegador acusa "CORS".
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Trim protege contra espacos/quebras invisiveis coladas ao definir env var
const R2_ENDPOINT = (process.env.R2_ENDPOINT || "").trim();
const R2_ACCESS_KEY_ID = (process.env.R2_ACCESS_KEY_ID || "").trim();
const R2_SECRET_ACCESS_KEY = (process.env.R2_SECRET_ACCESS_KEY || "").trim();
const R2_BUCKET = (process.env.R2_BUCKET_NAME || "portaria-magnalog").trim();

// Fotos tiradas no localhost ficam em dev/, separadas das de producao
const PREFIXO = process.env.VERCEL_ENV === "production" ? "" : "dev/";

let client: S3Client | null = null;

function validarEndpoint(ep: string) {
  let u: URL;
  try {
    u = new URL(ep);
  } catch {
    throw new Error("R2_ENDPOINT inválido (não é URL).");
  }
  if (u.protocol !== "https:" || !u.hostname.endsWith(".r2.cloudflarestorage.com") || (u.pathname && u.pathname !== "/")) {
    throw new Error("R2_ENDPOINT deve ser https://<account-id>.r2.cloudflarestorage.com, sem nada depois do .com");
  }
}

function r2() {
  if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error("R2 não configurado: defina R2_ENDPOINT, R2_ACCESS_KEY_ID e R2_SECRET_ACCESS_KEY.");
  }
  if (client) return client;
  validarEndpoint(R2_ENDPOINT);
  client = new S3Client({
    region: "auto",
    endpoint: R2_ENDPOINT,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  // Remove qualquer header de checksum antes da assinatura (algumas versoes do SDK
  // v3 injetam mesmo com WHEN_REQUIRED)
  client.middlewareStack.add(
    (next: any) => async (args: any) => {
      const h = args?.request?.headers;
      if (h) {
        for (const k of Object.keys(h)) {
          const l = k.toLowerCase();
          if (l.startsWith("x-amz-checksum-") || l === "x-amz-sdk-checksum-algorithm") delete h[k];
        }
      }
      return next(args);
    },
    { step: "build", name: "tiraChecksumR2", priority: "high" },
  );
  return client;
}

const CHECKSUM = new Set([
  "x-amz-sdk-checksum-algorithm",
  "x-amz-checksum-crc32",
  "x-amz-checksum-crc32c",
  "x-amz-checksum-sha1",
  "x-amz-checksum-sha256",
  "x-amz-checksum-crc64nvme",
]);
const OPCOES = { unhoistableHeaders: CHECKSUM, unsignableHeaders: CHECKSUM };

/** registros/<id>/<timestamp>_<tipo>.jpg (com dev/ na frente fora da producao). */
export function chaveFoto(registroId: string, tipo: string) {
  return `${PREFIXO}registros/${registroId}/${Date.now()}_${tipo.toLowerCase()}.jpg`;
}

/** Prefixo das fotos de um registro: a confirmacao so aceita chave daqui. */
export const prefixoFotos = (registroId: string) => `${PREFIXO}registros/${registroId}/`;

/** Link de envio direto do celular para o R2 (a foto nao passa pela Vercel). */
export function linkEnvio(chave: string, expiresIn = 300) {
  return getSignedUrl(r2(), new PutObjectCommand({ Bucket: R2_BUCKET, Key: chave, ContentType: "image/jpeg" }), {
    expiresIn,
    ...OPCOES,
  });
}

/** Link temporario de leitura (so a equipe recebe). */
export function linkLeitura(chave: string, expiresIn = 600) {
  return getSignedUrl(r2(), new GetObjectCommand({ Bucket: R2_BUCKET, Key: chave }), { expiresIn, ...OPCOES });
}

/** Tamanho e tipo do arquivo enviado, ou null se nao existe. */
export async function infoObjeto(chave: string): Promise<{ tamanho: number; tipo: string } | null> {
  try {
    const h = await r2().send(new HeadObjectCommand({ Bucket: R2_BUCKET, Key: chave }));
    return { tamanho: h.ContentLength ?? 0, tipo: h.ContentType ?? "" };
  } catch {
    return null;
  }
}

export async function apagarObjeto(chave: string) {
  await r2().send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: chave }));
}
