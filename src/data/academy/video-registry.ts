import rawRegistry from '../../../docs/muse-bridge/video-registry.json';

export type EditorialStatus =
  | 'pendente_revisao'
  | 'correcoes_pendentes'
  | 'aprovada_para_video'
  | 'video_produzido'
  | 'video_publicado';

export interface LessonVideoEntry {
  lessonId: string;
  numeroAula: string;
  titulo: string;
  editorialStatus: EditorialStatus;
  videoUrl: string | null;
  instagramReelUrl: string | null;
  publishedAt: string | null;
  scriptVersion: string | null;
  notes: string;
}

const lessons = (rawRegistry.lessons ?? []) as LessonVideoEntry[];
const videoMap = new Map<string, LessonVideoEntry>(lessons.map((item) => [item.lessonId, item]));

function isSafeHttpsUrl(url: string | null | undefined): url is string {
  return typeof url === 'string' && url.startsWith('https://');
}

export function getLessonVideo(lessonId: string): {
  videoUrl: string | null;
  instagramReelUrl: string | null;
  publishedAt: string | null;
} | null {
  const entry = videoMap.get(lessonId);
  if (!entry) return null;
  const videoUrl = isSafeHttpsUrl(entry.videoUrl) ? entry.videoUrl : null;
  const instagramReelUrl = isSafeHttpsUrl(entry.instagramReelUrl) ? entry.instagramReelUrl : null;
  if (!videoUrl && !instagramReelUrl) return null;
  return {
    videoUrl,
    instagramReelUrl,
    publishedAt: entry.publishedAt ?? null,
  };
}
