import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ResumeScan = sequelize.define('ResumeScan', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
    metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {}
  },
  jobRole: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  extractedSkills: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  requiredSkills: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  matchedSkills: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  missingSkills: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: []
  },
  matchPercentage: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 100
    }
  }
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['createdAt']
    }
  ]
});

export default ResumeScan;