# Kolkata Metro Radar

A commuter-first Kolkata Metro guide. The route planner is the first screen, with station search, line changes, published first/last train times, and official service and project updates.

## Run locally

Requires Node.js 20 or newer. From this folder:

```sh
npm start
```

Open `http://localhost:10000`. The app has no package dependencies or build step.

## What it does

- Plans routes across the listed passenger network and supports all 55 station names.
- Shows ordered stations, stop counts, line changes, rail kilometres from Metro Railway chainage tables, and stops to each transfer.
- If an Orange Line station is not currently routeable, offers the closest useful served station where a route exists. These access distances are straight-line estimates, not walking directions.
- Shows first and last departures, operating-day notes, and links to the official timetable for each line.
- Refreshes Metro Railway press releases, its News & Announcements page, the PIB Kolkata RSS feed, and each official timetable page. Updates are labeled with their source and publication/check time.
- Loads Metro Railway Kolkata’s public X timeline when the user presses Refresh, with a direct profile link if X blocks the embed.

## Data limits

Metro Railway does not document a public live train-location or live ETA feed for third-party websites. Refresh checks official written notices and timetable-page review dates; it does not locate trains or promise live delay estimates. No matching notice does not mean service is confirmed normal. Schedule times stay tied to the published timetable until Metro Railway changes the source; a changed review date prompts the user to open the updated official page.

The Orange Line notice listed no passenger service on 29–31 December 2026 and gave no reason. The app excludes Orange Line trips during those dates and does not assume service resumed afterward without a newer confirmation. Its published timetable lists weekday service only; it lists no Saturday or Sunday service.

## Deploy on Render

Create a **Web Service** from the GitHub repository. Render can use:

- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

The server reads Render’s `PORT` environment variable. This app needs the Node server for `/api/updates`; a Render Static Site would not provide that endpoint.

## Sources

- [Metro Railway Kolkata network map](https://mtp.indianrailways.gov.in/connect/custom/MAP)
- [Blue Line timetable and service note](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/128)
- [Green Line timetable](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/129)
- [Purple Line timetable](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/130)
- [Orange Line timetable](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/131)
- [Yellow Line timetable](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/132)
- [Metro Railway detailed Blue and Green service notice](https://mtp.indianrailways.gov.in/documents/press-release/preview/250)
- [Metro Railway press releases](https://mtp.indianrailways.gov.in/documents/press-release)
- [Metro Railway News & Announcements](https://mtp.indianrailways.gov.in/documents/custom/NEWS%20%26%20ANNOUNCEMENT)
- [PIB Kolkata RSS feed](https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3)
- [Metro Railway Kolkata on X](https://x.com/metrorailwaykol)
- [Metro Railway chainage table, Green/Yellow/Purple/Orange](https://mtp.indianrailways.gov.in/uploads/files/1709894160765-DMM%20MRK%202024.pdf)
- [Metro Railway chainage table, Blue](https://mtp.indianrailways.gov.in/uploads/files/1681300012713-dm%20manual%20jan%202023.pdf)

Station access estimates are rounded from public OpenStreetMap-backed Mapcarta coordinates. They are not official walking distances.
