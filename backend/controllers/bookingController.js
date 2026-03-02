const db = require('../config/database');

// Create Booking
const createBooking = async (req, res) => {
    try {
        const { hotel_id, room_type_id, check_in, check_out, total_amount, payment_method, payment_status } = req.body;
        const user_id = req.user.id;

        if (!hotel_id || !room_type_id || !check_in || !check_out || !total_amount) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields' 
            });
        }

        const checkInDate = new Date(check_in);
        const checkOutDate = new Date(check_out);
        
        if (checkInDate >= checkOutDate) {
            return res.status(400).json({ 
                success: false, 
                message: 'Check-out date must be after check-in date' 
            });
        }

        const [existingBookings] = await db.query(
            `SELECT * FROM bookings 
             WHERE hotel_id = ? 
             AND room_type_id = ? 
             AND status != 'cancelled'
             AND (
                (check_in <= ? AND check_out >= ?) OR
                (check_in <= ? AND check_out >= ?) OR
                (check_in >= ? AND check_out <= ?)
             )`,
            [hotel_id, room_type_id, check_in, check_in, check_out, check_out, check_in, check_out]
        );

        const [roomTypes] = await db.query(
            'SELECT availability FROM room_types WHERE id = ? AND hotel_id = ?',
            [room_type_id, hotel_id]
        );

        if (roomTypes.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Room type not found' 
            });
        }

        const availableRooms = roomTypes[0].availability;
        
        if (existingBookings.length >= availableRooms) {
            return res.status(400).json({ 
                success: false, 
                message: 'No rooms available for selected dates' 
            });
        }

        const booking_reference = 'HB-' + Math.floor(100000 + Math.random() * 900000);
        
        const [result] = await db.query(
            `INSERT INTO bookings 
             (user_id, hotel_id, room_type_id, check_in, check_out, total_amount, payment_method, payment_status, booking_reference, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id, hotel_id, room_type_id, check_in, check_out, total_amount, payment_method, payment_status || 'pending', booking_reference, 'confirmed']
        );

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            booking: {
                id: result.insertId,
                booking_reference,
                hotel_id,
                room_type_id,
                check_in,
                check_out,
                total_amount,
                status: 'confirmed'
            }
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating booking' 
        });
    }
};

// Get User Bookings
const getUserBookings = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [bookings] = await db.query(
            `SELECT 
                b.*,
                h.name as hotel_name,
                h.location as hotel_location,
                h.image as hotel_image,
                rt.name as room_type_name,
                rt.description as room_description
             FROM bookings b
             JOIN hotels h ON b.hotel_id = h.id
             JOIN room_types rt ON b.room_type_id = rt.id
             WHERE b.user_id = ?
             ORDER BY b.created_at DESC`,
            [user_id]
        );

        res.json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching bookings' 
        });
    }
};

// Get Single Booking
const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const [bookings] = await db.query(
            `SELECT 
                b.*,
                h.name as hotel_name,
                h.location as hotel_location,
                h.image as hotel_image,
                h.description as hotel_description,
                rt.name as room_type_name,
                rt.description as room_description,
                rt.additional_price
             FROM bookings b
             JOIN hotels h ON b.hotel_id = h.id
             JOIN room_types rt ON b.room_type_id = rt.id
             WHERE b.id = ? AND b.user_id = ?`,
            [id, user_id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Booking not found' 
            });
        }

        res.json({
            success: true,
            booking: bookings[0]
        });
    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching booking' 
        });
    }
};

// Update Booking Status
const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const user_id = req.user.id;

        const validStatuses = ['confirmed', 'cancelled', 'completed'];
        
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid status' 
            });
        }

        const [bookings] = await db.query(
            'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Booking not found' 
            });
        }

        await db.query(
            'UPDATE bookings SET status = ? WHERE id = ?',
            [status, id]
        );

        res.json({
            success: true,
            message: 'Booking status updated successfully'
        });
    } catch (error) {
        console.error('Update booking error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating booking' 
        });
    }
};

// Cancel Booking
const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const [bookings] = await db.query(
            'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Booking not found' 
            });
        }

        if (bookings[0].status === 'cancelled') {
            return res.status(400).json({ 
                success: false, 
                message: 'Booking is already cancelled' 
            });
        }

        await db.query(
            'UPDATE bookings SET status = ? WHERE id = ?',
            ['cancelled', id]
        );

        res.json({
            success: true,
            message: 'Booking cancelled successfully'
        });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error cancelling booking' 
        });
    }
};

// Delete Booking
const deleteBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const [bookings] = await db.query(
            'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Booking not found' 
            });
        }

        await db.query('DELETE FROM bookings WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Booking deleted successfully'
        });
    } catch (error) {
        console.error('Delete booking error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting booking' 
        });
    }
};

// Get All Bookings (Admin only)
const getAllBookings = async (req, res) => {
    try {
        const [bookings] = await db.query(
            `SELECT 
                b.*,
                h.name as hotel_name,
                h.location as hotel_location,
                rt.name as room_type_name,
                u.username,
                u.email
             FROM bookings b
             JOIN hotels h ON b.hotel_id = h.id
             JOIN room_types rt ON b.room_type_id = rt.id
             JOIN users u ON b.user_id = u.id
             ORDER BY b.created_at DESC`
        );

        res.json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        console.error('Get all bookings error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching bookings' 
        });
    }
};

module.exports = {
    createBooking,
    getUserBookings,
    getBookingById,
    updateBookingStatus,
    cancelBooking,
    deleteBooking,
    getAllBookings
};