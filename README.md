# Personal Finance Tracker

A modern, fully responsive web application for tracking your personal finances, built with React, Vite, Tailwind CSS, and Supabase.

## Features
- **Secure Authentication**: Email and password login powered by Supabase.
- **Interactive Dashboard**: Get a bird's eye view of your finances with total balance, income, expenses, and a remaining budget calculator.
- **Expense & Income Management**: Full CRUD operations for transactions with categorization and date filtering.
- **Analytics**: Visualize your spending habits with interactive charts (Recharts).
- **Budget Planning**: Set monthly limits and track your progress visually.
- **Data Export**: Download your transactions as CSV.
- **Dark Mode**: Beautiful dark and light modes.
- **Responsive**: Fully optimized for mobile, tablet, and desktop views.

## Tech Stack
- Frontend: React (Vite), Tailwind CSS v4, Lucide React, Recharts, date-fns, react-hot-toast, PapaParse.
- Backend: Supabase (Auth, PostgreSQL DB, Row Level Security).

## Setup & Run Locally

1. **Clone & Install**
   ```bash
   git clone <repo-url>
   cd <repo-name>
   npm install
   ```

2. **Supabase Configuration**
   - Create a project on [Supabase](https://supabase.com/).
   - Copy your `URL` and `Anon Key` into a `.env` file at the root:
     ```env
     VITE_SUPABASE_URL=your_supabase_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```
   - Run the provided `supabase.sql` script in the Supabase SQL Editor to set up the necessary tables and Row Level Security.

3. **Run the app**
   ```bash
   npm run dev
   ```

## Deployment
This project is configured for seamless deployment on Vercel. A `vercel.json` file is included for proper Single Page Application (SPA) routing.
