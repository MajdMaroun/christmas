# 🎄 Majd Maroun’s Christmas Surprise

An interactive, animated Christmas greeting card built for the web.

Watch a Christmas tree grow, see Santa fly across the sky, open magical gifts, make wishes, and leave your own Christmas message hanging on the tree for everyone to see.

Built with HTML, CSS, JavaScript and SVG. No frameworks, dependencies to install, or build step required.

## ✨ Features

### 🎄 The Christmas Experience
- An animated Christmas tree that builds itself tier by tier.
- A glowing star, animated garlands, Christmas lights and ornaments.
- Santa, his sleigh and reindeer flying across the sky every 42 seconds.
- Falling snow, twinkling stars, an aurora, a moon and snowy hills.
- Sound effects generated directly in the browser using the Web Audio API.
- Background music with play and pause controls.

### 🎁 Interactive Surprises
- **The star:** Make a Christmas wish.
- **Three Christmas gifts:** Open a personal note, a Christmas rhyme and a New Year message.
- **❄️ Snowstorm:** Create a magical snowstorm.
- **🎆 Fireworks:** Launch animated fireworks.
- **🛷 Call Santa:** Trigger Santa's sleigh fly-by.
- **Background:** Click anywhere to create a little sparkle.

### 💌 Community Wishes
- **Hang a wish:** Submit your name and Christmas wish.
- **Read all wishes:** Browse submitted wishes.
- **Interactive tree ornaments:** Click a wish to read its message and see who sent it.
- **Admin controls:** Log in to delete inappropriate or unwanted wishes.
- Shared wish storage powered by Supabase.
- Optional email notifications through Formspree.
- Seven wishes displayed on the tree at a time, with automatic rotation when more wishes are available.

### 🌍 Sharing
- **Send to a friend:** Generate a personalised Christmas link.
- Personalised greetings using URL parameters.
- A live countdown to Christmas Day.

## 📁 Project Structure

```text
.
├── index.html               # Main page, styles and JavaScript
├── gallery.js               # Additional interactive features
├── last-christmas-clip.mp3  # Background music
└── README.md
```

## 🚀 Getting Started

### Requirements
- Python (for running a local development server).
- A modern web browser.

### Installation

Clone the repository:

```bash
git clone <your-repository-url>
```

Navigate into the project folder:

```bash
cd <your-repository-folder>
```

Start a local server:

```bash
python -m http.server 8000
```

Open the website:

```text
http://localhost:8000
```

Using a local server is recommended instead of opening `index.html` directly, especially for clipboard functionality and browser integrations.

## 🔗 URL Options

The website supports URL parameters for personalisation and administration.

| Parameter | Example | Effect |
|---|---|---|
| `to` | `index.html?to=Sara` | Personalises the greeting for Sara (maximum 30 characters). |
| `admin` | `index.html?admin` | Reveals the admin login button. |

Example personalised link:

```text
https://your-website.com/?to=Sara
```

Admin access:

```text
https://your-website.com/?admin
```

**Note:** The `admin` parameter only controls the visibility of the login button. Actual administrative permissions are verified through Supabase Authentication and database policies.

## ⚙️ Configuration

Most configuration options are available directly in `index.html`.

| Setting | Description |
|---|---|
| `SUPABASE_URL` | Supabase project URL. |
| `SUPABASE_ANON_KEY` | Supabase publishable key. |
| `FORM_URL` | Formspree endpoint for email notifications. |
| `giftCards()` | Christmas gift messages. |
| `WISHES` | Messages displayed when clicking the tree star. |
| `LIGHT_COLORS` | Christmas light colours. |
| `<audio id="music">` | Background music source. |

To disable Formspree notifications, set:

```javascript
const FORM_URL = "";
```

## 🗄️ Shared Wishes (Supabase)

The website uses Supabase to store Christmas wishes so that all visitors can see them.

### 1. Create a Supabase Project

Create a free project at:

https://supabase.com

### 2. Configure Authentication

In the Supabase Dashboard:

1. Open Authentication.
2. Create your admin user.
3. Disable public sign-ups.

Visitors do not need accounts to submit or read wishes.

Only your configured admin account should be able to delete wishes.

