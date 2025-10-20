# Fix4Ever — Service Request & Tracking System (Prototype)

This is a minimal, ready-to-run prototype for the Fix4Ever case challenge.
It includes:
- Backend: Node.js + Express + Mongoose (models + simple AI service)
- Frontend: React app with a creative dashboard showing requests and live updates (mocked)
- AI: lightweight Naive Bayes classifier (Node) with sample training data
- Instructions below to run locally and to extend.

## Quick start (run locally)
### Backend
1. cd backend
2. npm install
3. create a `.env` file with: `MONGO_URI=<your-mongo-uri>` (you can use MongoDB Atlas or run locally)
4. npm run dev
Backend runs on port 5000 by default.

### Frontend
1. cd frontend
2. npm install
3. npm start
Frontend runs on port 3000 by default.

## Notes
- This prototype uses a very small curated AI dataset in `backend/data/training_samples.json`.
- The frontend dashboard uses mocked live updates (socket connection logic included, use real Socket.IO server when ready).
- See `backend/src/services/ai.js` for the small Naive Bayes classifier logic.

## Files included
- backend/: Express app, models, routes, AI service
- frontend/: React app with creative dashboard
- demo-script.txt : short demo steps to record the 2–3 min video