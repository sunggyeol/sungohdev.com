// /projects still builds and is reachable by URL; it is just left out of the nav.
const headerNavLinks: { href: string; title: string; external?: boolean }[] = [
  { href: "/publications", title: "Publications" },
  {
    href: "/static/documents/CV_Sunggyeol_Oh.pdf",
    title: "CV",
    external: true,
  },
];

export default headerNavLinks;
