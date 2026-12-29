import { promises as fs } from "node:fs";
import path from "node:path";
import { config } from "../config";
import type { StorageProvider, StoredFile } from "./storage.interface";

// Dev-environment implementation of StorageProvider (local disk). Production
// deployment swaps this for an S3-compatible provider (DEPLOY-007) behind
// the same interface — see storage.interface.ts.
export class LocalStorageProvider implements StorageProvider {
  private readonly root: string;

  constructor(root: string = config.storageDir) {
    this.root = path.resolve(root);
  }

  private resolve(key: string): string {
    const resolved = path.resolve(this.root, key);
    if (!resolved.startsWith(this.root)) {
      throw new Error("Invalid storage key (path traversal attempt)");
    }
    return resolved;
  }

  async upload(key: string, buffer: Buffer): Promise<StoredFile> {
    const filePath = this.resolve(key);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, buffer);
    return { key, sizeBytes: buffer.byteLength };
  }

  async read(key: string): Promise<Buffer> {
    return fs.readFile(this.resolve(key));
  }

  async delete(key: string): Promise<void> {
    await fs.rm(this.resolve(key), { force: true });
  }

  async exists(key: string): Promise<boolean> {
    try {
      await fs.access(this.resolve(key));
      return true;
    } catch {
      return false;
    }
  }
}

export const storageProvider: StorageProvider = new LocalStorageProvider();
