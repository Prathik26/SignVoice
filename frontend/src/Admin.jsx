import { useState, useEffect } from "react";
import { Users, LogOut, LayoutGrid, BookOpen, ListChecks, TrendingUp, Plus, Trash2, Pencil, X, MessageSquare, Mail, Check, UploadCloud } from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";
const API_BASE = "http://localhost:5000/api";

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "users", label: "Users", icon: Users },
  { key: "lessons", label: "Lessons", icon: BookOpen },
  { key: "quiz", label: "Quiz Questions", icon: ListChecks },
  { key: "feedback", label: "Feedback", icon: MessageSquare },
  { key: "messages", label: "Messages", icon: Mail },
];

function authHeaders(token) {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

// Uploads a single image file to GridFS via the admin upload endpoint.
// Returns the GridFS file id. It is stored as image_id on the lesson / item,
// and shown with imageSrc(id) below —
// the database never stores a URL.
async function uploadImage(file, token) {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${API_BASE}/admin/upload-image`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }, // no Content-Type — browser sets the multipart boundary
    body: formData,
  });
  if (!res.ok) throw new Error("Image upload failed");
  const data = await res.json();
  return data.id;
}

// Turns a stored GridFS id into a URL the <img> tag can load.
const imageSrc = (id) => (id ? `${API_BASE}/images/${id}` : "");

function Card({ children, style }) {
  return (
    <div style={{ background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 14, boxShadow: "0 8px 24px rgba(30,27,75,0.06)", ...style }}>
      {children}
    </div>
  );
}

function StatCard({ value, label, icon: Icon }) {
  return (
    <Card style={{ flex: 1, padding: "18px 20px" }}>
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 9,
          background: "rgba(124,111,240,0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 10,
        }}
      >
        <Icon size={16} color={SIGNAL} />
      </div>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700, color: INK }}>{value}</div>
      <div style={{ fontSize: 13, color: MUTED, marginTop: 3 }}>{label}</div>
    </Card>
  );
}

export default function Admin({ onLogout }) {
  const [tab, setTab] = useState("overview");
  const token = localStorage.getItem("token");

  return (
    <div style={{ minHeight: "100vh", width: "100vw", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 40px", borderBottom: `1px solid ${CARD_BORDER}`, background: "#FFFFFF" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20, color: INK }}>
          <Logo size={30} badge />
          SignVoice <span style={{ color: SIGNAL, fontSize: 14, fontWeight: 600 }}>Admin</span>
        </div>
        <button
          onClick={() => { localStorage.removeItem("token"); if (onLogout) onLogout(); }}
          style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: MUTED, fontSize: 14 }}
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 28, borderBottom: `1px solid ${CARD_BORDER}` }}>
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "10px 16px 14px",
                  background: "none",
                  border: "none",
                  borderBottom: active ? `2px solid ${SIGNAL}` : "2px solid transparent",
                  marginBottom: -1,
                  color: active ? INK : MUTED,
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                <Icon size={15} />
                {t.label}
              </button>
            );
          })}
        </div>

        {tab === "overview" && <Overview token={token} />}
        {tab === "users" && <UsersTab token={token} />}
        {tab === "lessons" && <LessonsTab token={token} />}
        {tab === "quiz" && <QuizTab token={token} />}
        {tab === "feedback" && <FeedbackTab token={token} />}
        {tab === "messages" && <MessagesTab token={token} />}
      </div>
    </div>
  );
}

// ---------- Overview ----------

function Overview({ token }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/admin/stats`, { headers: authHeaders(token) })
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ color: MUTED }}>Loading...</p>;

  return (
    <div>
      <div style={{ display: "flex", gap: 16, marginBottom: 8, flexWrap: "wrap" }}>
        <StatCard value={stats?.total_users ?? 0} label="Total users" icon={Users} />
        <StatCard value={stats?.total_admins ?? 0} label="Admins" icon={Users} />
        <StatCard value={stats?.signups_last_7_days ?? 0} label="Signups (last 7 days)" icon={TrendingUp} />
        <StatCard value={stats?.total_lessons ?? 0} label="Lessons" icon={BookOpen} />
        <StatCard value={stats?.total_questions ?? 0} label="Quiz questions" icon={ListChecks} />
      </div>
    </div>
  );
}

// ---------- Users ----------

