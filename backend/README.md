# CAN Chat Backend

Express API and Socket.IO server for the CAN Chat monorepo. Run it from the repository root with `npm run dev:backend`, or set the hosting service root to `backend/` and use `npm run dev` or `npm start`.

Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and Cloudinary credentials. Set `FRONTEND_URL` to the deployed frontend origin; comma-separated origins are supported. Use `NODE_ENV=production` for secure JWT cookies.
