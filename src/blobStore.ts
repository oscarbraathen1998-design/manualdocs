import { getStore } from "@netlify/blobs";

const TREE_KEY = "tree";

function store() {
  return getStore("manualdocs");
}

export interface StoredTree {
  categories: any[];
}

export async function loadRawTree(): Promise<StoredTree> {
  const tree = await store().get(TREE_KEY, { type: "json" });
  return (tree as StoredTree) ?? { categories: [] };
}

export async function saveRawTree(tree: StoredTree): Promise<void> {
  await store().setJSON(TREE_KEY, tree);
}

export async function putImage(id: string, buffer: Buffer, contentType: string): Promise<void> {
  const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
  await store().set(`image:${id}`, arrayBuffer, { metadata: { contentType } });
}

export async function getImage(id: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  const result = await store().getWithMetadata(`image:${id}`, { type: "arrayBuffer" });
  if (!result) return null;
  const contentType = (result.metadata?.contentType as string) ?? "application/octet-stream";
  return { buffer: Buffer.from(result.data), contentType };
}

export async function deleteImage(id: string): Promise<void> {
  await store().delete(`image:${id}`);
}
