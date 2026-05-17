# JobPilot AI v1.4 - Admin Login Protection

## Added

- Full admin login screen at `/login`.
- All website pages now redirect to `/login` when there is no valid admin session.
- Admin session is stored in an httpOnly cookie, not in localStorage.
- Logout button in the top navigation.
- API routes now accept either the old Bearer admin token or the new secure admin session cookie.

## New environment variables

```env
ADMIN_EMAIL=abdulrahman.alkasar@gmail.com
ADMIN_PASSWORD=your-admin-password
```

Keep `ADMIN_TOKEN` because it signs/protects the admin session cookie and still protects API calls if you use Bearer auth.

## Required after update

1. Add `ADMIN_EMAIL` and `ADMIN_PASSWORD` to `.env.local`.
2. Restart Next.js.
3. Open `http://localhost:3000`.
4. You will be redirected to `/login`.
5. Login using the configured admin account.
