const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Allow cross-origin requests (needed when Angular dev server proxies to this)
app.use(cors());

/**
 * Load the contractors JSON file once at startup.
 * The file contains 58 contractors pre-sorted alphabetically by lastName.
 */
const contractors = require(
  path.join(__dirname, '..', 'src', 'assets', 'contractors.json')
);

/**
 * GET /api/contractors?name=<value>
 *
 * This single endpoint handles both initial search and cursor-based pagination.
 * The `name` query parameter serves a dual purpose:
 *
 *   SEARCH (partial match):
 *     GET /api/contractors?name=an
 *     → Finds the first contractor whose lastName or firstName contains "an"
 *     → Returns that contractor + the next 9 items below it (10 total)
 *     → Example: Brown(Ayanda) + Campbell + Chetty + ... = 10 items
 *
 *   PAGINATION (exact lastName match):
 *     GET /api/contractors?name=edwards
 *     → "Edwards" exactly matches a lastName → treat as cursor
 *     → Returns the 10 items AFTER Edwards (starts at Erasmus)
 *     → This is how the frontend fetches the next page:
 *        the cursor is the lastName of the last item from the previous page
 *
 * How the API distinguishes search vs pagination:
 *   1. First, check if `name` exactly matches any contractor's lastName (case-insensitive)
 *   2. If YES → pagination mode: start AFTER that contractor
 *   3. If NO  → search mode: find first partial match, start AT that contractor
 *
 * Response shape:
 *   {
 *     items: Contractor[],  // up to 10 contractors for this page
 *     hasMore: boolean       // true if more items exist beyond this page
 *   }
 */
app.get('/api/contractors', (req, res) => {
  const name = (req.query.name || '').toLowerCase().trim();

  // No search term → return the first 10 contractors
  if (!name) {
    return res.json({
      items: contractors.slice(0, 10),
      hasMore: contractors.length > 10,
    });
  }

  // Step 1: Check for exact lastName match (pagination / cursor)
  const exactIndex = contractors.findIndex(
    (c) => c.lastName.toLowerCase() === name
  );

  let startIndex;

  if (exactIndex !== -1) {
    // Exact match found → this is a cursor from the previous page.
    // Start AFTER this contractor (they were already shown).
    startIndex = exactIndex + 1;
  } else {
    // No exact match → this is a new search.
    // Find the first contractor whose lastName or firstName contains the search term.
    startIndex = contractors.findIndex(
      (c) =>
        c.lastName.toLowerCase().includes(name) ||
        c.firstName.toLowerCase().includes(name)
    );

    // No match at all → return empty results
    if (startIndex === -1) {
      return res.json({ items: [], hasMore: false });
    }
  }

  // Slice 10 items starting at the resolved position
  const items = contractors.slice(startIndex, startIndex + 10);

  // hasMore = true if there are contractors beyond this page
  const hasMore = startIndex + 10 < contractors.length;

  res.json({ items, hasMore });
});

app.listen(PORT, () => {
  console.log(`Contractors API running at http://localhost:${PORT}/api/contractors`);
});
