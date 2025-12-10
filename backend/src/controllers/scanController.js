import { ResumeScan } from '../models/index.js';
import { formatDate } from '../utils/helpers.js';

export const getScanHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', order = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows: scans } = await ResumeScan.findAndCountAll({
      where: { userId: req.user.id },
      attributes: [
        'id', 
        'jobRole', 
        'matchPercentage', 
        'createdAt',
        'updatedAt'
      ],
      order: [[sortBy, order]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const formattedScans = scans.map(scan => ({
      ...scan.toJSON(),
      formattedDate: formatDate(scan.createdAt),
      matchLevel: getMatchLevel(scan.matchPercentage)
    }));

    res.json({
      success: true,
      data: {
        scans: formattedScans,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get scan history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching scan history'
    });
  }
};

export const getScanDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const scan = await ResumeScan.findOne({
      where: {
        id,
        userId
      }
    });

    if (!scan) {
      return res.status(404).json({
        success: false,
        message: 'Scan not found or access denied'
      });
    }

    res.json({
      success: true,
      data: {
        ...scan.toJSON(),
        formattedDate: formatDate(scan.createdAt),
        matchLevel: getMatchLevel(scan.matchPercentage)
      }
    });
  } catch (error) {
    console.error('Get scan details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching scan details'
    });
  }
};

export const deleteScan = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const scan = await ResumeScan.findOne({
      where: {
        id,
        userId
      }
    });

    if (!scan) {
      return res.status(404).json({
        success: false,
        message: 'Scan not found or access denied'
      });
    }

    await scan.destroy();

    res.json({
      success: true,
      message: 'Scan deleted successfully'
    });
  } catch (error) {
    console.error('Delete scan error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting scan'
    });
  }
};

const getMatchLevel = (percentage) => {
  if (percentage >= 80) return 'Excellent';
  if (percentage >= 60) return 'Good';
  if (percentage >= 40) return 'Fair';
  return 'Needs Improvement';
};