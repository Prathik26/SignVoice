# SignVoice

A sign language learning and recognition web app — learn sign language,
get real-time recognition feedback, and translate between sign and speech.

## Structure

```
SignVoice/
├── signvoice-frontend/   React (Vite) app — Home, Login/Signup, Dashboard
└── signvoice-backend/    Flask API + MongoDB — auth (signup/login/JWT)
```

## Running locally

**Backend** (from `signvoice-backend/`):
```bash
python -m venv venv
source venv/bin/activate      # or venv\Scripts\activate on Windows
pip install -r requirements.txt
python app.py
```

**Frontend** (from `signvoice-frontend/`):
```bash
npm install
npm run dev
```

See each folder's own README for more detail.
