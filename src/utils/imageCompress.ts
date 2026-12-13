const MAX_IMAGE_WIDTH = 860;
const MAX_DATA_URL_LENGTH = 145000;

export async function compressUploadedPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Iltimos, faqat rasm faylini (JPG, PNG yoki WebP) tanlang.');
  }

  if (file.size > 12 * 1024 * 1024) {
    throw new Error("Rasm hajmi 12 MB dan oshmasligi kerak.");
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error("Rasmni o'qib bo'lmadi. Boshqa fayl tanlang."));
      el.src = imageUrl;
    });

    const scale =
      img.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error("Rasmni qayta ishlashda xatolik yuz berdi.");
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.74;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);

    while (dataUrl.length > MAX_DATA_URL_LENGTH && quality > 0.32) {
      quality -= 0.08;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    if (dataUrl.length > 175000) {
      throw new Error(
        "Rasm hajmi juda katta. Kichikroq o'lchamdagi rasm tanlang."
      );
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export async function compressUploadedLogo(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Iltimos, faqat rasm faylini (JPG, PNG yoki WebP) tanlang.');
  }

  if (file.size > 12 * 1024 * 1024) {
    throw new Error("Logo fayl hajmi 12 MB dan oshmasligi kerak.");
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error("Logo rasmini o'qib bo'lmadi. Boshqa fayl tanlang."));
      el.src = imageUrl;
    });

    const maxDim = 360;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error("Logotipni qayta ishlashda xatolik yuz berdi.");
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.82;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);

    while (dataUrl.length > 90000 && quality > 0.35) {
      quality -= 0.08;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    if (dataUrl.length > 175000) {
      throw new Error("Logo hajmi juda katta. Kichikroq rasm tanlang.");
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

