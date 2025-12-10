import dotenv from 'dotenv';
import app from './src/app.js';
import { syncDatabase } from './src/models/index.js';

dotenv.config();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const startServer = async () => {
  try {
     
    await syncDatabase();
    console.log('Database connected and synced');

     
    app.listen(PORT, () => {
      console.log(`Server running in ${NODE_ENV} mode`);
      console.log(`Listening on port ${PORT}`);
      
      if (NODE_ENV === 'development') {
        console.log(`API Base URL: http://localhost:${PORT}/api`);
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

 
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

 
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

 
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

 
startServer();