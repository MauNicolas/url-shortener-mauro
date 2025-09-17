// ============================================
//                  MAURO
//        URL Shortener Microservice
//            freeCodeCamp Project
// ============================================

const express = require('express');
const cors = require('cors');
const path = require('path');
const dns = require('dns');
const { URL } = require('url');

const app = express();

// Enable CORS
app.use(cors({ optionsSuccessStatus: 200 }));

// Body parsing middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Serve static files
app.use(express.static('public'));

// In-memory database for URLs (in production, use a real database)
let urlDatabase = {};
let urlCounter = 1;

// Root endpoint - serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// 🚀 URL SHORTENER ENDPOINTS BY: MAURO

// POST /api/shorturl - Create short URL
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;
  
  // Validate URL format
  let parsedUrl;
  try {
    parsedUrl = new URL(originalUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }
  
  // Check if protocol is http or https
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }
  
  // Verify hostname exists (DNS lookup)
  dns.lookup(parsedUrl.hostname, (err) => {
    if (err) {
      return res.json({ error: 'invalid url' });
    }
    
    // Check if URL already exists in our database
    for (let shortUrl in urlDatabase) {
      if (urlDatabase[shortUrl] === originalUrl) {
        return res.json({
          original_url: originalUrl,
          short_url: parseInt(shortUrl)
        });
      }
    }
    
    // Create new short URL
    const shortUrl = urlCounter++;
    urlDatabase[shortUrl] = originalUrl;
    
    res.json({
      original_url: originalUrl,
      short_url: shortUrl
    });
  });
});

// GET /api/shorturl/:short_url - Redirect to original URL
app.get('/api/shorturl/:short_url', (req, res) => {
  const shortUrl = req.params.short_url;
  
  // Check if short URL exists
  if (!urlDatabase[shortUrl]) {
    return res.json({ error: 'No short URL found for the given input' });
  }
  
  // Redirect to original URL
  res.redirect(urlDatabase[shortUrl]);
});

// Test endpoint for debugging
app.get('/api/test', (req, res) => {
  res.json({
    message: "URL Shortener API by MAURO is working!",
    endpoints: [
      "POST /api/shorturl - Create short URL",
      "GET /api/shorturl/<short_url> - Redirect to original URL",
      "GET /api/test - This test endpoint"
    ],
    database: urlDatabase,
    nextId: urlCounter
  });
});

// Error handling middleware
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log('🚀 MAURO\'s URL Shortener API is running on port ' + port);
  console.log('📡 Server: http://localhost:' + port);
  console.log('🧪 Test endpoints:');
  console.log('   POST /api/shorturl - Create short URL');
  console.log('   GET /api/shorturl/<id> - Redirect to original URL');
  console.log('   GET /api/test - Debug info');
});

module.exports = app;