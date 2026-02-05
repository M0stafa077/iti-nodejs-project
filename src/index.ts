import 'dotenv/config';
import app from './app';
import { Database } from './db/index';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;

// Start server
app.listen(PORT, () => {
  Database.connect().catch((error: unknown) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });

  console.log(`Server is running on port ${PORT}`);
});
