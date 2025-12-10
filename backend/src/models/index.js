import sequelize from '../config/database.js';
import User from './User.js';
import ResumeScan from './ResumeScan.js';

 
User.hasMany(ResumeScan, {
  foreignKey: 'userId',
  as: 'scans',
  onDelete: 'CASCADE'
});

ResumeScan.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

const syncDatabase = async (force = false) => {
  try {
    await sequelize.authenticate();
     
    
    await sequelize.sync({ alter: true, force });
     
    
    return sequelize;
  } catch (error) {
    console.error('Database connection or sync failed:', error);
    throw error;
  }
};

export { sequelize, User, ResumeScan, syncDatabase };