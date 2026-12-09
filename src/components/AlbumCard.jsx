const AlbumCard = ({ album, onUpdate, onDelete }) => {
  return (
    <article className="album-card">
      <div className="cover-wrap">
        <img
          className="album-cover"
          src={album.coverUrl || `https://picsum.photos/seed/${encodeURIComponent(album.title)}/500/500`}
          alt={`${album.title} cover`}
          loading="lazy"
        />
        <span className="cover-index">{String(album.dateAdded || '').slice(0, 4)}</span>
      </div>
      <div className="album-info">
        <div className="album-title-row">
          <div>
            <h3>{album.title}</h3>
            <p className="album-artist">{album.artist}</p>
          </div>
          <span className="card-rating" aria-label={`${album.rating} out of 5 stars`}>{'★'.repeat(album.rating)}<span>{'★'.repeat(5 - album.rating)}</span></span>
        </div>
        {album.review && <p className="album-review">“{album.review}”</p>}
        <div className="card-actions">
          <button className="action-button" onClick={() => onUpdate(album)} type="button">Edit entry <span aria-hidden="true">↗</span></button>
          <button className="delete-button" onClick={() => onDelete(album.id)} type="button" aria-label={`Delete ${album.title}`}>Delete</button>
        </div>
      </div>
    </article>
  );
};

export default AlbumCard;
