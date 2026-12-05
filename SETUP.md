# Booking system setup (about 10 minutes)
1. Create a new Google Sheet (name it "High Tide Bookings"), then Extensions > Apps Script.
2. Delete the default code and paste in everything from Code.gs. Edit OWNER_EMAIL at the top if needed.
3. Project Settings (gear icon) > Script properties > Add: ADMIN_PIN = a PIN of your choice.
4. Select the function `setup` and click Run. Approve the permissions (the sheet and email access). A "Bookings" tab appears.
5. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy and copy the Web app URL.
6. Paste that URL into config.js (window.HT_API="...") and upload the whole site to your host.
7. Open yoursite/admin.html, enter your PIN, and approve or decline requests. Each new request also emails you.
If you edit Code.gs later: Deploy > Manage deployments > Edit > New version.
Edit durations, capacity (CAP) and opening hours (HOURS) at the top of Code.gs. Pending requests hold their slot until you decline or cancel them.
