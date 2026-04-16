import { SRGBColorSpace, TextureLoader, type Texture } from "three";

const textureLoader = new TextureLoader();

export async function loadTexture(
  url: string,
  options: { colorSpace?: typeof SRGBColorSpace | null } = {},
): Promise<Texture> {
  const texture = await textureLoader.loadAsync(url);

  if (options.colorSpace !== null) {
    texture.colorSpace = options.colorSpace ?? SRGBColorSpace;
  }

  return texture;
}
