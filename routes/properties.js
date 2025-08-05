import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { requireAuth } from '../auth/auth.js';
import { protectedEndpointLogging } from '../utils/better-auth-logging.js';

const router = express.Router();

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load data from JSON files
const loadPropertiesData = () => {
  const propertiesPath = path.join(__dirname, '../data/properties.json');
  const propertiesData = fs.readFileSync(propertiesPath, 'utf8');
  return JSON.parse(propertiesData);
};

const loadPropertyDetails = () => {
  const detailsPath = path.join(__dirname, '../data/property-details.json');
  const detailsData = fs.readFileSync(detailsPath, 'utf8');
  return JSON.parse(detailsData);
};

// Get all properties endpoint
const getProperties = async (req, res) => {
  try {
    console.log('=== PROPERTIES REQUEST ===');
    console.log('Authenticated user:', req.user.email);

    // Load properties from JSON file
    const properties = loadPropertiesData();
    console.log('Returning', properties.length, 'properties');

    // In a real app, you might filter properties based on user permissions
    // For now, we'll return all data from the JSON file
    res.json({
      success: true,
      data: properties,
      meta: {
        total: properties.length,
        user: req.user.email,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to fetch properties'
    });
  }
};

// Get single property by ID
const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    // Load data from JSON files
    const properties = loadPropertiesData();
    const propertyDetails = loadPropertyDetails();

    const property = properties.find(p => p.id === id);

    if (!property) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Property not found'
      });
    }

    console.log('=== SINGLE PROPERTY REQUEST ===');
    console.log('Authenticated user:', req.user.email);
    console.log('Returning property:', property.title);

    // Merge basic property data with detailed data
    const detailedProperty = {
      ...property,
      ...propertyDetails[id]
    };

    res.json({
      success: true,
      data: detailedProperty,
      meta: {
        user: req.user.email,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching property:', error);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to fetch property'
    });
  }
};

// Example createProperty function (implement when needed)
// const createProperty = async (req, res) => {
//   try {
//     console.log('=== CREATE PROPERTY REQUEST ===');
//     console.log('Authenticated user:', req.user.email);
//     console.log('Property data:', req.body);
//     
//     // TODO: Implement property creation logic
//     // This would typically involve:
//     // 1. Validating the input data
//     // 2. Saving to database
//     // 3. Returning the created property
//     
//     res.status(501).json({
//       error: 'Not Implemented',
//       message: 'Property creation is not yet implemented'
//     });
//   } catch (error) {
//     console.error('Error creating property:', error);
//     res.status(500).json({
//       error: 'Server Error',
//       message: 'Failed to create property'
//     });
//   }
// };

// Properties routes with logging and authentication
router.get('/', protectedEndpointLogging, requireAuth, getProperties);
router.get('/:id', protectedEndpointLogging, requireAuth, getPropertyById);

// Example POST route (uncomment and implement createProperty when needed)
// router.post('/', 
//   express.json({ limit: process.env.MAX_REQUEST_SIZE || '10mb' }), // JSON parsing for this route
//   protectedEndpointLogging, 
//   requireAuth, 
//   createProperty
// );

export default router;
