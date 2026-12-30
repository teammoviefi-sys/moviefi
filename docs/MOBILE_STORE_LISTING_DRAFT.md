# Movie-Fi Store Listing Draft

This is a working draft for the first store listing. Confirm the privacy, contact,
age-rating, and screenshots in the owner accounts before submitting it.

## Shared listing copy

- **App name:** Movie-Fi
- **Short description:** Search movies by title or cast, view details, and save favorites.
- **Description:** Movie-Fi helps you explore movie titles, search by cast, view movie details, and keep a personal list of favorites. Create an account to keep your favorites available across sessions.
- **Suggested category:** Entertainment
- **Support contact:** Owner to confirm
- **Privacy policy URL:** Owner to provide or publish
- **Screenshots:** Capture from tested iOS and Android devices
- **Age rating:** Complete the store questionnaire

## Apple App Store

- **Subtitle:** Search films and save favorites
- **Keywords:** movies, film, cinema, movie search, favorites
- **Bundle ID:** `com.moviefi.app`
- **Review notes:** Provide a working reviewer account if login is required. Explain the audio and image flows accurately.

## Google Play

- **Package name:** `com.moviefi.app`
- **Release track:** Internal testing for the first uploaded build
- **Data safety:** Complete from actual backend and storage behavior before wider distribution.

## Release gate

The current backend uses a mock movie-recognition provider for audio and image
requests. Keep those features out of production claims until a real provider is
connected and verified, or explicitly describe the current demo behavior in the
listing and app UI. Do not submit a public release until the privacy policy and
store privacy disclosures have been confirmed by the owner.
