import { useEffect, useId, useRef, useState } from 'react';
import { Cover, Portrait } from '../art/Cover.jsx';
import { blankAlbum, toArtist, toForm, validate } from '../data/artistForm.js';
import { createArtist, editArtist } from '../data/library.js';
import { toast } from '../data/toasts.js';
import { artistPath, navigate } from '../lib/router.js';
import { formatMoney, plural } from '../lib/format.js';
import { IconButton } from './controls.jsx';
import { Dialog } from './Dialog.jsx';
import { Icon } from './Icon.jsx';

function Field({ label, error, className, ...props }) {
  const id = useId();
  return (
    <div className={className ? `field ${className}` : 'field'}>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {error && <small id={`${id}-error`} className="field-error">{error}</small>}
    </div>
  );
}

function Form({ artist, genres, draft, draftRef, onClose, onSaved }) {
  const [initial] = useState(() => toForm(artist));
  const [form, setForm] = useState(draft ?? initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const genreList = useId();

  useEffect(() => {
    draftRef.current = JSON.stringify(form) === JSON.stringify(initial) ? null : form;
  }, [form, initial, draftRef]);

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const setAlbum = (key, name, value) =>
    setForm((f) => ({ ...f, albums: f.albums.map((al) => (al.key === key ? { ...al, [name]: value } : al)) }));
  const bind = (name) => ({ value: form[name], error: errors[name], onChange: (e) => set(name, e.target.value) });
  const bindAlbum = (al, name) => ({
    value: al[name],
    error: errors[`album-${al.key}-${name}`],
    onChange: (e) => setAlbum(al.key, name, e.target.value),
  });

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      const element = event.currentTarget;
      requestAnimationFrame(() => element.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setSaving(true);
    try {
      const saved = artist ? await editArtist(artist._id, toArtist(form)) : await createArtist(toArtist(form));
      onSaved();
      toast({ message: artist ? 'Changes saved' : `${saved.name} added to your library` });
      if (!artist) navigate(artistPath(saved._id));
    } catch (error) {
      setSaving(false);
      toast({ message: `Couldn’t save. ${error.message}` });
    }
  };

  const name = form.name.trim() || 'New artist';

  return (
    <form className="sheet-body" onSubmit={submit} noValidate>
      <header>
        <h2>{artist ? 'Edit artist' : 'Add an artist'}</h2>
        <IconButton icon="close" label="Close" onClick={onClose} />
      </header>

      <div className="sheet-scroll">
        <div className="preview" aria-hidden="true">
          <Portrait name={name} image={form.image} />
          <div>
            <strong>{name}</strong>
            <span>{[form.genre || 'Genre', form.retired ? 'Retired' : 'Active'].join(' · ')}</span>
            <span>
              {plural(form.albums.length, 'record')}
              {form.netWorth && !errors.netWorth ? ` · ${formatMoney(Number(form.netWorth))}` : ''}
            </span>
          </div>
        </div>

        <div className="fields">
          <Field label="Name" className="wide" data-autofocus required autoComplete="off" {...bind('name')} />
          <Field label="Genre" list={genreList} autoComplete="off" {...bind('genre')} />
          <datalist id={genreList}>
            {genres.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          <Field label="Label" {...bind('labelName')} />
          <Field label="Age" inputMode="numeric" {...bind('age')} />
          <Field label="Years active" inputMode="numeric" {...bind('yearsActive')} />
          <Field label="Net worth (USD)" inputMode="decimal" {...bind('netWorth')} />
          <label className="switch">
            <input type="checkbox" role="switch" checked={form.retired} onChange={(e) => set('retired', e.target.checked)} />
            <span aria-hidden="true" />
            Retired
          </label>
          <Field label="Website" className="wide" type="url" placeholder="https://" {...bind('website')} />
          <Field label="Photo URL (optional)" className="wide" type="url" placeholder="https://" {...bind('image')} />
        </div>

        <h3>Records</h3>
        {form.albums.map((al, i) => (
          <fieldset key={al.key} className="album-fields">
            <legend className="sr-only">Record {i + 1}</legend>
            <span className="album-fields-art">
              <Cover seed={al.title || al.key} image={al.image} />
            </span>
            <div className="fields">
              <Field label="Title" className="wide" {...bindAlbum(al, 'title')} />
              <Field label="Released" type="date" {...bindAlbum(al, 'date')} />
              <Field label="Tracks" inputMode="numeric" {...bindAlbum(al, 'numberTracks')} />
              <Field label="Copies sold" inputMode="numeric" {...bindAlbum(al, 'copiesSold')} />
              <Field label="Revenue (USD)" inputMode="decimal" {...bindAlbum(al, 'revenue')} />
              <Field label="Cover URL (optional)" className="wide" type="url" placeholder="https://" {...bindAlbum(al, 'image')} />
            </div>
            <IconButton icon="trash" label={`Remove ${al.title || `record ${i + 1}`}`} onClick={() => setForm((f) => ({ ...f, albums: f.albums.filter((x) => x.key !== al.key) }))} />
          </fieldset>
        ))}
        <button type="button" className="btn ghost full" onClick={() => setForm((f) => ({ ...f, albums: [...f.albums, blankAlbum()] }))}>
          <Icon name="plus" size={18} /> Add a record
        </button>
      </div>

      <footer>
        <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn solid" disabled={saving}>{saving ? 'Saving…' : artist ? 'Save changes' : 'Add artist'}</button>
      </footer>
    </form>
  );
}

export function ArtistSheet({ state, artists, onClose, onRestore }) {
  const [last, setLast] = useState(state);
  if (state && state !== last) setLast(state);
  const draftRef = useRef(null);
  const artist = last?.artistId ? artists.find((a) => a._id === last.artistId) : null;
  const genres = [...new Set(artists.map((a) => a.genre).filter(Boolean))].sort();

  // Closing with unsaved work never asks "are you sure?"; it offers the draft back.
  const discard = () => {
    const draft = draftRef.current;
    draftRef.current = null;
    onClose();
    if (!draft) return;
    const target = last?.artistId;
    toast({
      message: 'Draft discarded',
      actionLabel: 'Restore',
      duration: 7000,
      onAction: () => onRestore({ artistId: target, draft, nonce: Date.now() }),
    });
  };
  const saved = () => {
    draftRef.current = null;
    onClose();
  };

  return (
    <Dialog open={Boolean(state)} onClose={discard} lightDismiss={false} label={artist ? 'Edit artist' : 'Add an artist'} className="sheet">
      <Form key={last?.nonce} artist={artist} genres={genres} draft={last?.draft} draftRef={draftRef} onClose={discard} onSaved={saved} />
    </Dialog>
  );
}
