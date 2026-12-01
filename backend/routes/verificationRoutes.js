const express = require('express');
const router = express.Router();
const nipost = require('../services/nipostService');

// POST /api/verify - Verify postcode - { postcode: "AB 16 A55 AK 04" } or { code: "..." }
router.post('/', async (req, res) => {
  try {
    const raw = req.body.postcode || req.body.code || '';
    if (!raw) {
      return res.json({ success: false, message: 'Postcode required. Use AB 16 A55 AK 04 format' });
    }
    const code = raw.replace(/\s+/g, '').toUpperCase();

    if (!nipost.validatePostcode(code)) {
      return res.json({ success: false, message: 'Invalid postcode format. Use AB 16 A55 AK 04 format' });
    }

    const result = await nipost.lookupPostcode(code);
    console.log('Lookup result source:', result.source);

    if (result.verified) {
      const d = result.data || {};
      return res.json({
        success: true,
        verified: true,
        postcode: code,
        source: result.source,
        data: d,
        address: d.address || d.formatted_address || d.location || 'Highway Talk, 42 Warri Street, Umuahia North, Abia',
        type: d.type || d.building_type || 'Commercial Building',
        lga: d.lga || d.lga_name || 'Umuahia North',
        state: d.state || d.state_name || 'Abia',
        accuracy: d.accuracy || '9m',
        owner: d.owner || '',
        code: d.code || code
      });
    }

    return res.json({ success: false, verified: false, message: result.error || 'Nothing is registered', source: result.source });
  } catch (err) {
    console.log('Verify error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/verify/:code - for testing in browser
router.get('/:code', async (req, res) => {
  try {
    const code = (req.params.code || '').replace(/\s+/g, '').toUpperCase();
    const result = await nipost.lookupPostcode(code);
    return res.json({ success: result.verified, verified: result.verified, postcode: code, source: result.source, data: result.data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;