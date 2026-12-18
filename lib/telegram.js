function sanitizeTelegramText(input) {
  if (typeof input !== 'string') return '';

  const normalized = input
    // Normalisasi line ending ke \n
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Satukan kembali surrogate pair emoji yang terbelah zero-width / variation selector
    .replace(/([\uD800-\uDBFF])[\u200B-\u200D\uFE00-\uFE0F]+([\uDC00-\uDFFF])/g, '$1$2')
    // Buang kontrol karakter tak terlihat (kecuali \n dan \t)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');

  // Buang lone surrogate agar aman di Node versi lama maupun baru
  let cleaned = '';
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);

    if (code >= 0xd800 && code <= 0xdbff) {
      const next = normalized.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        cleaned += normalized[i] + normalized[i + 1];
        i++; // lewati pasangan low surrogate
      }
      // Jika lone high surrogate, buang saja
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      // Lone low surrogate, buang saja
    } else {
      cleaned += normalized[i];
    }
  }

  return typeof cleaned.toWellFormed === 'function'
    ? cleaned.toWellFormed()
    : cleaned;
}

export function formatCaption(text) {
  return sanitizeTelegramText(text);
}

export async function sendTelegramPhoto(bot, channelId, photo, caption) {
  const safeCaption = sanitizeTelegramText(caption);
  return await bot.telegram.sendPhoto(
    channelId,
    photo,
    {
      caption: safeCaption
    }
  );
}

export async function sendTelegramMessage(bot, channelId, text) {
  const safeText = sanitizeTelegramText(text);
  return await bot.telegram.sendMessage(
    channelId,
    safeText
  );
}