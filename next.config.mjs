/** @type {import('next').NextConfig} */
/** Anciennes formations (avant la brochure 2027) : chaque ancienne adresse mène à l'équivalent actuel. */
const legacyFormationRedirects = {
  "pret-a-tourner": "parcours-videaste",
  "pret-a-tourner-etalonnage": "parcours-videaste-etalonnage",
  "pret-a-tourner-postproduction": "parcours-monteur",
  "technique-plateau": "parcours-videaste",
  "technique-plateau-tournage": "parcours-videaste",
  postproduction: "parcours-monteur",
  "postproduction-etalonnage": "parcours-monteur",
};

const nextConfig = {
  async redirects() {
    return Object.entries(legacyFormationRedirects).map(([from, to]) => ({
      source: `/formations/${from}`,
      destination: `/formations/${to}`,
      permanent: true,
    }));
  },
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["sharp"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "obbqmqketwvtswutnuqc.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
