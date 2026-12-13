// Mock content only. Replace with real testimonials (or a CMS fetch) later.
// Each entry becomes one slide in the Testimonials card.
//
// Required: name (full name), title (position), quote.
// Optional: company, photo or logo (image path), href, id.
// Entries missing a name, title or quote are not shown.
// With no photo or logo, the card shows the client's initials.
export const testimonials = [
  {
    quote:
      "Clear process, fast delivery and a design that speaks to clinics. Visium turned our idea into a website we’re proud to send to every new client.",
    // MOCK: replace with the real founder's full name and title.
    name: "Jonas Weber",
    title: "Co-founder",
    company: "Weblix agency",
    // photo: "/images/testimonials/jonas-weber.jpg",
    // logo: "/images/logos/weblix.svg",
    href: "/work",
  },
  {
    quote:
      "They understood our patients before we had to explain them. Online bookings went up within the first month of launch.",
    name: "Dr. Amara Osei",
    title: "Clinic Director",
    company: "Northside Dental",
    href: "/work",
  },
  {
    quote:
      "Every revision came back the same day and nothing felt rushed. The site finally sounds like us.",
    name: "Lena Marchetti",
    title: "Founder",
    company: "Verde Physio",
    href: "/work",
  },
  {
    quote:
      "We replaced three tools with one clean site. Our front desk stopped answering the same questions all day.",
    name: "Samir Haddad",
    title: "Practice Manager",
    company: "Clarity Eye Clinic",
    href: "/work",
  },
];
