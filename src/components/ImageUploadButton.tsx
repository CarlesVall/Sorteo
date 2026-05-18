import type { ChangeEvent } from 'react';

type ImageUploadButtonProps = {
  label: string;
  onImage: (avatarUrl: string) => void;
};

export function ImageUploadButton({ label, onImage }: ImageUploadButtonProps) {
  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    const avatarUrl = await readImageFile(file);
    if (avatarUrl) {
      onImage(avatarUrl);
    }
  }

  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#0b6b4f] px-4 py-2 text-sm font-semibold text-[#fffdf2] ring-1 ring-[#d4af37] transition hover:bg-[#0f7a57] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#064d38]">
      {label}
      <input className="sr-only" type="file" accept="image/*" onChange={handleChange} />
    </label>
  );
}

function readImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    return Promise.resolve('');
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        resolve('');
        return;
      }

      resizeImage(reader.result).then(resolve);
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function resizeImage(src: string): Promise<string> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      if (!context) {
        resolve(src);
        return;
      }

      const size = Math.min(360, Math.max(image.width, image.height));
      const scale = size / Math.max(image.width, image.height);
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));

      canvas.width = width;
      canvas.height = height;
      context.drawImage(image, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    image.onerror = () => resolve('');
    image.src = src;
  });
}
