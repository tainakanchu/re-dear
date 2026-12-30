/** Contracts shared by the page and the data files. */

export type Region = "TW" | "CN" | "HK" | "MO" | "JP" | "KR" | "SG" | "MY" | "TH" | "OTHER" | "ONLINE";

/**
 * oneman     – the band's own headline show or tour stop
 * coheadline – a shared live house bill
 * milestone  – a first (first show in Japan, …) or another turning point that is not a headline show
 * festival   – a music festival
 * campus     – an event of a school or its students
 */
export type Category = "oneman" | "coheadline" | "milestone" | "festival" | "campus";

export interface Source {
  url: string;
  label: string;
}

export interface Show {
  /** Stable slug, saved in visitors' browsers. Never change it once published. */
  id: string;
  /** Local date, YYYY-MM-DD. */
  date: string;
  /** Tour or series id from tours.json. */
  tour: string;
  /** Only when it differs from the tour title. */
  title?: string;
  /** Chinese name, such as 高雄. */
  city: string;
  region: Region;
  /** For a campus show the school, by its official name without 國立 or 私立, or the hall if it was held outside. */
  venue: string;
  category: Category;
  /** Drawing for a show whose tour's motif does not fit, such as a festival. */
  motif?: string;
  with?: string[];
  note?: string;
  /** likely = announced or reported, but nothing first-hand shows that it took place. */
  confidence: "confirmed" | "likely";
  sources: Source[];
}

export interface Tour {
  id: string;
  title: string;
  /** For the stamps, where the title is too long for two lines. */
  short?: string;
  subtitle?: string;
  /** Album era, id from albums.json. */
  album: string | null;
  motif: string;
  kind: Category;
}

export interface Album {
  id: string;
  title: string;
  year: number;
}

/** Lengths are in code points. */
export const LIMITS = { name: 20, ownTitle: 24, ownCity: 10 } as const;

/** Drawings a visitor can choose from for a show of their own; the first is the default. */
export const OWN_MOTIFS = ["postbox", "campus", "street", "shop", "mic", "boba"] as const;
export type OwnMotif = (typeof OWN_MOTIFS)[number];

/** A show the visitor adds because the list does not have it. */
export interface OwnShow {
  /** "own-" followed by random characters. */
  id: string;
  /** YYYY-MM-DD, or only YYYY-MM or YYYY when the rest is forgotten. */
  date: string;
  title: string;
  /** Free text, may be empty. */
  city: string;
  motif: OwnMotif;
}

export interface Selection {
  name: string;
  /** Ids from the list. */
  shows: string[];
  own: OwnShow[];
}

export type ImageDesign = "stamps" | "letter" | "cover";
export type ImageSize = "story" | "feed";
/** How many shows are on the image of somebody who has been to more than five. */
export type ImageAmount = "five" | "all";