function UsersTab({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/admin/users`, { headers: authHeaders(token) })
      .then((r) => r.json())
      .then((data) => setUsers(data.users || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ color: MUTED }}>Loading...</p>;

  return (
    <Card style={{ overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: PAPER }}>
            <th style={{ textAlign: "left", padding: "12px 20px", fontSize: 12.5, color: MUTED, fontWeight: 600 }}>Name</th>
            <th style={{ textAlign: "left", padding: "12px 20px", fontSize: 12.5, color: MUTED, fontWeight: 600 }}>Email</th>
            <th style={{ textAlign: "left", padding: "12px 20px", fontSize: 12.5, color: MUTED, fontWeight: 600 }}>Joined</th>
            <th style={{ textAlign: "left", padding: "12px 20px", fontSize: 12.5, color: MUTED, fontWeight: 600 }}>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} style={{ borderTop: `1px solid ${CARD_BORDER}` }}>
              <td style={{ padding: "12px 20px", fontSize: 14, color: INK }}>{u.name}</td>
              <td style={{ padding: "12px 20px", fontSize: 14, color: MUTED }}>{u.email}</td>
              <td style={{ padding: "12px 20px", fontSize: 13, color: MUTED }}>{new Date(u.created_at).toLocaleDateString()}</td>
              <td style={{ padding: "12px 20px", fontSize: 13 }}>
                {u.is_admin ? <span style={{ color: SIGNAL, fontWeight: 600 }}>Admin</span> : <span style={{ color: MUTED }}>User</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

// ---------- Lessons ----------

function LessonsTab({ token }) {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = editing existing

  const load = () => {
    fetch(`${API_BASE}/admin/lessons`, { headers: authHeaders(token) })
      .then((r) => r.json())
      .then((data) => setLessons(data.lessons || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (id) => {
    if (!confirm("Delete this lesson?")) return;
    await fetch(`${API_BASE}/admin/lessons/${id}`, { method: "DELETE", headers: authHeaders(token) });
    load();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <button
          onClick={() => setEditing({ title: "", description: "", content: "", order: lessons.length })}
          style={{ display: "flex", alignItems: "center", gap: 6, background: INK, color: PAPER, border: "none", borderRadius: 10, padding: "9px 16px", fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
        >
          <Plus size={15} /> New lesson
        </button>
      </div>

      {loading ? (
        <p style={{ color: MUTED }}>Loading...</p>
      ) : lessons.length === 0 ? (
        <p style={{ color: MUTED, fontSize: 14 }}>No lessons yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {lessons.map((l) => (
            <Card key={l.id} style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14.5, color: INK }}>{l.title}</div>
                <div style={{ fontSize: 12.5, color: MUTED, marginTop: 2 }}>{l.description}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setEditing(l)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}><Pencil size={16} /></button>
                <button onClick={() => remove(l.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#D14343" }}><Trash2 size={16} /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <LessonModal
          lesson={editing}
          token={token}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </div>
  );
}

// Small reusable upload control — shown next to an image preview, uploads
// on file select and reports the resulting URL back to the parent.
function ImageUploadButton({ token, onUploaded, label = "Upload image" }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const url = await uploadImage(file, token);
      onUploaded(url);
    } catch {
      setError("Upload failed — try again.");
    } finally {
      setUploading(false);
      e.target.value = ""; // allow re-selecting the same file later
    }
  };

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: 4 }}>
      <label
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "8px 12px",
          border: `1px solid ${CARD_BORDER}`,
          borderRadius: 8,
          fontSize: 12.5,
          color: uploading ? MUTED : SIGNAL,
          cursor: uploading ? "default" : "pointer",
          background: "#FFFFFF",
        }}
      >
        <UploadCloud size={14} />
        {uploading ? "Uploading..." : label}
        <input type="file" accept="image/*" onChange={handleChange} disabled={uploading} style={{ display: "none" }} />
      </label>
      {error && <span style={{ fontSize: 11.5, color: "#D14343" }}>{error}</span>}
    </div>
  );
}

function LessonModal({ lesson, token, onClose, onSaved }) {
  const [title, setTitle] = useState(lesson.title || "");
  const [description, setDescription] = useState(lesson.description || "");
  const [content, setContent] = useState(lesson.content || "");
  const [imageId, setImageId] = useState(lesson.image_id || "");
  const [items, setItems] = useState(lesson.items && lesson.items.length ? lesson.items : []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const addItem = () => setItems([...items, { label: "", image_id: "", description: "" }]);
  const updateItem = (i, field, value) => {
    const next = [...items];
    next[i] = { ...next[i], [field]: value };
    setItems(next);
  };
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      const isNew = !lesson.id;
      const res = await fetch(`${API_BASE}/admin/lessons${isNew ? "" : `/${lesson.id}`}`, {
        method: isNew ? "POST" : "PUT",
        headers: authHeaders(token),
        body: JSON.stringify({ title, description, content, image_id: imageId, items }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong"); return; }
      onSaved();
    } catch {
      setError("Can't reach the server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(30,27,75,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 20 }}>
      <div style={{ background: "#FFFFFF", borderRadius: 16, padding: 28, width: "100%", maxWidth: 520, maxHeight: "85vh", overflowY: "auto", boxShadow: "0 24px 60px rgba(30,27,75,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 17, color: INK }}>
            {lesson.id ? "Edit lesson" : "New lesson"}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}><X size={18} /></button>
        </div>

        <ModalField label="Title" value={title} onChange={setTitle} />
        <ModalField label="Description" value={description} onChange={setDescription} />

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 12.5, color: MUTED, marginBottom: 6 }}>Cover image</label>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <ImageUploadButton token={token} onUploaded={setImageId} label={imageId ? "Replace image" : "Upload image"} />
            {imageId && (
              <button
                onClick={() => setImageId("")}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#D14343", fontSize: 12.5 }}
              >
                Remove
              </button>
            )}
          </div>
          {imageId && (
            <img
              src={imageSrc(imageId)}
              alt="Preview"
              style={{ width: "100%", maxHeight: 140, objectFit: "cover", borderRadius: 8 }}
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
        </div>

        <ModalField label="Content / intro text" value={content} onChange={setContent} textarea />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6, marginBottom: 10 }}>
          <label style={{ fontSize: 12.5, color: MUTED }}>Individual items (one per letter/sign)</label>
          <button
            onClick={addItem}
            style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: `1px solid ${CARD_BORDER}`, borderRadius: 8, padding: "4px 10px", fontSize: 12, color: SIGNAL, cursor: "pointer" }}
          >
            <Plus size={13} /> Add
          </button>
        </div>

        {items.length === 0 && (
          <p style={{ fontSize: 12.5, color: MUTED, marginBottom: 10 }}>No items yet — click "Add" to add one per letter.</p>
        )}

        {items.map((item, i) => (
          <div key={i} style={{ border: `1px solid ${CARD_BORDER}`, borderRadius: 10, padding: 12, marginBottom: 10 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <input
                value={item.label}
                onChange={(e) => updateItem(i, "label", e.target.value)}
                placeholder="Letter (e.g. A)"
                style={{ width: 90, padding: "8px 10px", fontSize: 13, border: `1px solid ${CARD_BORDER}`, borderRadius: 8, outline: "none" }}
              />
              <button onClick={() => removeItem(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#D14343" }}>
                <Trash2 size={15} />
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <ImageUploadButton
                token={token}
                onUploaded={(url) => updateItem(i, "image_id", url)}
                label={item.image_id ? "Replace image" : "Upload image"}
              />
              {item.image_id && (
                <button
                  onClick={() => updateItem(i, "image_id", "")}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "#D14343", fontSize: 12.5 }}
                >
                  Remove
                </button>
              )}
            </div>

            <textarea
              value={item.description}
              onChange={(e) => updateItem(i, "description", e.target.value)}
              placeholder="Description (e.g. how to form this handshape, tips, usage)"
              rows={3}
              style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", fontSize: 13, fontFamily: "Inter, sans-serif", border: `1px solid ${CARD_BORDER}`, borderRadius: 8, outline: "none", resize: "vertical" }}
            />
            {item.image_id && (
              <img
                src={imageSrc(item.image_id)}
                alt=""
                style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 6, marginTop: 8 }}
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            )}
          </div>
        ))}

        {error && <p style={{ color: "#D14343", fontSize: 13, marginBottom: 10 }}>{error}</p>}

        <button
          onClick={save}
          disabled={saving || !title}
          style={{ width: "100%", padding: "11px 0", background: INK, color: PAPER, border: "none", borderRadius: 10, fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14, cursor: "pointer", opacity: saving || !title ? 0.7 : 1 }}
        >
          {saving ? "Saving..." : "Save lesson"}
        </button>
      </div>
    </div>
  );
}

// ---------- Quiz questions ----------

function QuizTab({ token }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = () => {
    fetch(`${API_BASE}/admin/quiz-questions`, { headers: authHeaders(token) })
      .then((r) => r.json())
      .then((data) => setQuestions(data.questions || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (id) => {
    if (!confirm("Delete this question?")) return;
    await fetch(`${API_BASE}/admin/quiz-questions/${id}`, { method: "DELETE", headers: authHeaders(token) });
    load();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <button
          onClick={() => setEditing({ question: "", options: ["", "", "", ""], correct_index: 0 })}
          style={{ display: "flex", alignItems: "center", gap: 6, background: INK, color: PAPER, border: "none", borderRadius: 10, padding: "9px 16px", fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
        >
          <Plus size={15} /> New question
        </button>
      </div>

      {loading ? (
        <p style={{ color: MUTED }}>Loading...</p>
      ) : questions.length === 0 ? (
        <p style={{ color: MUTED, fontSize: 14 }}>No quiz questions yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {questions.map((q) => (
            <Card key={q.id} style={{ padding: "14px 18px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14.5, color: INK, marginBottom: 8 }}>{q.question}</div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button onClick={() => setEditing(q)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}><Pencil size={16} /></button>
                  <button onClick={() => remove(q.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#D14343" }}><Trash2 size={16} /></button>
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {q.options.map((opt, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: 12.5,
                      padding: "4px 10px",
                      borderRadius: 20,
                      background: i === q.correct_index ? "rgba(124,111,240,0.15)" : PAPER,
                      color: i === q.correct_index ? SIGNAL : MUTED,
                      fontWeight: i === q.correct_index ? 600 : 400,
                    }}
                  >
                    {opt}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <QuestionModal
          question={editing}
          token={token}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </div>
  );
}

function QuestionModal({ question, token, onClose, onSaved }) {
  const [text, setText] = useState(question.question || "");
  const [options, setOptions] = useState(question.options || ["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(question.correct_index ?? 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const updateOption = (i, value) => {
    const next = [...options];
    next[i] = value;
    setOptions(next);
  };

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      const isNew = !question.id;
      const res = await fetch(`${API_BASE}/admin/quiz-questions${isNew ? "" : `/${question.id}`}`, {
        method: isNew ? "POST" : "PUT",
        headers: authHeaders(token),
        body: JSON.stringify({ question: text, options, correct_index: correctIndex }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong"); return; }
      onSaved();
    } catch {
      setError("Can't reach the server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(30,27,75,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 20 }}>
      <div style={{ background: "#FFFFFF", borderRadius: 16, padding: 28, width: "100%", maxWidth: 460, boxShadow: "0 24px 60px rgba(30,27,75,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 17, color: INK }}>
            {question.id ? "Edit question" : "New question"}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}><X size={18} /></button>
        </div>

        <ModalField label="Question" value={text} onChange={setText} />

        <label style={{ display: "block", fontSize: 12.5, color: MUTED, marginBottom: 6 }}>Options (select the correct one)</label>
        {options.map((opt, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <input
              type="radio"
              checked={correctIndex === i}
              onChange={() => setCorrectIndex(i)}
            />
            <input
              value={opt}
              onChange={(e) => updateOption(i, e.target.value)}
              placeholder={`Option ${i + 1}`}
              style={{ flex: 1, padding: "9px 12px", fontSize: 13, border: `1px solid ${CARD_BORDER}`, borderRadius: 8, outline: "none" }}
            />
          </div>
        ))}

        {error && <p style={{ color: "#D14343", fontSize: 13, marginBottom: 10 }}>{error}</p>}

        <button
          onClick={save}
          disabled={saving || !text}
          style={{ width: "100%", padding: "11px 0", marginTop: 10, background: INK, color: PAPER, border: "none", borderRadius: 10, fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14, cursor: "pointer", opacity: saving || !text ? 0.7 : 1 }}
        >
          {saving ? "Saving..." : "Save question"}
        </button>
      </div>
    </div>
  );
}

function ModalField({ label, value, onChange, textarea }) {
  const Comp = textarea ? "textarea" : "input";
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12.5, color: MUTED, marginBottom: 6 }}>{label}</label>
      <Comp
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={textarea ? 4 : undefined}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "10px 12px",
          fontSize: 13.5,
          fontFamily: "Inter, sans-serif",
          border: `1px solid ${CARD_BORDER}`,
          borderRadius: 8,
          outline: "none",
          resize: textarea ? "vertical" : "none",
        }}
      />
    </div>
  );
}

// ---------- Feedback ----------

const CATEGORY_LABELS = { bug: "Bug", suggestion: "Suggestion", other: "Other" };
const CATEGORY_COLORS = { bug: "#D14343", suggestion: SIGNAL, other: MUTED };

function FeedbackTab({ token }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("open");

  const load = () => {
    fetch(`${API_BASE}/feedback/admin`, { headers: authHeaders(token) })
      .then((r) => r.json())
      .then((data) => setItems(data.feedback || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const setStatus = async (id, status) => {
    await fetch(`${API_BASE}/feedback/admin/${id}`, {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify({ status }),
    });
    load();
  };

  const remove = async (id) => {
    if (!confirm("Delete this feedback?")) return;
    await fetch(`${API_BASE}/feedback/admin/${id}`, { method: "DELETE", headers: authHeaders(token) });
    load();
  };

  const filtered = items.filter((f) => filter === "all" || f.status === filter);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["open", "resolved", "all"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "7px 14px",
              borderRadius: 20,
              border: `1px solid ${filter === f ? SIGNAL : CARD_BORDER}`,
              background: filter === f ? "rgba(124,111,240,0.1)" : "#FFFFFF",
              color: filter === f ? SIGNAL : MUTED,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: MUTED }}>Loading...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: MUTED, fontSize: 14 }}>No feedback here.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((f) => (
            <Card key={f.id} style={{ padding: "16px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      padding: "3px 10px",
                      borderRadius: 20,
                      background: `${CATEGORY_COLORS[f.category]}20`,
                      color: CATEGORY_COLORS[f.category],
                    }}
                  >
                    {CATEGORY_LABELS[f.category] || f.category}
                  </span>
                  <span style={{ fontSize: 12.5, color: MUTED }}>{f.user_name} · {f.user_email}</span>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  {f.status === "open" ? (
                    <button onClick={() => setStatus(f.id, "resolved")} title="Mark resolved" style={{ background: "none", border: "none", cursor: "pointer", color: "#2E9E5B" }}>
                      <Check size={16} />
                    </button>
                  ) : (
                    <span style={{ fontSize: 11.5, color: "#2E9E5B", fontWeight: 600 }}>Resolved</span>
                  )}
                  <button onClick={() => remove(f.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#D14343" }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p style={{ fontSize: 14, color: INK, margin: 0, lineHeight: 1.5 }}>{f.message}</p>
              <div style={{ fontSize: 11.5, color: MUTED, marginTop: 8 }}>{new Date(f.created_at).toLocaleString()}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Contact messages (from the Contact form on the home page) ----------

function MessagesTab({ token }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("open");

  const load = () => {
    fetch(`${API_BASE}/contact/admin`, { headers: authHeaders(token) })
      .then((r) => r.json())
      .then((data) => setItems(data.messages || []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const setStatus = async (id, status) => {
    await fetch(`${API_BASE}/contact/admin/${id}`, {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify({ status }),
    });
    load();
  };

  const remove = async (id) => {
    if (!confirm("Delete this message?")) return;
    await fetch(`${API_BASE}/contact/admin/${id}`, { method: "DELETE", headers: authHeaders(token) });
    load();
  };

  const filtered = items.filter((m) => filter === "all" || m.status === filter);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["open", "resolved", "all"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "7px 14px",
              borderRadius: 20,
              border: `1px solid ${filter === f ? SIGNAL : CARD_BORDER}`,
              background: filter === f ? "rgba(124,111,240,0.1)" : "#FFFFFF",
              color: filter === f ? SIGNAL : MUTED,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: MUTED }}>Loading...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: MUTED, fontSize: 14 }}>No messages here.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((m) => (
            <Card key={m.id} style={{ padding: "16px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div style={{ fontSize: 13.5, color: INK, fontWeight: 600 }}>
                  {m.name}{" "}
                  <a href={`mailto:${m.email}`} style={{ color: SIGNAL, fontWeight: 400, textDecoration: "none" }}>
                    {m.email}
                  </a>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  {m.status === "open" ? (
                    <button onClick={() => setStatus(m.id, "resolved")} title="Mark resolved" style={{ background: "none", border: "none", cursor: "pointer", color: "#2E9E5B" }}>
                      <Check size={16} />
                    </button>
                  ) : (
                    <span style={{ fontSize: 11.5, color: "#2E9E5B", fontWeight: 600 }}>Resolved</span>
                  )}
                  <button onClick={() => remove(m.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#D14343" }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p style={{ fontSize: 14, color: INK, margin: 0, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{m.message}</p>
              <div style={{ fontSize: 11.5, color: MUTED, marginTop: 8 }}>{new Date(m.created_at).toLocaleString()}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}