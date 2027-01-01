import { yearOf } from '../lib/format.js';

// Plain-language filters, parsed locally and shown back as chips so the
// person can see exactly what was understood. No model, no guessing.

const MULTIPLIER = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9 };
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseQuery(raw, genres = []) {
  let rest = ` ${raw.toLowerCase()} `;
  const filters = [];
  const take = (pattern, build) => {
    rest = rest.replace(pattern, (...match) => {
      filters.push(build(...match));
      return ' ';
    });
  };

  take(/(?<=\s)(?:the\s+)?((?:19|20)?\d0)['’]?s(?=\s)/g, (_, digits) => {
    let decade = Number(digits);
    if (digits.length === 2) decade += decade >= 30 ? 1900 : 2000;
    return { label: `${decade}s`, album: (al) => yearOf(al) >= decade && yearOf(al) < decade + 10 };
  });

  take(/\b(before|after|since|in|from)\s+((?:19|20)\d{2})\b/g, (_, word, digits) => {
    const year = Number(digits);
    const test = {
      before: (y) => y < year,
      after: (y) => y > year,
      since: (y) => y >= year,
      in: (y) => y === year,
      from: (y) => y === year,
    }[word];
    const label = word === 'in' || word === 'from' ? `Released ${year}` : `${word[0].toUpperCase()}${word.slice(1)} ${year}`;
    return { label, album: (al) => yearOf(al) !== null && test(yearOf(al)) };
  });

  take(
    /(over|more than|above|under|less than|below|>|<)\s*(\d+(?:\.\d+)?)\s*(thousand|million|billion|k|m|b)?\b(?:\s*(?:copies|sales|sold))?/g,
    (_, word, digits, unit) => {
      const limit = Number(digits) * (MULTIPLIER[unit] ?? 1);
      const more = ['over', 'more than', 'above', '>'].includes(word);
      return {
        label: `${more ? 'Over' : 'Under'} ${digits}${unit ? unit[0].toUpperCase() : ''} copies`,
        album: (al) => (more ? al.copiesSold > limit : al.copiesSold < limit),
      };
    },
  );

  take(/\b(retired|active)\b/g, (_, word) => ({
    label: word === 'retired' ? 'Retired' : 'Still active',
    artist: (a) => Boolean(a.retired) === (word === 'retired'),
  }));

  // Longest first, so "lo-fi hip hop" wins over a shorter overlap.
  for (const genre of [...new Set(genres.filter(Boolean))].sort((a, b) => b.length - a.length)) {
    const pattern = escape(genre.toLowerCase()).replace(/[\s-]+/g, '[\\s-]?');
    take(new RegExp(`(?<=\\s)${pattern}(?=\\s)`, 'g'), () => ({
      label: genre,
      artist: (a) => a.genre?.toLowerCase() === genre.toLowerCase(),
    }));
  }

  // Filler words are only filler once a filter was understood: "Barn Swallow Songs" is a title.
  if (filters.length) rest = rest.replace(/\b(albums?|artists?|records?|songs?|tracks?|music|by|with|copies|sold)\b/g, ' ');

  return { filters, text: rest.trim().replace(/\s+/g, ' ') };
}

export function search(artists, query, tracksOf = () => []) {
  const { filters, text } = query;
  const artistFilters = filters.filter((f) => f.artist);
  const albumFilters = filters.filter((f) => f.album);
  const has = (value) => (value ?? '').toLowerCase().includes(text);
  const passesArtist = (a) => artistFilters.every((f) => f.artist(a));
  const passesAlbum = (al) => albumFilters.every((f) => f.album(al));

  const pool = artists.filter(passesArtist);
  const pairs = pool.flatMap((artist) => (artist.albums ?? []).filter(passesAlbum).map((album) => ({ artist, album })));

  return {
    artists: pool.filter((a) => has(a.name) && (!albumFilters.length || (a.albums ?? []).some(passesAlbum))),
    albums: pairs.filter(({ artist, album }) => has(album.title) || has(artist.name)),
    tracks: text.length >= 2 ? pairs.flatMap(({ artist, album }) => tracksOf(artist, album)).filter((t) => has(t.title)) : [],
  };
}
