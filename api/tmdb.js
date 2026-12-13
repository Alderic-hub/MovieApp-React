// Vercel serverless function: forwards allowed requests to TMDB and adds the
// secret API key on the server, so it never reaches the browser.
const ALLOWED = [
  /^trending\/(movie|tv)\/week$/,
  /^(movie|tv)\/(popular|top_rated)$/,
  /^discover\/(movie|tv)$/,
  /^search\/(movie|tv|multi|keyword)$/,
  /^watch\/providers\/(movie|tv)$/,
  /^(movie|tv)\/\d+$/,
];

export default async function handler(req, res) {
  const { path = '', ...query } = req.query;
  delete query.api_key; // clients can never supply their own key
  const tmdbPath = Array.isArray(path) ? path[0] : path;

  if (!ALLOWED.some((rule) => rule.test(tmdbPath))) {
    return res.status(400).json({ error: 'Path not allowed' });
  }

  const key = process.env.TMDB_KEY;
  if (!key) {
    return res.status(500).json({ error: 'TMDB_KEY is not configured' });
  }

  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    params.set(name, Array.isArray(value) ? value[value.length - 1] : value);
  }
  params.set('api_key', key);

  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/${tmdbPath}?${params}`
    );
    const data = await response.json();

    if (response.ok) {
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate');
    }
    return res.status(response.status).json(data);
  } catch {
    return res.status(502).json({ error: 'Could not reach TMDB' });
  }
}
