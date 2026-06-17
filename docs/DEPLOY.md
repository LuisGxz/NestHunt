# NestHunt — Deploy (Vercel + MongoDB Atlas, free tier)

Everything else (repo, CI, code, seed script) is ready. Two manual sign-ins are
required because they use **your** accounts. ~10 minutes.

## Step 1 — MongoDB Atlas (free M0)

1. Create a free account at https://www.mongodb.com/cloud/atlas (sign in with Google).
2. **Create a cluster** → pick **M0 (Free)**, any provider/region near you.
3. **Database Access** → add a database user (username + password). Save them.
4. **Network Access** → Add IP Address → **Allow access from anywhere** (`0.0.0.0/0`) — needed for Vercel's serverless IPs.
5. **Connect → Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/nesthunt?retryWrites=true&w=majority
   ```
   (add `/nesthunt` as the db name before the `?`).

➡️ **Paste that connection string back to me and I'll seed it** (`npm run seed`),
or run it yourself locally after putting it in `.env.local`.

## Step 2 — Vercel (free Hobby)

1. Go to https://vercel.com and **Sign up with GitHub**.
2. **Add New… → Project → Import** `LuisGxz/NestHunt`.
3. Framework preset is auto-detected (Next.js). Leave build settings default.
4. **Environment Variables** — add these (Production + Preview):

   | Name | Value |
   |------|-------|
   | `MONGODB_URI` | _your Atlas connection string from Step 1_ |
   | `JWT_SECRET` | `Q/ANKnB5MukFm11Sm0gGNZPVrSGv4cKSGTxm7Wn8YoJ5pMH8QAPBgQc/8Iuif4OM` |
   | `NEXT_PUBLIC_SITE_URL` | _your Vercel URL, e.g._ `https://nesthunt.vercel.app` |

5. **Deploy**. Vercel gives you a URL like `https://nesthunt.vercel.app`.

## Step 3 — Finish (I can do this)

Once the Atlas URI exists and the app is deployed, tell me the live URL and I'll:
- seed Atlas with the demo data,
- run the **production E2E** against the live URL (0 console errors),
- flip the portfolio card to **live** with the `/about` URL.

**Demo accounts** (after seeding): `agent@nesthunt.dev` · `user@nesthunt.dev` · `Demo1234!`
