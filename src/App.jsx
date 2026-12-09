import { useEffect, useState } from 'react';
import AlbumCard from './components/AlbumCard';
import mockData from '../listened-albums.json';
import './App.css';

const emptyForm = { 
  title: '', 
  artist: '', 
  coverUrl: '', 
  rating: 0, 
  review: '' 
};

function loadAlbums() {
  try {
    const saved = localStorage.getItem('my_album_list');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('my_album_list', JSON.stringify(mockData));
    return mockData;
  } catch {
    return mockData;
  }
}

function getInitialTheme() {
  const saved = localStorage.getItem('listened-theme');
  if (saved) return saved;

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function App() {
  const [albums, setAlbums] = useState(loadAlbums);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [ratingError, setRatingError] = useState(false);

  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('listened-theme', theme);
  }, [theme]);

  const commitAlbums = (nextAlbums) => {
    localStorage.setItem('my_album_list', JSON.stringify(nextAlbums));
    setAlbums(nextAlbums);
  };

  const deleteAlbum = (id) => {
    commitAlbums(albums.filter((album) => album.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(emptyForm);
    }
  };

  const startEditing = (album) => {
    setEditingId(album.id);
    setForm({
      title: album.title,
      artist: album.artist,
      coverUrl: album.coverUrl || '',
      rating: album.rating || 0,
      review: album.review || '',
    });
    document.getElementById('album-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setRatingError(false);
  };

  const saveAlbum = (event) => {
    event.preventDefault();
    if (!form.rating) {
      setRatingError(true);
      return;
    }
    const albumData = {
      ...form,
      coverUrl: form.coverUrl.trim() || `https://picsum.photos/seed/${encodeURIComponent(form.title)}/500/500`,
      rating: Number(form.rating),
      review: form.review.trim(),
    };

    if (editingId) {
      commitAlbums(albums.map((album) => (
        album.id === editingId ? { ...album, ...albumData } : album
      )));
    } else {
      commitAlbums([{
        id: globalThis.crypto?.randomUUID?.() || `album-${Date.now()}`,
        ...albumData,
        dateAdded: new Date().toISOString().slice(0, 10),
      }, ...albums]);
    }
    resetForm();
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Listened home">
          listened<span>.</span>
        </a>

        <span className="topbar-note">A personal record of what you hear</span>

        <div className='topbar-actions'>
          <button
            className="theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'dark'}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? '☀ Light' : '◐ Dark'}
          </button>

          <a className="topbar-link" href="#collection">
            Your collection <span aria-hidden="true">↘</span>
          </a>
        </div>
      </header>

      <section className="intro" id="top">
        <div className="intro-copy">
          <p className="eyebrow">THE ALBUM JOURNAL</p>
          <h1>Keep the ones<br />that stay with you.</h1>
          <p className="intro-description">A home for the albums you have listened to, loved, and want to remember.</p>
        </div>
        <div className="intro-mark" aria-hidden="true">
          <span className="mark-disc"><span /></span>
          <span className="mark-caption">PLAY IT<br />BACK</span>
        </div>
      </section>

      <section className="workspace" aria-label="Album collection tools">
        <form className="album-form" id="album-form" onSubmit={saveAlbum}>
          <div className="form-heading">
            <div>
              <p className="eyebrow">{editingId ? 'UPDATE YOUR ENTRY' : 'ADD TO YOUR JOURNAL'}</p>
              <h2>{editingId ? 'Edit an album' : 'Log an album'}</h2>
            </div>
            {editingId && <button className="text-button" type="button" onClick={resetForm}>Cancel edit</button>}
          </div>

          <div className="form-fields">
            <label className="field">
              <span>Album title</span>
              <input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Blue" />
            </label>
            <label className="field">
              <span>Artist</span>
              <input required value={form.artist} onChange={(event) => setForm({ ...form, artist: event.target.value })} placeholder="e.g. Joni Mitchell" />
            </label>
            <label className="field field-wide">
              <span>Cover image URL <small>Optional</small></span>
              <input type="url" value={form.coverUrl} onChange={(event) => setForm({ ...form, coverUrl: event.target.value })} placeholder="https://..." />
            </label>
            <fieldset className="rating-field">
              <legend>Your rating</legend>
              <div className="star-picker" role="radiogroup" aria-label="Rating from 1 to 5 stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                    aria-checked={Number(form.rating) === star}
                    className={Number(form.rating) >= star ? 'star-button selected' : 'star-button'}
                    key={star}
                    onClick={() => {
                      setForm({ ...form, rating: star });
                      setRatingError(false);
                    }}
                    role="radio"
                    type="button"
                  >★</button>
                ))}
                <span className="rating-hint">{form.rating ? `${form.rating} / 5` : 'Choose stars'}</span>
              </div>
              {ratingError && <span className="rating-error">Choose a star rating before saving.</span>}
            </fieldset>
            <label className="field field-wide">
              <span>Your review <small>Optional</small></span>
              <textarea rows="3" value={form.review} onChange={(event) => setForm({ ...form, review: event.target.value })} placeholder="What did this album leave you with?" />
            </label>
          </div>
          <div className="form-footer">
            <span className="form-note">Your rating is required. The rest can be filled in later.</span>
            <button className="submit-button" type="submit">{editingId ? 'Save changes' : 'Add to listened'} <span aria-hidden="true">↗</span></button>
          </div>
        </form>

        <section className="collection" id="collection">
          <div className="collection-heading">
            <div>
              <p className="eyebrow">YOUR LISTENING HISTORY</p>
              <h2>Listened to</h2>
            </div>
            <span className="album-count"><strong>{albums.length}</strong> {albums.length === 1 ? 'album' : 'albums'}</span>
          </div>
          {albums.length > 0 ? (
            <div className="album-grid">
              {albums.map((album) => (
                <AlbumCard key={album.id} album={album} onDelete={deleteAlbum} onUpdate={startEditing} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-symbol" aria-hidden="true">♫</span>
              <h3>Your next favorite starts here.</h3>
              <p>Add an album above to begin your listening journal.</p>
            </div>
          )}
        </section>
      </section>
      <footer className="page-footer"><span>LISTEN CLOSELY.</span><span>Made for the music that stays.</span></footer>
    </main>
  );
}

export default App;
