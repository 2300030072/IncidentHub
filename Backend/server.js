import 'dotenv/config';
import app from './src/app.js';
import { connectToDatabase } from './src/config/database.js';

const port = Number(process.env.PORT) || 5000;

try {
  await connectToDatabase();

  app.listen(port, () => {
    console.log(`IncidentHub API listening on port ${port}`);
  });
} catch (error) {
  console.error('Failed to start IncidentHub API:', error.message);
  process.exit(1);
}
