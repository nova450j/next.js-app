'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Project {
  id: string;
  title: string;
  description: string;
  site_url: string;
  image_url: string;
  created_at: string;
}

export default function Home() {
  const [view, setView] = useState<'home' | 'upload' | 'explore'>('home');
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (view === 'explore') loadProjects();
  }, [view]);

  async function loadProjects() {
    setLoading(true);
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    setProjects(data ?? []);
    setLoading(false);
  }

  function handleImagePreview(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const form = e.currentTarget;
      const file = (form.image as HTMLInputElement).files?.[0];
      if (!file) throw new Error();

      const path = `${Date.now()}-${file.name}`;
      await supabase.storage.from('project-images').upload(path, file);
      const { data } = supabase.storage.from('project-images').getPublicUrl(path);

      await supabase.from('projects').insert({
        title: form.title.value,
        description: form.description.value,
        site_url: form.siteUrl.value,
        image_url: data.publicUrl,
      });

      form.reset();
      setPreviewUrl(null);
      setView('explore');
    } catch {
      setError('Upload failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* 🔥 FORCE SPLINE AS TRUE BACKGROUND */}
      <iframe
        src="https://my.spline.design/thresholddarkambientui-YSkzpZd3tlQdyA5BlnKiYzxv/"
        className="spline-bg"
      />

      {/* UI */}
      <div className="ui">
        {view !== 'home' && (
          <button className="back" onClick={() => setView('home')}>
            ← Back
          </button>
        )}

        {view === 'home' && (
          <div className="panel center">
            <h1>Asell</h1>
            <p>Share and discover creative work</p>
            <div className="actions">
              <button onClick={() => setView('upload')}>Upload</button>
              <button onClick={() => setView('explore')} className="secondary">
                Explore
              </button>
            </div>
          </div>
        )}

        {view === 'upload' && (
          <div className="panel">
            <h2>Submit a project</h2>
            <form onSubmit={handleSubmit} className="form">
              <input name="title" placeholder="Title" required />
              <input name="siteUrl" placeholder="Website" required />
              <textarea name="description" placeholder="Description" required />
              <input type="file" name="image" required onChange={handleImagePreview} />
              {previewUrl && <img src={previewUrl} className="preview" />}
              {error && <span className="error">{error}</span>}
              <button disabled={loading}>
                {loading ? 'Uploading…' : 'Submit'}
              </button>
            </form>
          </div>
        )}

        {view === 'explore' && (
          <div className="grid">
            {loading &&
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card skeleton" />
              ))}

            {!loading &&
              projects.map((p) => (
                <div key={p.id} className="card">
                  <img src={p.image_url} />
                  <div className="card-body">
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                    <a href={p.site_url} target="_blank">
                      Visit →
                    </a>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* GLOBAL STYLES */}
      <style>{`
        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          background: black;
        }

        .spline-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          border: none;
          z-index: 0;
          pointer-events: none;
        }

        .ui {
          position: relative;
          z-index: 1;
          padding: 48px;
          color: white;
          font-family: Inter, system-ui;
        }

        .panel {
          max-width: 620px;
          margin: 12vh auto;
          padding: 32px;
          border-radius: 20px;
          background: rgba(15,15,25,.65);
          backdrop-filter: blur(20px);
          box-shadow: 0 30px 80px rgba(0,0,0,.5);
        }

        .center { text-align: center; }

        h1 { font-size: 56px; }

        p { color: #aaa; }

        .actions {
          display: flex;
          justify-content: center;
          gap: 16px;
          margin-top: 28px;
        }

        button {
          padding: 12px 22px;
          border-radius: 12px;
          border: none;
          background: #6366f1;
          color: white;
          font-weight: 600;
          cursor: pointer;
        }

        button.secondary {
          background: rgba(255,255,255,.12);
        }

        .back {
          background: none;
          color: #aaa;
          margin-bottom: 20px;
        }

        .form {
          display: grid;
          gap: 14px;
        }

        input, textarea {
          background: rgba(255,255,255,.05);
          border: 1px solid rgba(255,255,255,.1);
          padding: 12px;
          border-radius: 10px;
          color: white;
        }

        .preview {
          width: 100%;
          border-radius: 12px;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px,1fr));
          gap: 24px;
        }

        .card {
          background: rgba(15,15,25,.85);
          border-radius: 18px;
          overflow: hidden;
        }

        .card img {
          width: 100%;
          height: 180px;
          object-fit: cover;
        }

        .card-body {
          padding: 18px;
        }

        .skeleton {
          height: 300px;
          background: linear-gradient(
            90deg,
            rgba(255,255,255,.05) 25%,
            rgba(255,255,255,.15) 37%,
            rgba(255,255,255,.05) 63%
          );
          background-size: 400% 100%;
          animation: shimmer 1.4s infinite;
        }

        @keyframes shimmer {
          0% { background-position: 100% 0 }
          100% { background-position: -100% 0 }
        }
      `}</style>
    </>
  );
}
