/** Where I started: 24 by 24 line drawings in the current colour. */
export const startGlyphs = {
  home: (
    <>
      <path d="M4 11.5 12 5l8 6.5V20H4z" />
      <circle cx="12" cy="16.5" r="1" fill="currentColor" />
      <path className="net-pulse" d="M9.5 14.2a3.5 3.5 0 0 1 5 0M7.7 12.1a6.2 6.2 0 0 1 8.6 0" />
    </>
  ),
  cap: (
    <>
      <path d="m2.5 9.5 9.5-4.5 9.5 4.5L12 14z" />
      <path d="M6.5 11.5V16c2.8 2.6 8.2 2.6 11 0v-4.5M21.5 9.5V15" />
    </>
  ),
  code: (
    <>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
      <path className="net-pulse" d="m13.5 5.5-3 13" />
    </>
  ),
  cup: (
    <>
      <path d="M4.5 10.5h11.5V15a4.5 4.5 0 0 1-4.5 4.5H9A4.5 4.5 0 0 1 4.5 15zM16 12h1.5a2.5 2.5 0 0 1 0 5H15.5" />
      <path className="net-pulse" d="M8.3 7.5c-1-1 1-2 0-3.3M12.3 7.5c-1-1 1-2 0-3.3" />
    </>
  ),
  speech: (
    <>
      <path d="M4 5h16v11h-8l-4.5 4v-4H4z" />
      <path className="net-pulse" d="M8 9h8M8 12.3h5" />
    </>
  ),
  bolt: <path d="M13 3 6 13.5h5L10 21l7.5-11H12z" />,
}
