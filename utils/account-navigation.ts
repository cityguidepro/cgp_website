export const accountLink = (loggedIn: boolean, destination: string) =>
  loggedIn
    ? destination
    : `/auth?next=${encodeURIComponent(destination)}`;
