export const publicationLanguages = {en:"English",fr:"French",ar:"Arabic",pt:"Portuguese",es:"Spanish",zh:"Chinese",ha:"Hausa",yo:"Yoruba",ig:"Igbo",other:"Other"} as const;
export type Publication = {url:string;language:keyof typeof publicationLanguages;category:string;featured:boolean;display_order:number;cover?:string;location?:string};

export function youtubeVideoId(url: string): string | null {
  // Django emits a canonical URL. Never insert administrator-supplied markup.
  const match = /^https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})$/.exec(url);
  return match?.[1] ?? null;
}

export function documentUrl(value: string): string | null {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.username || u.password || u.port || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}$/i.test(u.hostname) || /\.(?:local|localhost|internal|test|invalid|example)$/i.test(u.hostname)) return null;
    return u.href;
  } catch { return null; }
}
export function publicationDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "" : new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(date);
}
