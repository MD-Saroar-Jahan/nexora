# Nexora AI — Official Claude (Pro & Max) & Google Gemini Storefront

Built with **Next.js 15 (App Router)**, **Tailwind CSS**, **MongoDB (Mongoose)**, **JWT Auth (`jose`)**, and **Lucide Icons**, featuring a crisp **Pure White SaaS UI**, lightweight transitions, and an instant **বাংলা / English (`বাং | EN`)** language toggle.

## Products Included
1. **Anthropic Claude Official (`Claude Pro`, `Claude Max 5×`, `Claude Max 20×`)**
2. **Google Gemini AI Models (`Gemini AI Pro / 2.5 Pro + 2TB`, `Gemini AI Ultra`)**

## Quick Setup

1. **Configure Environment Variables (`.env.local`)**
   Paste your MongoDB connection URL into `.env.local`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/nexora_ai?retryWrites=true&w=majority

   ADMIN_EMAIL=admin@nexora.ai
   ADMIN_PASSWORD=NexoraAdmin@2026
   JWT_SECRET=nexora-ai-jwt-secret-key-please-change-in-production-2026

   NEXT_PUBLIC_BKASH_NUMBER=01700-000000
   NEXT_PUBLIC_NAGAD_NUMBER=01800-000000
   NEXT_PUBLIC_ROCKET_NUMBER=01900-000000
   NEXT_PUBLIC_WHATSAPP_NUMBER=8801700000000
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```
   - **Storefront**: `http://localhost:3000`
   - **Admin Login**: `http://localhost:3000/admin/login`
   - **Admin Order Console**: `http://localhost:3000/admin`
