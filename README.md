# Shopora

A Daraz-inspired university e-commerce project using React, Vite, Tailwind CSS, Express, MongoDB/Mongoose, JWT and Passport. Checkout is cash on delivery; no payment gateway is included.

## Structure
- `client/`: React pages, reusable UI, auth/cart state, API client and Tailwind configuration.
- `server/config/`: database and Passport configuration.
- `server/models/`: six Mongoose models.
- `server/controllers/`, `routes/`, `middleware/`, `utils/`: authentication, REST endpoints, authorization and helpers.
- `server/seed/`: sample catalog and initial admin creation.

## Windows setup
1. Extract the ZIP and open the `Shopora` folder in VS Code (File > Open Folder). Use PowerShell terminals. Node 22+ and npm are recommended.
2. From the project root install dependencies:

```powershell
cd client
npm install
cd ..\server
npm install
Copy-Item .env.example .env
```

3. Create a MongoDB Atlas project and cluster at https://cloud.mongodb.com. Under Database Access create a database user with read/write access to the `shopora` database. Under Network Access allow your current IP. In Connect > Drivers copy the connection string. Edit `server/.env` in VS Code, replacing the placeholder URI with your connection string (URL-encode special characters in the password). Set a random JWT_SECRET of at least 32 characters, and keep CLIENT_URL and SERVER_URL as shown for local development. Never commit `.env`.

Generate a secret in PowerShell with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

4. Optional social login: create a Google Cloud project at https://console.cloud.google.com, configure the OAuth consent screen and test users, then create an OAuth client ID of type Web application. Add authorized redirect URI `http://localhost:5000/api/auth/google/callback`. Put the client ID and secret in GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. In Meta for Developers (https://developers.facebook.com), create an app, add Facebook Login, configure the valid OAuth redirect URI `http://localhost:5000/api/auth/facebook/callback`, and set FACEBOOK_APP_ID and FACEBOOK_APP_SECRET. Request email permission and configure app roles/test users or required live-app approval. Provider policies may require additional setup. Restart the API after editing `.env`. Social accounts require an email from the provider; existing emails are not automatically linked. Without credentials, social endpoints return 503.
5. In the `server` terminal seed the catalog and create an admin:

```powershell
npm run seed
```

Set ADMIN_EMAIL, ADMIN_NAME and a unique ADMIN_PASSWORD (12+ characters) in `server/.env`, then run `npm run admin`. The command refuses to overwrite an existing account. Remove ADMIN_PASSWORD from `.env` afterward. Seed is repeatable and updates the named sample records.
6. Start the backend from `server`:

```powershell
npm run dev
```

7. Open a second terminal at the project root:

```powershell
cd client
npm run dev
```

Open http://localhost:5173. API runs at http://localhost:5000. Atlas must be reachable; checkout uses MongoDB transactions (Atlas replica set). Product images are external Unsplash URLs and require internet access.

## Verify
- Browse categories, search, slider and product details.
- Register, log out and log in. Add an item, change quantity, remove it, then checkout with address and phone. Check profile and order history.
- Sign in as admin to create, edit and delete products, categories and ads; change order status. A category with products cannot be deleted.
- Check a customer cannot open `/admin` or call admin APIs. Test responsive layout in browser device mode.
- With provider credentials and allowed test accounts, test Google and Facebook login. OAuth uses Passport and a session for state validation. The default in-memory session store is for local development only; use a persistent session store and HTTPS for deployment. JWTs are stored in localStorage for this local demo; use hardened cookie-based auth and security controls for production.
- Run `npm run build` in `client` for a production bundle. The Vite proxy is development-only; production hosting needs an API reverse proxy and SPA fallback.

## GitHub
From the repository root, check `git status` and ensure `.env` and `node_modules` are not tracked. Copy these project files into your existing repository if needed, then:

```powershell
git add .
git commit -m "Implement Shopora MERN e-commerce project"
git push
```

If the branch has no upstream, use `git push -u origin HEAD`. Never push credentials. This project is a local educational demo, not a production-ready commerce or payment system.
