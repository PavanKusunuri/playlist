import { describe, expect, it } from 'vitest';
import { parseQuery, search } from '../src/search/intent.js';
import { seedArtists } from '../src/data/seed.js';

const genres = seedArtists.map((a) => a.genre);
const run = (q) => search(seedArtists, parseQuery(q, genres));
const titles = (q) => run(q).albums.map(({ album }) => album.title);
const labels = (q) => parseQuery(q, genres).filters.map((f) => f.label);

describe('parseQuery', () => {
  it('reads status and genre together', () => {
    expect(labels('retired jazz artists')).toEqual(['Retired', 'Jazz']);
    expect(run('retired jazz artists').artists.map((a) => a.name)).toEqual(['Kofi Adomako']);
  });

  it('understands sales thresholds with units', () => {
    expect(labels('over 2m copies')).toEqual(['Over 2M copies']);
    expect(titles('over 2m copies').sort()).toEqual(['Barn Swallow Songs', 'Honey & Wire']);
    expect(titles('under 100k')).toEqual(['Low Tide Letters', 'Northern Rooms']);
  });

  it('understands years and decades', () => {
    expect(titles('1970s')).toEqual(['Barn Swallow Songs']);
    expect(titles('90s')).toEqual(['Evening Ledger']);
    expect(titles('before 1984')).toEqual(['Barn Swallow Songs']);
    expect(titles('in 1998')).toEqual(['Evening Ledger']);
  });

  it('matches genres written loosely', () => {
    expect(labels('lofi hip hop')).toEqual(['Lo-fi hip hop']);
    expect(labels('lo fi hip hop')).toEqual(['Lo-fi hip hop']);
    expect(labels('neo soul')).toEqual(['Neo-soul']);
  });

  it('leaves titles alone when no filter was understood', () => {
    expect(parseQuery('Barn Swallow Songs', genres)).toEqual({ filters: [], text: 'barn swallow songs' });
    expect(titles('barn swallow songs')).toEqual(['Barn Swallow Songs']);
  });
});
