const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Укажите email.';
  if (!EMAIL_RE.test(v)) return 'Введите корректный email, например name@example.com.';
  return null;
}

export function validateName(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Укажите имя.';
  if (v.length < 2) return 'Имя должно содержать минимум 2 символа.';
  return null;
}

export const MIN_PASSWORD_LENGTH = 8;

export function validateNewPassword(value: string): string | null {
  if (!value) return 'Придумайте пароль.';
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Пароль должен содержать минимум ${MIN_PASSWORD_LENGTH} символов.`;
  }
  return null;
}

/** Домены YouTube, с которых принимаются ссылки на видео. Поддомены сверх этого списка не принимаются. */
const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']);
const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
/** Служебные маршруты embed из 11 символов: это плейлист или трансляция канала, а не id ролика. */
const YOUTUBE_RESERVED_IDS = new Set(['videoseries', 'live_stream']);

/** Подсказка о поддерживаемых форматах — для сообщений об ошибке в админке. */
export const YOUTUBE_URL_FORMATS =
  'Нужен полный адрес: https://www.youtube.com/watch?v=…, https://youtu.be/…, https://www.youtube.com/shorts/… или https://www.youtube.com/embed/…';

/**
 * Возвращает id видео YouTube (11 символов) или null, если ссылка не распознана.
 * Проверяются протокол и домен; дополнительные параметры (t, si, list, feature…) игнорируются.
 */
export function parseYouTubeId(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  // Учётные данные и нестандартный порт в ссылке на видео не нужны — такие адреса не принимаем.
  if (u.username || u.password || u.port) return null;
  const host = u.hostname.toLowerCase();
  // Путь разбирается без удаления пустых сегментов («//» не принимается); допускается один завершающий «/».
  const path = u.pathname.length > 1 && u.pathname.endsWith('/') ? u.pathname.slice(0, -1) : u.pathname;
  const [, first, second, ...rest] = path.split('/');
  if ([first, second, ...rest].some((part) => part === '')) return null;
  let id: string | null = null;
  if (host === 'youtu.be') {
    id = first !== undefined && second === undefined ? first : null;
  } else if (YOUTUBE_HOSTS.has(host) && first !== undefined && rest.length === 0) {
    if (first === 'watch' && second === undefined) id = u.searchParams.get('v');
    else if (second !== undefined && ['embed', 'shorts', 'live'].includes(first)) id = second;
  }
  return id && YOUTUBE_ID_RE.test(id) && !YOUTUBE_RESERVED_IDS.has(id) ? id : null;
}

/** Каноническая ссылка на ролик — её формат принимает проверка в базе. */
export function youTubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

/**
 * Адрес встроенного плеера, собранный только из проверенного id (не из исходной ссылки).
 * Без автозапуска; стандартные элементы управления; на iPhone ролик играет внутри страницы.
 */
export function youTubeEmbedUrl(id: string): string {
  if (!YOUTUBE_ID_RE.test(id)) throw new Error('invalid YouTube id');
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`;
}
