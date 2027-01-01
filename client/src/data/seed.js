// Fictional artists and records. Field names match database/models/*.js.
const album = (title, date, copiesSold, numberTracks) => ({
  title,
  date,
  copiesSold,
  numberTracks,
  image: '',
  revenue: Math.round(copiesSold * 8.6),
});

const artist = (name, genre, age, yearsActive, netWorth, labelName, retired, albums) => ({
  name,
  genre,
  age,
  yearsActive,
  netWorth,
  labelName,
  retired,
  image: '',
  website: `https://${name.toLowerCase().replace(/^the /, '').replace(/[^a-z]+/g, '')}.example.com`,
  albums,
});

export const seedArtists = [
  artist('Neon Harbor', 'Synthwave', 31, 9, 6400000, 'Chrome Tape', false, [
    album('Afterglow Drive', '2026-11-20', 890000, 10),
    album('Midnight Freight', '2023-03-03', 1600000, 11),
  ]),
  artist('Ines Okafor-Lindqvist', 'Neo-soul', 27, 6, 5100000, 'Velvet Room', false, [
    album('Honey & Wire', '2026-02-13', 2300000, 12),
    album('Small Ceremonies', '2023-07-28', 780000, 9),
  ]),
  artist('Marisol Vane', 'Dream pop', 29, 8, 4200000, 'Tidewater Records', false, [
    album('Salt Hours', '2025-03-14', 412000, 10),
    album('Glass Orchard', '2022-09-02', 268000, 9),
    album('Low Tide Letters', '2019-05-24', 91000, 8),
  ]),
  artist('Kofi Adomako', 'Jazz', 68, 38, 7800000, 'Blue Lantern', true, [
    album('Evening Ledger', '1998-04-17', 1400000, 7),
    album('The Cartographer', '2006-11-10', 730000, 8),
    album('Last Set at Nine', '2019-01-18', 210000, 6),
  ]),
  artist('The Paper Comets', 'Indie rock', 34, 12, 8900000, 'Northbound', false, [
    album('Static Bloom', '2024-06-07', 620000, 11),
    album('Kites Over Concrete', '2021-02-12', 1100000, 12),
    album('Porchlight', '2016-10-21', 340000, 10),
  ]),
  artist('Dario Quill', 'Lo-fi hip hop', 24, 5, 2300000, 'Basement Press', false, [
    album('Notes from the 4th Floor', '2026-05-15', 1900000, 14),
    album('Cassette Weather', '2024-01-19', 640000, 12),
  ]),
  artist('Ruth Calloway', 'Folk', 74, 50, 12500000, 'Hearthstone', true, [
    album('Barn Swallow Songs', '1977-06-01', 3100000, 12),
    album('The Long Field', '1984-09-14', 1200000, 10),
    album('Winter Almanac', '2011-12-02', 180000, 9),
  ]),
  artist('Lumen Atlas', 'Ambient', 40, 15, 1700000, 'Quiet Signal', false, [
    album('Tidal Memory', '2025-11-07', 156000, 6),
    album('Northern Rooms', '2020-04-10', 98000, 7),
  ]),
];
