// Reduz a foto no proprio celular antes de enviar: lado maior de 1600 px,
// JPEG 80%. Uma foto de 4 MB da camera vira ~300 KB, o que economiza internet
// da guarita e espaco no R2. So roda no navegador.

const LADO_MAX = 1600;

export async function reduzirFoto(arquivo: File): Promise<Blob> {
  // imageOrientation "from-image" respeita a rotacao que o celular grava na foto
  const img = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, LADO_MAX / Math.max(img.width, img.height));
  const w = Math.round(img.width * escala);
  const h = Math.round(img.height * escala);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não foi possível preparar a foto neste aparelho.");
  ctx.drawImage(img, 0, 0, w, h);
  img.close();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.8));
  if (!blob) throw new Error("Não foi possível preparar a foto neste aparelho.");
  return blob;
}
