const db = require('../config/database');

// Get All Hotels with Filters
const getAllHotels = async (req, res) => {
    try {
        const { location, min_price, max_price, rating, search } = req.query;
        
        let query = `
            SELECT h.*, 
                   COALESCE(AVG(r.rating), 0) as avg_rating,
                   COUNT(DISTINCT r.id) as review_count
            FROM hotels h
            LEFT JOIN reviews r ON h.id = r.hotel_id
            WHERE 1=1
        `;
        const params = [];

        if (location) {
            query += ' AND h.location LIKE ?';
            params.push(`%${location}%`);
        }

        if (min_price) {
            query += ' AND h.price >= ?';
            params.push(min_price);
        }

        if (max_price) {
            query += ' AND h.price <= ?';
            params.push(max_price);
        }

        if (search) {
            query += ' AND (h.name LIKE ? OR h.location LIKE ? OR h.description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        query += ' GROUP BY h.id';

        if (rating) {
            query += ' HAVING avg_rating >= ?';
            params.push(rating);
        }

        query += ' ORDER BY h.created_at DESC';

        const [hotels] = await db.query(query, params);

        res.json({
            success: true,
            count: hotels.length,
            hotels
        });
    } catch (error) {
        console.error('Get hotels error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching hotels' 
        });
    }
};

// Get Single Hotel by ID
const getHotelById = async (req, res) => {
    try {
        const { id } = req.params;

        const [hotels] = await db.query(
            `SELECT h.*, 
                    COALESCE(AVG(r.rating), 0) as avg_rating,
                    COUNT(DISTINCT r.id) as review_count
             FROM hotels h
             LEFT JOIN reviews r ON h.id = r.hotel_id
             WHERE h.id = ?
             GROUP BY h.id`,
            [id]
        );

        if (hotels.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Hotel not found' 
            });
        }

        // Get room types for this hotel
        const [rooms] = await db.query(
            'SELECT * FROM room_types WHERE hotel_id = ?',
            [id]
        );

        res.json({
            success: true,
            hotel: {
                ...hotels[0],
                rooms
            }
        });
    } catch (error) {
        console.error('Get hotel error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching hotel' 
        });
    }
};

// Create Hotel (Admin/Hotel Owner only)
const createHotel = async (req, res) => {
    try {
        const { name, location, description, price, image, amenities } = req.body;

        if (!name || !location || !price) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields' 
            });
        }

        const [result] = await db.query(
            'INSERT INTO hotels (name, location, description, price, image, amenities, owner_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, location, description, price, image, amenities, req.user.id]
        );

        res.status(201).json({
            success: true,
            message: 'Hotel created successfully',
            hotel_id: result.insertId
        });
    } catch (error) {
        console.error('Create hotel error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating hotel' 
        });
    }
};

// Update Hotel
const updateHotel = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, location, description, price, image, amenities } = req.body;

        const [hotels] = await db.query(
            'SELECT * FROM hotels WHERE id = ? AND owner_id = ?',
            [id, req.user.id]
        );

        if (hotels.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Hotel not found or unauthorized' 
            });
        }

        await db.query(
            'UPDATE hotels SET name = ?, location = ?, description = ?, price = ?, image = ?, amenities = ? WHERE id = ?',
            [name, location, description, price, image, amenities, id]
        );

        res.json({
            success: true,
            message: 'Hotel updated successfully'
        });
    } catch (error) {
        console.error('Update hotel error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating hotel' 
        });
    }
};

// Delete Hotel
const deleteHotel = async (req, res) => {
    try {
        const { id } = req.params;

        const [hotels] = await db.query(
            'SELECT * FROM hotels WHERE id = ? AND owner_id = ?',
            [id, req.user.id]
        );

        if (hotels.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Hotel not found or unauthorized' 
            });
        }

        await db.query('DELETE FROM hotels WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Hotel deleted successfully'
        });
    } catch (error) {
        console.error('Delete hotel error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting hotel' 
        });
    }
};

// Get Room Types for Hotel
const getRoomTypes = async (req, res) => {
    try {
        const { hotel_id } = req.params;

        const [rooms] = await db.query(
            'SELECT * FROM room_types WHERE hotel_id = ?',
            [hotel_id]
        );

        res.json({
            success: true,
            rooms
        });
    } catch (error) {
        console.error('Get room types error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching room types' 
        });
    }
};

// Add Room Type
const addRoomType = async (req, res) => {
    try {
        const { hotel_id, name, description, additional_price, availability } = req.body;

        const [result] = await db.query(
            'INSERT INTO room_types (hotel_id, name, description, additional_price, availability) VALUES (?, ?, ?, ?, ?)',
            [hotel_id, name, description, additional_price, availability]
        );

        res.status(201).json({
            success: true,
            message: 'Room type added successfully',
            room_id: result.insertId
        });
    } catch (error) {
        console.error('Add room type error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error adding room type' 
        });
    }
};

module.exports = {
    getAllHotels,
    getHotelById,
    createHotel,
    updateHotel,
    deleteHotel,
    getRoomTypes,
    addRoomType
};