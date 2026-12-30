# Metroline Kolkata

A lightweight, responsive metro guide for Kolkata. Open `index.html` in a browser; there is no build step or server.

## What it does

- Shows five Kolkata Metro line station sequences, covering 55 unique listed stations.
- Calls out the Blue Line short-turn at Shahid Khudiram.
- Shows the Orange Line passenger shutdown on 29–31 December 2026 while that notice is in effect.
- Shows the special late departures on the Blue and Green lines on 31 December 2026.
- Plans routes across the currently connected Blue, Green, Yellow, and Purple corridors. Focusing a station field opens a scrollable list of all 55 stations; typing filters it. Keyboard and touch selection show the line direction, ordered stations, stop counts, and changes.
- Uses only the confirmed passenger interchanges: Blue–Green at Esplanade and Blue–Yellow at Noapara.
- Keeps Orange Line stations searchable, but excludes them from route results until passenger service after the published 29–31 December 2026 suspension is confirmed by a current source.
- Lets commuters save a delay or disruption note in browser storage on the current device.

## Data and limits

Metro Railway Kolkata does not expose a public live train-position or live ETA feed that this site can use. The tracker therefore separates official service notices from live train tracking. “Live updates unavailable” does not mean a line has been checked and confirmed normal.

The Orange Line notice is date-gated to 29–31 December 2026. It reports that passenger service is suspended during trials and a Commissioner of Railway Safety inspection. The app does not infer that service resumed after that notice ended, so Orange Line routes remain unavailable until a current source confirms passenger service.

Commuter reports are local notes only. They are not uploaded, shared with other riders, verified, or sent to Metro Railway.

## Sources

- [Metro Railway Kolkata: network map](https://mtp.indianrailways.gov.in/connect/custom/MAP) (official map page; system map dated 25 August 2025)
- [Metro Railway Kolkata: Blue Line timetable and service notice](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/128) (official; states Blue Line service currently runs to Shahid Khudiram and the Shahid Khudiram–Kavi Subhash section is suspended until further notice)
- [Ministry of Railways: Rajya Sabha answer on Kavi Subhash station](https://sansad.in/getFile/annex/270/AU911_RCPPX6.pdf?source=pqars#page=2) (6 February 2026; distinguishes the Blue and Orange Line Kavi Subhash stations and says the Blue Line station was closed to passengers in July 2025)
- [Metro Railway Kolkata: Green Line timetable](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/129)
- [Metro Railway Kolkata: Purple Line timetable](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/130)
- [Metro Railway Kolkata: Orange Line timetable](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/131)
- [Metro Railway Kolkata: Yellow Line timetable](https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/132)
- [Current station sequence reference](https://www.mybharatmetro.com/kolkata/stations) (independent guide; 55 open stations counted once where a station serves two lines, checked 24 December 2026)
- [Orange Line closure notice](https://timesofindia.indiatimes.com/city/kolkata/no-orange-line-services-from-dec-29-to-31-2026/articleshow/137090100.cms) (reports Metro Railway’s 27 December 2026 notice)
- [Blue and Green Line New Year’s Eve service](https://www.telegraphindia.com/my-kolkata/events/kolkata-metro-to-run-late-night-services-on-blue-green-lines-on-december-31/cid/2196853) (special last trains on 31 December 2026)
- [Live data availability note](https://kolkatametro.org/about-us/) (independent guide notes Metro Railway does not publish a real-time train feed)

Station names and service restrictions were checked against these sources on 31 December 2026. The fixed source-snapshot date in the app is separate from the browser’s local date. Notices and operating details can change; confirm the current situation with Metro Railway before travelling.
