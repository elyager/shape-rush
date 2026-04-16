import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";

const gltfLoader = new GLTFLoader();

export async function loadGLTF(url: string): Promise<GLTF> {
  return await gltfLoader.loadAsync(url);
}
