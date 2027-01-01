import { useState } from "react";
import { getPath, moveItem, setPath } from "./paths.js";
import { prepareImageForUpload } from "./prepareImage.js";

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
  if (field.type === "image") return <ImageField data={data} field={field} onChange={onChange} />;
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
      {field.type === "textarea" ? <textarea rows={4} {...common} /> : <input type={field.type === "number" ? "number" : "text"} {...common} />}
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

function ItemButtons({ index, total, editing, onEdit, onMove, onDelete }) {
  return (
    <div className="admin-list__actions">
      <button type="button" className="admin-btn admin-btn--ghost" onClick={onEdit}>
        {editing ? "Done" : "Edit"}
      </button>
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

function ImageField({ data, field, onChange }) {
  const src = getPath(data, field.src) || "";
  const alt = getPath(data, field.alt) || "";
  const [status, setStatus] = useState("");
  const [statusKind, setStatusKind] = useState("");
  const [busy, setBusy] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    setStatus("");
    setStatusKind("");
    try {
      const prepared = await prepareImageForUpload(file);
      const body = new FormData();
      body.append("file", prepared);
      const response = await fetch("/api/upload", { method: "POST", body, credentials: "same-origin" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus(payload.error || "The picture could not be uploaded.");
        setStatusKind("error");
        return;
      }
      onChange(setPath(data, field.src, payload.src));
      setStatus("Picture uploaded. Save the page to publish it.");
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
      {src ? <img src={src} alt={alt || "Preview"} className="admin-image__preview" /> : <p className="admin-muted">No picture yet.</p>}
      <div className="admin-image__actions">
        <label className="admin-btn">
          {busy ? "Uploading…" : src ? "Replace picture" : "Upload picture"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif"
            disabled={busy}
            onChange={(event) => {
              upload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
        {src ? (
          <button
            type="button"
            className="admin-btn admin-btn--danger"
            onClick={() => {
              onChange(setPath(data, field.src, ""));
              setStatus("Picture removed. Save the page to publish it.");
              setStatusKind("ok");
            }}
          >
            Remove picture
          </button>
        ) : null}
      </div>
      <label className="admin-field">
        <span>Alt text</span>
        <input type="text" value={alt} onChange={(event) => onChange(setPath(data, field.alt, event.target.value))} />
      </label>
      {status ? (
        <p className={statusKind === "error" ? "admin-banner admin-banner--bad" : "admin-muted"} role={statusKind === "error" ? "alert" : undefined}>
          {status}
        </p>
      ) : null}
    </div>
  );
}
