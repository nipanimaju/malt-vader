// Linki do profili społecznościowych (nagłówek, stopka, menu, blok „Obserwuj” pod wpisem i JSON-LD sameAs).
// Pusty adres = ikona się nie pokazuje.
export const SOCIAL = {
  instagram: 'https://www.instagram.com/malt_vader/',
  facebook: 'https://www.facebook.com/malt.vader',
  youtube: 'https://www.youtube.com/@MaltVader',
};

export const SOCIAL_NAME = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' } as const;

/** Wypełnione profile – do pętli w szablonach i do `sameAs` w JSON-LD. */
export const SOCIAL_LINKS = (Object.entries(SOCIAL) as [keyof typeof SOCIAL, string][]).filter(([, url]) => url);

export const SITE_NAME = 'Malt Vader';
export const AUTHOR = 'Malt Vader';
