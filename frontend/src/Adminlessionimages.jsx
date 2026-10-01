import { useState, useEffect } from "react";

const API_BASE = "http://localhost:5000";

export default function AdminLessonImages() {
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState("");
  const [file, setFile] = useState(null);
  const [order, setOrder] = useState(1);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("");
  const [existingImages, setExistingImages] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/lessons`)
      .then((res) => res.json())
      .then(setLessons)
      .catch(() => setStatus("Could not load lessons."));
  }, []);

  useEffect(() => {
    if (!selectedLesson) {
      setExistingImages([]);
      return;
    }
    fetch(`${API_BASE}/lessons/${selectedLesson}/images`)
      .then((res) => res.json())
      .then(setExistingImages)
      .catch(() => setExistingImages([]));
  }, [selectedLesson, status]);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const handleUpload = async () => {
    if (!selectedLesson || !file) {
      setStatus("Pick a lesson and an image first.");
      return;
    }
    setStatus("Uploading...");

    const formData = new FormData();
    formData.append("image", file);
    formData.append("order", order);

    try {
      const res = await fetch(
        `${API_BASE}/lessons/${selectedLesson}/upload-image`,
        { method: "POST", body: formData }
      );
      if (!res.ok) throw new Error("Upload failed");
      setStatus("Uploaded successfully.");
      setFile(null);
      setPreview(null);
    } catch (err) {
      setStatus("Error: " + err.message);
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2>Upload Lesson Image</h2>

      <label style={{ display: "block", marginBottom: 12 }}>
        Lesson
        <select
          value={selectedLesson}
          onChange={(e) => setSelectedLesson(e.target.value)}
          style={{ display: "block", width: "100%", padding: 8, marginTop: 4 }}
        >
          <option value="">Select a lesson...</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title} ({l.module})
            </option>
          ))}
        </select>
      </label>

      <label style={{ display: "block", marginBottom: 12 }}>
        Step / Order
        <input
          type="number"
          min="1"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          style={{ display: "block", width: "100%", padding: 8, marginTop: 4 }}
        />
      </label>

      <label style={{ display: "block", marginBottom: 12 }}>
        Image
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: "block", marginTop: 4 }}
        />
      </label>

      {preview && (
        <img
          src={preview}
          alt="preview"
          style={{ maxWidth: "100%", maxHeight: 200, marginBottom: 12, borderRadius: 8 }}
        />
      )}

      <button
        onClick={handleUpload}
        style={{
          padding: "10px 20px",
          background: "#7C6FF0",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          cursor: "pointer",
        }}
      >
        Upload
      </button>

      {status && <p style={{ marginTop: 12 }}>{status}</p>}

      {existingImages.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h3>Existing images for this lesson</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {existingImages
              .sort((a, b) => a.order - b.order)
              .map((img) => (
                <div key={img.image_id} style={{ textAlign: "center" }}>
                  <img
                    src={`${API_BASE}/image/${img.image_id}`}
                    alt={`Step ${img.order}`}
                    style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 6 }}
                  />
                  <div style={{ fontSize: 12, color: "#666" }}>Step {img.order}</div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}