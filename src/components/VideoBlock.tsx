import { ExternalLink, PlayCircle } from 'lucide-react';
import { parseYouTubeId, youTubeEmbedUrl, youTubeWatchUrl } from '../lib/validation';

interface Props {
  url: string | null;
  title: string;
  /** Дополнительное пояснение под заглушкой. */
  note?: string;
}

/**
 * Видео урока: встроенный плеер YouTube внутри страницы.
 * Адрес iframe собирается только из проверенного id ролика — исходная ссылка в iframe не попадает.
 * Без автозапуска; стандартные элементы управления и полноэкранный режим.
 * Без ссылки или с некорректной ссылкой — заглушка с пояснением вместо iframe.
 */
export function VideoBlock({ url, title, note }: Props) {
  const id = url ? parseYouTubeId(url) : null;

  if (!url || !id) {
    const message = url && !id ? 'Ссылка на видео указана некорректно' : 'Видео скоро появится';
    return (
      <div className="video video--placeholder" role="img" aria-label={`${title}: ${message}`}>
        <PlayCircle size={44} aria-hidden="true" />
        <p className="video__title">{message}</p>
        {note && <p className="video__text">{note}</p>}
      </div>
    );
  }

  return (
    <div className="video-wrap">
      <div className="video">
        <iframe
          // key: при смене ролика создаётся новый iframe, а не меняется src у старого (без записи в историю браузера).
          key={id}
          src={youTubeEmbedUrl(id)}
          title={`Видео: ${title}`}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
          allowFullScreen
          // YouTube требует источник запроса (Referer) для встроенного плеера; без него ролик не запускается.
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      {/* Запасной путь: если владелец ролика запретил встраивание, плеер покажет ошибку. */}
      <p className="video__fallback">
        Не воспроизводится?{' '}
        <a className="link" href={youTubeWatchUrl(id)} target="_blank" rel="noreferrer noopener">
          Открыть на YouTube <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only"> (откроется в новой вкладке)</span>
        </a>
      </p>
    </div>
  );
}
