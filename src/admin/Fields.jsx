import { useState } from "react";
import { MediaLightbox } from "../components/MediaGallery.jsx";
import { imageList } from "../content/media.js";
import { getPath, moveItem, setPath } from "./paths.js";
import { uploadPicture, uploadVideo } from "./uploadMedia.js";

export function FieldList({ data, fields, onChange }) {
  return (
    <div className="admin-fields">
      {fields.map((field) => (
        <Field key={field.path || field.src || field.label} data={data} field={field} onChange={onChange} />
      ))}
    </div>
  );
}

function Field({ data, field, onChange }) {
  if (field.type === "list") return <ListField data={data} field={field} onChange={onChange} />;
  if (field.type === "strings") return <StringsField data={data} field={field} onChange={onChange} />;
  if (field.type === "image" || field.type === "images") return <ImagesField data={data} field={field} onChange={onChange} />;
  if (field.type === "videos") return <VideosField data={data} field={field} onChange={onChange} />;
  if (field.type === "checkbox") {
    return (
      <label className="admin-check">
        <input
          type="checkbox"
          checked={Boolean(getPath(data, field.path))}
          onChange={(event) => onChange(setPath(data, field.path, event.target.checked))}
        />
        {field.label}
      </label>
    );
  }

  const value = getPath(data, field.path) ?? "";
  const common = {
    id: field.path,
    value,
    onChange: (event) => {
      const next = field.type === "number" ? Number(event.target.value) : event.target.value;
      onChange(setPath(data, field.path, next));
    },
  };

  return (
    <label className="admin-field">
      <span>{field.label}</span>
      {field.type === "textarea" ? (
        <textarea rows={4} {...common} />
      ) : field.type === "select" ? (
        <select {...common}>
          {(field.options || []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input type={field.type === "number" ? "number" : "text"} {...common} />
      )}
    </label>
  );
}

function StringsField({ data, field, onChange }) {
  const items = getPath(data, field.path) || [];
  const [openIndex, setOpenIndex] = useState(null);
  const update = (next) => onChange(setPath(data, field.path, next));

  const addItem = () => {
    update([...items, ""]);
    setOpenIndex(items.length);
  };

  const deleteItem = (index) => {
    if (!window.confirm("Delete this item?")) return;
    update(items.filter((_, i) => i !== index));
    setOpenIndex((current) => {
      if (current == null) return null;
      if (current === index) return null;
      return current > index ? current - 1 : current;
    });
  };

  return (
    <div className="admin-list">
      <div className="admin-list__head">
        <strong>{field.label}</strong>
        <button type="button" className="admin-btn" onClick={addItem}>
          Add new
        </button>
      </div>
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <article className="admin-card" key={`${field.path}-${index}`}>
            <div className="admin-list__head">
              <h3>{item || `Item ${index + 1}`}</h3>
              <ItemButtons
                index={index}
                total={items.length}
                editing={open}
                onEdit={() => setOpenIndex(open ? null : index)}
                onMove={(dir) => {
                  update(moveItem(items, index, dir));
                  setOpenIndex((current) => (current === index ? index + dir : current));
                }}
                onDelete={() => deleteItem(index)}
              />
            </div>
            {open ? (
              <div className="admin-fields">
                {field.multiline ? (
                  <textarea
                    rows={3}
                    value={item}
                    onChange={(event) => update(items.map((entry, i) => (i === index ? event.target.value : entry)))}
                  />
                ) : (
                  <input
                    type="text"
                    value={item}
                    onChange={(event) => update(items.map((entry, i) => (i === index ? event.target.value : entry)))}
                  />
                )}
                <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setOpenIndex(null)}>
                  Done
                </button>
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}

function ListField({ data, field, onChange }) {
  const items = getPath(data, field.path) || [];
  const [openIndex, setOpenIndex] = useState(null);
  const update = (next) => onChange(setPath(data, field.path, next));

  const addItem = () => {
    update([...items, JSON.parse(JSON.stringify(field.blank || {}))]);
    setOpenIndex(items.length);
  };

  const deleteItem = (index) => {
    if (!window.confirm("Delete this item?")) return;
    update(items.filter((_, i) => i !== index));
    setOpenIndex((current) => {
      if (current == null) return null;
      if (current === index) return null;
      return current > index ? current - 1 : current;
    });
  };

  return (
    <div className="admin-list">
      <div className="admin-list__head">
        <strong>{field.label}</strong>
        <button type="button" className="admin-btn" onClick={addItem}>
          Add new
        </button>
      </div>
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <article className="admin-card" key={`${field.path}-${index}`}>
            <div className="admin-list__head">
              <h3>{field.itemLabel ? field.itemLabel(item, index) || `Item ${index + 1}` : `Item ${index + 1}`}</h3>
              <ItemButtons
                index={index}
                total={items.length}
                editing={open}
                onEdit={() => setOpenIndex(open ? null : index)}
                onMove={(dir) => {
                  update(moveItem(items, index, dir));
                  setOpenIndex((current) => (current === index ? index + dir : current));
                }}
                onDelete={() => deleteItem(index)}
              />
            </div>
            {open ? (
              <>
                <FieldList
                  data={item}
                  fields={field.fields}
                  onChange={(nextItem) => update(items.map((entry, i) => (i === index ? nextItem : entry)))}
                />
                <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setOpenIndex(null)}>
                  Done
                </button>
              </>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}

function ItemButtons({ index, total, editing, onEdit, onMove, onDelete, hideEdit }) {
  return (
    <div className="admin-list__actions">
      {hideEdit ? null : (
        <button type="button" className="admin-btn admin-btn--ghost" onClick={onEdit}>
          {editing ? "Done" : "Edit"}
        </button>
      )}
      <button type="button" className="admin-btn admin-btn--ghost" disabled={index === 0} onClick={() => onMove(-1)}>
        Move up
      </button>
      <button type="button" className="admin-btn admin-btn--ghost" disabled={index === total - 1} onClick={() => onMove(1)}>
        Move down
      </button>
      <button type="button" className="admin-btn admin-btn--danger" onClick={onDelete}>
        Delete
      </button>
    </div>
  );
}

function writeImages(data, field, images) {
  let next = setPath(data, field.path, images);
  const first = images[0] || { src: "", alt: "" };
  if (field.src) next = setPath(next, field.src, first.src);
  if (field.alt) next = setPath(next, field.alt, first.alt);
  if (field.objectPath) next = setPath(next, field.objectPath, { src: first.src, alt: first.alt });
  return next;
}

function ImagesField({ data, field, onChange }) {
  const images = imageList(getPath(data, field.path), field.src ? getPath(data, field.src) : "", field.alt ? getPath(data, field.alt) : "");
  const [status, setStatus] = useState("");
  const [statusKind, setStatusKind] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);

  const update = (nextImages) => onChange(writeImages(data, field, nextImages));

  const uploadFiles = async (fileList) => {
    const files = [...(fileList || [])];
    if (!files.length) return;
    setBusy(true);
    setStatus("");
    setStatusKind("");
    try {
      const uploaded = [];
      for (const file of files) {
        const src = await uploadPicture(file);
        uploaded.push({ src, alt: "" });
      }
      update([...images, ...uploaded]);
      setStatus(uploaded.length > 1 ? "Pictures uploaded. Save the page to publish them." : "Picture uploaded. Save the page to publish it.");
      setStatusKind("ok");
    } catch (error) {
      setStatus(error?.message || "The picture could not be uploaded.");
      setStatusKind("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-image">
      <span className="admin-field__label">{field.label}</span>
      {images.length ? (
        <div className="admin-thumbs">
          {images.map((item, index) => (
            <article className="admin-thumb" key={`${item.src}-${index}`}>
              <button type="button" className="admin-thumb__preview" onClick={() => setPreview(index)} aria-label={`Preview picture ${index + 1}`}>
                <img src={item.src} alt={item.alt || `Picture ${index + 1}`} />
              </button>
              <label className="admin-field">
                <span>Alt text</span>
                <input
                  type="text"
                  value={item.alt || ""}
                  onChange={(event) => update(images.map((entry, i) => (i === index ? { ...entry, alt: event.target.value } : entry)))}
                />
              </label>
              <ItemButtons
                index={index}
                total={images.length}
                editing={false}
                hideEdit
                onEdit={() => {}}
                onMove={(dir) => update(moveItem(images, index, dir))}
                onDelete={() => {
                  if (!window.confirm("Remove this picture?")) return;
                  update(images.filter((_, i) => i !== index));
                }}
              />
            </article>
          ))}
        </div>
      ) : (
        <p className="admin-muted">No pictures yet.</p>
      )}
      <div className="admin-image__actions">
        <label className="admin-btn">
          {busy ? "Uploading…" : images.length ? "Add pictures" : "Upload pictures"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif"
            multiple
            disabled={busy}
            onChange={(event) => {
              uploadFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </div>
      {status ? (
        <p className={statusKind === "error" ? "admin-banner admin-banner--bad" : "admin-muted"} role={statusKind === "error" ? "alert" : undefined}>
          {status}
        </p>
      ) : null}
      <MediaLightbox
        items={images.map((item) => ({ type: "image", src: item.src, alt: item.alt, title: item.alt }))}
        index={preview || 0}
        open={preview != null}
        onClose={() => setPreview(null)}
        onIndex={setPreview}
        label={field.label}
      />
    </div>
  );
}

function VideosField({ data, field, onChange }) {
  const videos = getPath(data, field.path) || [];
  const [status, setStatus] = useState("");
  const [statusKind, setStatusKind] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState(null);

  const update = (next) => onChange(setPath(data, field.path, next));

  const uploadFiles = async (fileList) => {
    const files = [...(fileList || [])];
    if (!files.length) return;
    setBusy(true);
    setStatus("");
    setStatusKind("");
    setProgress(0);
    try {
      const uploaded = [];
      for (const file of files) {
        const src = await uploadVideo(file, setProgress);
        uploaded.push({ src, title: file.name.replace(/\.[^.]+$/, ""), poster: "", posterAlt: "" });
      }
      update([...videos, ...uploaded]);
      setStatus(uploaded.length > 1 ? "Videos uploaded. Save the page to publish them." : "Video uploaded. Save the page to publish it.");
      setStatusKind("ok");
    } catch (error) {
      setStatus(error?.message || "The video could not be uploaded.");
      setStatusKind("error");
    } finally {
      setBusy(false);
    }
  };

  const uploadPoster = async (index, file) => {
    if (!file) return;
    setBusy(true);
    setStatus("");
    try {
      const src = await uploadPicture(file);
      update(videos.map((item, i) => (i === index ? { ...item, poster: src } : item)));
      setStatus("Poster uploaded. Save the page to publish it.");
      setStatusKind("ok");
    } catch (error) {
      setStatus(error?.message || "The poster could not be uploaded.");
      setStatusKind("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-image">
      <span className="admin-field__label">{field.label}</span>
      {videos.length ? (
        <div className="admin-thumbs">
          {videos.map((item, index) => (
            <article className="admin-thumb" key={`${item.src}-${index}`}>
              <button type="button" className="admin-thumb__preview" onClick={() => setPreview(index)} aria-label={`Preview video ${index + 1}`}>
                {preview != null ? (
                  item.poster ? <img src={item.poster} alt="" /> : <span>Video</span>
                ) : item.poster ? (
                  <img src={item.poster} alt="" />
                ) : (
                  <video src={item.src} muted playsInline preload="metadata" />
                )}
              </button>
              <label className="admin-field">
                <span>Video title</span>
                <input
                  type="text"
                  value={item.title || ""}
                  onChange={(event) => update(videos.map((entry, i) => (i === index ? { ...entry, title: event.target.value } : entry)))}
                />
              </label>
              <div className="admin-image__actions">
                <label className="admin-btn admin-btn--ghost">
                  {item.poster ? "Replace poster" : "Upload poster"}
                  <input
                    className="admin-poster-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif"
                    disabled={busy}
                    onChange={(event) => {
                      uploadPoster(index, event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </label>
                {item.poster ? (
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger"
                    onClick={() => update(videos.map((entry, i) => (i === index ? { ...entry, poster: "", posterAlt: "" } : entry)))}
                  >
                    Remove poster
                  </button>
                ) : null}
              </div>
              <ItemButtons
                index={index}
                total={videos.length}
                editing={false}
                hideEdit
                onEdit={() => {}}
                onMove={(dir) => update(moveItem(videos, index, dir))}
                onDelete={() => {
                  if (!window.confirm("Remove this video?")) return;
                  update(videos.filter((_, i) => i !== index));
                }}
              />
            </article>
          ))}
        </div>
      ) : (
        <p className="admin-muted">No demo videos yet.</p>
      )}
      <div className="admin-image__actions">
        <label className="admin-btn">
          {busy ? "Uploading…" : "Upload videos"}
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
            multiple
            disabled={busy}
            onChange={(event) => {
              uploadFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </div>
      {busy ? (
        <div className="admin-progress" aria-live="polite">
          <span style={{ width: `${progress}%` }} />
          <em>{progress}%</em>
        </div>
      ) : null}
      {status ? (
        <p className={statusKind === "error" ? "admin-banner admin-banner--bad" : "admin-muted"} role={statusKind === "error" ? "alert" : undefined}>
          {status}
        </p>
      ) : null}
      <MediaLightbox
        items={videos.map((item) => ({
          type: "video",
          src: item.src,
          alt: item.title || "Demo video",
          title: item.title || "Demo video",
          poster: item.poster,
        }))}
        index={preview || 0}
        open={preview != null}
        onClose={() => setPreview(null)}
        onIndex={setPreview}
        label={field.label}
      />
    </div>
  );
}
