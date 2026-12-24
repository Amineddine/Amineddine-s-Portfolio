// The "Why hire me" film: five shots, hard cuts. The words are not in the
// picture; HireFilm.tsx lays them over it in the visitor's language, so keep
// its CUTS in step with `seconds`.
export const FILM = {
  W: 1920, H: 960, FPS: 30, SAMPLES: 20,
  BEATS: [
    { set: "film-build", seconds: 2.8, push: { from: [0.5, 0.2, 0.6], to: [-0.3, 0, -0.9] } },
    { set: "film-protect", seconds: 2.2, push: { from: [0, 0, 0.4], to: [0, 0, -0.9] } },
    { set: "film-automate", seconds: 2.8, push: { from: [-0.9, 0.3, 0.4], to: [0.9, -0.2, -0.5] } },
    { set: "film-polish", seconds: 2.2, push: { from: [0.4, 0.4, 0], to: [-0.4, -0.2, -0.9] } },
    { set: "film-az", seconds: 3, push: { from: [0, -0.5, -0.8], to: [0, 0.1, 0.7] } },
  ],
};
