# Thinkific User Export

Own your data. Export your Thinkific users to CSV in seconds.

A simple, privacy-focused tool that lets course creators export their complete user list from Thinkific to a CSV file. Part of a larger "content creator data freedom" initiative.

## Features

- **One-click export** - Enter your subdomain and API key, click export, done
- **Complete user data** - Exports all users with pagination handling (no limits)
- **Privacy-first** - Your API key is never stored; it's only used for the single request
- **Clean CSV output** - Properly formatted with escaped values and sensible columns
- **No account required** - No sign-up, no tracking, just a tool that works

## CSV Output

The exported CSV includes the following columns:

| Column | Description |
|--------|-------------|
| `id` | Thinkific user ID |
| `email` | User's email address |
| `first_name` | First name |
| `last_name` | Last name |
| `full_name` | Combined first + last name |
| `created_at` | Account creation date |
| `last_sign_in_at` | Most recent login |
| `roles` | User roles (semicolon-separated if multiple) |

Files are named: `thinkific-users-{subdomain}-{YYYY-MM-DD}.csv`

## Getting Your Thinkific API Key

1. Log into your Thinkific admin dashboard
2. Go to **Settings** > **Code & analytics** > **API**
3. Copy your API key

> **Note:** API access requires a Thinkific Pro + Growth plan or higher.

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/thinkific-user-export.git
cd thinkific-user-export

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running on a Different Port

If port 3000 is already in use:

```bash
npm run dev -- -p 3001
```

## Deployment

### Deploy to Vercel

The easiest way to deploy is with [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import the repository in Vercel
3. Deploy (zero configuration needed)

The app works out of the box on Vercel's serverless functions.

### Other Platforms

This is a standard Next.js 14 app with App Router. It can be deployed to any platform that supports Next.js:

- Netlify
- Railway
- Render
- Self-hosted with `npm run build && npm start`

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **API:** Thinkific Public API v1

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── export-users/
│   │       └── route.ts    # API endpoint for Thinkific integration
│   ├── page.tsx            # Main page with export form
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Global styles
```

## How It Works

1. **User enters credentials** - Subdomain and API key in the form
2. **API route fetches users** - Server-side route calls Thinkific API with pagination
3. **All pages collected** - Continues fetching until no more pages remain
4. **CSV generated client-side** - Browser creates and downloads the CSV file

The API key never touches a database or logs - it's passed directly to Thinkific and discarded.

## Error Handling

| Error | Meaning |
|-------|---------|
| "Invalid API key or subdomain" | Check your credentials are correct |
| "API access requires Thinkific Pro + Growth plan" | Your Thinkific plan doesn't include API access |
| "Could not connect to Thinkific" | Network issue or Thinkific is down |

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## License

MIT

---

Built for course creators who believe in data ownership.