### 3. Create the Database Tables

Open the SQL Editor in Supabase and execute:

```sql
create table public.christmas_wishes (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 30),
  wish text not null check (char_length(wish) between 1 and 60),
  created_at timestamptz not null default now()
);

create table public.admins (
  user_id uuid primary key
    references auth.users (id) on delete cascade
);

alter table public.christmas_wishes
enable row level security;

alter table public.admins
enable row level security;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

grant select, insert
on public.christmas_wishes
to anon, authenticated;

grant delete
on public.christmas_wishes
to authenticated;

grant execute
on function public.is_admin()
to anon, authenticated;

create policy "Anyone can read wishes"
on public.christmas_wishes
for select
using (true);

create policy "Anyone can add a wish"
on public.christmas_wishes
for insert
with check (true);

create policy "Only admins can delete"
on public.christmas_wishes
for delete
to authenticated
using (public.is_admin());
```

If the tables or policies already exist, inspect your existing configuration rather than executing the script again.

### 4. Add Yourself as an Admin

After creating your Supabase authentication account, execute:

```sql
insert into public.admins (user_id)
select id
from auth.users
where email = 'you@example.com';
```

Replace `you@example.com` with your own email address.

### 5. Connect Supabase to the Website

In your Supabase project:

1. Open Project Settings.
2. Find the API keys section.
3. Copy your Project URL.
4. Copy your Publishable key.

Add both values to `index.html`:

```javascript
const SUPABASE_URL = "YOUR_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_PUBLISHABLE_KEY";
```

Your shared wish board should now be connected.

## 🔐 Security and Privacy

Security is important because this is a publicly accessible website.

- The Supabase Publishable key is designed to be exposed in frontend applications.
- Row Level Security (RLS) protects database operations.
- Never expose your Supabase Secret key, service-role key or database password.
- The `?admin` parameter only reveals the login interface. It does not grant administrative permissions.
- Supabase Authentication verifies admin accounts.
- Only users registered in the `admins` table can delete wishes.
- Visitors can submit wishes without creating accounts.
- Submitted names and wishes are publicly visible.
- Formspree receives the visitor's name, wish and personalised recipient information when email notifications are enabled.

**Important:** The public wish board does not currently include spam protection or rate limiting. Monitor submissions periodically.

## 🌍 Deployment

This is a static website and can be deployed without a backend server.

Supported platforms include:

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages

Upload all project files together and preserve their filenames.

### GitHub Pages

1. Open your GitHub repository.
2. Navigate to **Settings → Pages**.
3. Select **Deploy from a branch**.
4. Choose `main`.
5. Select `/ (root)`.
6. Save.

Your website will become accessible through its GitHub Pages URL.

Remember to configure Supabase before expecting shared wishes to work.

## 🛠️ Troubleshooting

| Problem | What to check |
|---|---|
| Music doesn't play | Check that the MP3 is next to `index.html`. Browsers may block autoplay until user interaction. |
| Wishes don't load | Check the Supabase URL, publishable key, database tables and RLS policies. |
| Can't submit a wish | Check the database connection and ensure the wish meets the character limits. |
| Can't delete a wish | Verify that you're logged in and your user ID exists in the `admins` table. |
| Email notifications don't arrive | Check the Formspree endpoint and ensure the form is activated. |
| Admin button isn't visible | Open the website using the `?admin` parameter. |

## 📝 Known Limitations

- The tree has seven visible wish positions. When more than seven wishes exist, the displayed wishes rotate automatically every eight seconds.
- The website currently limits submissions to 200 wishes through its frontend code. This is not a server-side database limit.
- The website loads up to 200 shared wishes from Supabase.
- The New Year gift message currently references 2027 and should be updated for future years.
- The Christmas countdown uses the visitor's local time.
- Background music may require an initial user interaction because of browser autoplay restrictions.
- The public wish board has no built-in spam filter or rate limiting.

## 🎵 Credits

Made with love by **Majd Maroun**.

Fonts: Great Vibes and Montserrat from Google Fonts.

Music: Last Christmas. The music belongs to its respective rights holders. Obtain the necessary permissions before publishing or redistributing the audio.

---

✨ Merry Christmas, and may your days be merry and bright!