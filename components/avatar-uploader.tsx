"use client";
import { useRef, useState } from "react";

export function AvatarUploader({ action }: { action: (formData: FormData) => void | Promise<void> }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  async function cropToFourThree(file: File) {
    setProcessing(true);
    const bitmap = await createImageBitmap(file);
    const ratio = 4 / 3;
    let width = bitmap.width, height = bitmap.height, x = 0, y = 0;
    if (width / height > ratio) { width = height * ratio; x = (bitmap.width - width) / 2; }
    else { height = width / ratio; y = (bitmap.height - height) / 2; }
    const canvas = document.createElement("canvas");
    canvas.width = 1200; canvas.height = 900;
    canvas.getContext("2d")?.drawImage(bitmap, x, y, width, height, 0, 0, 1200, 900);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Không thể xử lý ảnh.")), "image/jpeg", .88));
    const cropped = new File([blob], "avatar-4x3.jpg", { type: "image/jpeg" });
    const transfer = new DataTransfer(); transfer.items.add(cropped);
    if (inputRef.current) inputRef.current.files = transfer.files;
    setPreview(URL.createObjectURL(cropped)); setProcessing(false);
  }

  return <form action={action} className="settings-card avatar-upload-card">
    <div><h2>Ảnh đại diện</h2><p>Ảnh được tự động cắt giữa theo tỷ lệ 4:3 trước khi tải lên.</p></div>
    {preview && <img className="avatar-crop-preview" src={preview} alt="Xem trước ảnh đã cắt"/>}
    <label>Chọn ảnh mới<input ref={inputRef} name="avatar" type="file" accept="image/jpeg,image/png,image/webp" required onChange={e=>e.target.files?.[0]&&cropToFourThree(e.target.files[0])}/></label>
    <button className="btn outline" disabled={processing}>{processing?"Đang cắt ảnh…":"Tải ảnh lên"}</button>
  </form>;
}
