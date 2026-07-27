// Vercel Serverless API Route for Global Database Sync across Admin & User devices

let globalDbStore = null;

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (body) {
        globalDbStore = {
          ...globalDbStore,
          ...body,
          updatedAt: Date.now()
        };
      }
      return res.status(200).json({ success: true, updatedAt: globalDbStore?.updatedAt });
    } catch (e) {
      return res.status(500).json({ error: 'Invalid JSON payload' });
    }
  }

  // GET
  return res.status(200).json(globalDbStore || {});
}
