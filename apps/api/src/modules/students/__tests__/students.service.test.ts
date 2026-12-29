import { describe, it, expect, vi, beforeEach } from "vitest";
import { studentsService } from "../students.service";
import { studentsRepository } from "../students.repository";
import { storageProvider } from "../../../shared/storage/local-provider";

vi.mock("../students.repository", () => ({
  studentsRepository: {
    findById: vi.fn(),
    setPhotoStorageKey: vi.fn(),
  },
}));

vi.mock("../../../shared/storage/local-provider", () => ({
  storageProvider: {
    upload: vi.fn(),
    read: vi.fn(),
    delete: vi.fn(),
  },
}));

function fakeImage(overrides: Partial<Express.Multer.File> = {}): Express.Multer.File {
  return {
    fieldname: "file",
    originalname: "avatar.png",
    encoding: "7bit",
    mimetype: "image/png",
    size: 1024,
    buffer: Buffer.from("fake"),
    stream: undefined as never,
    destination: "",
    filename: "",
    path: "",
    ...overrides,
  };
}

// PROFILE-002 — the uploaded-avatar boundary: only images accepted, bytes go
// through shared/storage (never the DB), and the id is always the caller's.
describe("studentsService avatar upload", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(storageProvider.upload).mockResolvedValue({ key: "k", sizeBytes: 4 });
    vi.mocked(storageProvider.delete).mockResolvedValue(undefined);
    vi.mocked(storageProvider.read).mockResolvedValue(Buffer.from("bytes"));
  });

  it("rejects a non-image file", async () => {
    vi.mocked(studentsRepository.findById).mockResolvedValue({ id: "s1" } as never);

    await expect(
      studentsService.uploadPhoto("s1", fakeImage({ mimetype: "application/pdf" })),
    ).rejects.toThrow(/Unsupported image type/);
    expect(storageProvider.upload).not.toHaveBeenCalled();
  });

  it("stores the image and persists only the storage key", async () => {
    vi.mocked(studentsRepository.findById).mockResolvedValue({ id: "s1", photoStorageKey: null } as never);
    vi.mocked(studentsRepository.setPhotoStorageKey).mockResolvedValue({ id: "s1" } as never);

    await studentsService.uploadPhoto("s1", fakeImage());

    expect(storageProvider.upload).toHaveBeenCalledOnce();
    const [key, buffer] = vi.mocked(storageProvider.upload).mock.calls[0];
    expect(key).toContain("avatars/s1/current/");
    expect(buffer).toBeInstanceOf(Buffer);
    expect(studentsRepository.setPhotoStorageKey).toHaveBeenCalledWith("s1", key);
  });

  it("deletes the previous avatar when the key changes", async () => {
    vi.mocked(studentsRepository.findById).mockResolvedValue({
      id: "s1",
      photoStorageKey: "avatars/s1/current/old.jpg",
    } as never);
    vi.mocked(studentsRepository.setPhotoStorageKey).mockResolvedValue({ id: "s1" } as never);

    await studentsService.uploadPhoto("s1", fakeImage({ originalname: "new.png" }));

    expect(storageProvider.delete).toHaveBeenCalledWith("avatars/s1/current/old.jpg");
  });

  it("getPhoto 404s when the student has no avatar", async () => {
    vi.mocked(studentsRepository.findById).mockResolvedValue({ id: "s1", photoStorageKey: null } as never);
    await expect(studentsService.getPhoto("s1")).rejects.toThrow(/Profile photo/);
  });

  it("removePhoto clears the key and deletes the bytes", async () => {
    vi.mocked(studentsRepository.findById).mockResolvedValue({
      id: "s1",
      photoStorageKey: "avatars/s1/current/a.png",
    } as never);
    vi.mocked(studentsRepository.setPhotoStorageKey).mockResolvedValue({ id: "s1" } as never);

    await studentsService.removePhoto("s1");

    expect(storageProvider.delete).toHaveBeenCalledWith("avatars/s1/current/a.png");
    expect(studentsRepository.setPhotoStorageKey).toHaveBeenCalledWith("s1", null);
  });
});
