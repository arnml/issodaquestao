const CACHE = "public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400";

export default {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:pasta(img|letras)/:arquivo*", headers: [{ key: "Cache-Control", value: CACHE }] },
      {
        source: "/parece-dificil.pdf",
        headers: [{ key: "Cache-Control", value: CACHE }, { key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};
