const login = (frame: string, key: string, name: string) => ({ frame, name, href: `/login?screen=${key}` });
const at = (path: string) => (frame: string, name: string) => ({
  frame,
  name,
  href: `${path}?screen=${frame}`,
});
const bookings = at("/bookings");
const availability = at("/bookings/availability");
const home = at("/home");

export const SCREENS = [
  {
    title: "Registration and login",
    items: [
      { frame: "—", name: "Landing page (lo-fi)", href: "/" },
      login("3a", "3a", "Sign in or sign up, email"),
      login("3a", "3a-filled", "Email filled"),
      login("3a", "3a-error", "Invalid email"),
      login("3a", "3a-phone", "Sign in by phone"),
      login("3a", "3a-phone-filled", "Phone filled"),
      login("3b", "3b", "Existing account, password"),
      login("3b", "3b-filled", "Password filled"),
      login("3b", "3b-error", "Incorrect password"),
      login("3b", "3b-inbox", "Recovery: check your inbox"),
      login("3b", "3b-reset", "Recovery: reset password"),
      login("3c", "3c", "New account, create password"),
      login("3c", "3c-filled", "New password filled"),
      login("3c", "3c-error", "Weak password"),
      login("3e", "3e", "Phone verification"),
      login("3e", "3e-filled", "Code filled"),
      login("3e", "3e-error", "Incorrect code"),
      login("3f", "3f", "Complete your profile"),
      login("3f", "3f-filled", "Profile filled"),
      login("3f", "3f-crop", "Crop photo"),
      login("3f", "3f-photo", "Photo added"),
      login("3f", "3f-too-large", "Photo too large"),
      login("3f", "3f-no-photo", "Photo required"),
      login("3f", "3f-crop-failed", "Upload failed"),
      login("3f", "3f-username-taken", "Username taken"),
      { frame: "3g", name: "Your website", href: "/website?screen=3g" },
    ],
  },
  {
    title: "Calls",
    items: [
      bookings("C0", "First-time intro"),
      bookings("C1", "Upcoming calls and requests"),
      bookings("C23", "Request details, side panel"),
      bookings("C36", "Decline request"),
      bookings("C32", "After declining, payment refunded"),
      bookings("C48", "Next call opens in 8 min"),
      bookings("C50", "Call has started"),
      bookings("C49", "Cancel all upcoming calls"),
      home("C51", "Any page: call in 10 min"),
      home("C51b", "Any page: call started"),
    ],
  },
  {
    title: "Availability",
    items: [
      availability("C5", "Availability"),
      availability("C25", "Add hours"),
      availability("C26", "Copy hours"),
      availability("C26b", "Copy again, days already match"),
      availability("C27", "Add unavailable days"),
      availability("C40", "Saving"),
      availability("C40b", "Saved"),
      availability("C41", "Unsaved changes, leaving"),
      availability("C42", "Unsaved changes, switching tab"),
    ],
  },
];
