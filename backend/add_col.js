const db = require('./config/db');
db.query('ALTER TABLE routes ADD COLUMN IF NOT EXISTS adherence_percent INTEGER DEFAULT 95')
  .then(() => { console.log('Column added'); process.exit(0); })
  .catch(err => { console.error(err); process.exit(1); });
