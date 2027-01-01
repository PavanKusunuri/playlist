// Form state is all strings; the schema wants numbers, dates and booleans.
const NUMBER_FIELDS = ['age', 'yearsActive', 'netWorth'];
const ALBUM_NUMBERS = ['copiesSold', 'numberTracks', 'revenue'];
const text = (v) => (v === undefined || v === null ? '' : String(v));

let keys = 0;

export const blankAlbum = () => {
  keys += 1;
  return { key: `new-${keys}`, title: '', date: '', numberTracks: '10', copiesSold: '', revenue: '', image: '' };
};

export function toForm(artist) {
  return {
    name: text(artist?.name),
    genre: text(artist?.genre),
    labelName: text(artist?.labelName),
    website: text(artist?.website),
    image: text(artist?.image),
    retired: Boolean(artist?.retired),
    ...Object.fromEntries(NUMBER_FIELDS.map((f) => [f, text(artist?.[f])])),
    albums: (artist?.albums ?? []).map((al) => ({
      key: al._id,
      _id: al._id,
      title: text(al.title),
      date: al.date ? String(al.date).slice(0, 10) : '',
      image: text(al.image),
      ...Object.fromEntries(ALBUM_NUMBERS.map((f) => [f, text(al[f])])),
    })),
  };
}

const badNumber = (value, { whole = false } = {}) =>
  value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0 || (whole && !Number.isInteger(Number(value))));
const badUrl = (value) => value.trim() !== '' && !/^https?:\/\/\S+\.\S+/i.test(value.trim());

export function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Give the artist a name.';
  if (badNumber(form.age, { whole: true })) errors.age = 'Use a whole number.';
  if (badNumber(form.yearsActive, { whole: true })) errors.yearsActive = 'Use a whole number.';
  if (badNumber(form.netWorth)) errors.netWorth = 'Use a positive number.';
  if (badUrl(form.website)) errors.website = 'Start with https://';
  if (badUrl(form.image)) errors.image = 'Start with https://';
  form.albums.forEach((al) => {
    if (!al.title.trim()) errors[`album-${al.key}-title`] = 'Name this record.';
    const tracks = al.numberTracks;
    if (badNumber(tracks, { whole: true }) || Number(tracks) > 30) errors[`album-${al.key}-numberTracks`] = '0 to 30.';
    if (badNumber(al.copiesSold, { whole: true })) errors[`album-${al.key}-copiesSold`] = 'Whole number.';
    if (badNumber(al.revenue)) errors[`album-${al.key}-revenue`] = 'Positive number.';
    if (badUrl(al.image)) errors[`album-${al.key}-image`] = 'Start with https://';
  });
  return errors;
}

const number = (v) => (v === '' ? 0 : Number(v));

export function toArtist(form) {
  return {
    name: form.name.trim(),
    genre: form.genre.trim(),
    labelName: form.labelName.trim(),
    website: form.website.trim(),
    image: form.image.trim(),
    retired: form.retired,
    ...Object.fromEntries(NUMBER_FIELDS.map((f) => [f, number(form[f])])),
    albums: form.albums.map((al) => ({
      ...(al._id ? { _id: al._id } : {}),
      title: al.title.trim(),
      date: al.date || null,
      image: al.image.trim(),
      ...Object.fromEntries(ALBUM_NUMBERS.map((f) => [f, number(al[f])])),
    })),
  };
}
