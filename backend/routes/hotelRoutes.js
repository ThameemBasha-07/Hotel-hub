const express = require('express');
const router = express.Router();
const hotelController = require('../controllers/hotelController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.get('/', hotelController.getAllHotels);
router.get('/:id', hotelController.getHotelById);
router.get('/:hotel_id/rooms', hotelController.getRoomTypes);

// Protected routes
router.post('/', authMiddleware, hotelController.createHotel);
router.put('/:id', authMiddleware, hotelController.updateHotel);
router.delete('/:id', authMiddleware, hotelController.deleteHotel);
router.post('/rooms', authMiddleware, hotelController.addRoomType);

module.exports = router;