const db = require('../config/database');

// Create Review
const createReview = async (req, res) => {
    try {
        const { hotel_id, booking_id, rating, comment } = req.body;
        const user_id = req.user.id;

        if (!hotel_id || !rating) {
            return res.status(400).json({ 
                success: false, 
                message: 'Hotel ID and rating are required' 
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ 
                success: false, 
                message: 'Rating must be between 1 and 5' 
            });
        }

        const [existingReview] = await db.query(
            'SELECT * FROM reviews WHERE user_id = ? AND hotel_id = ?',
            [user_id, hotel_id]
        );

        if (existingReview.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'You have already reviewed this hotel' 
            });
        }

        if (booking_id) {
            const [bookings] = await db.query(
                'SELECT * FROM bookings WHERE id = ? AND user_id = ? AND hotel_id = ?',
                [booking_id, user_id, hotel_id]
            );

            if (bookings.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Booking not found' 
                });
            }
        }

        const [result] = await db.query(
            'INSERT INTO reviews (user_id, hotel_id, booking_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
            [user_id, hotel_id, booking_id || null, rating, comment]
        );

        res.status(201).json({
            success: true,
            message: 'Review submitted successfully',
            review_id: result.insertId
        });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating review' 
        });
    }
};

// Get Hotel Reviews
const getHotelReviews = async (req, res) => {
    try {
        const { hotel_id } = req.params;

        const [reviews] = await db.query(
            `SELECT 
                r.*,
                u.username,
                u.full_name
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             WHERE r.hotel_id = ?
             ORDER BY r.created_at DESC`,
            [hotel_id]
        );

        const [avgRating] = await db.query(
            'SELECT AVG(rating) as average_rating, COUNT(*) as review_count FROM reviews WHERE hotel_id = ?',
            [hotel_id]
        );

        res.json({
            success: true,
            count: reviews.length,
            average_rating: avgRating[0].average_rating || 0,
            review_count: avgRating[0].review_count,
            reviews
        });
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching reviews' 
        });
    }
};

// Get User Reviews
const getUserReviews = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [reviews] = await db.query(
            `SELECT 
                r.*,
                h.name as hotel_name,
                h.location as hotel_location,
                h.image as hotel_image
             FROM reviews r
             JOIN hotels h ON r.hotel_id = h.id
             WHERE r.user_id = ?
             ORDER BY r.created_at DESC`,
            [user_id]
        );

        res.json({
            success: true,
            count: reviews.length,
            reviews
        });
    } catch (error) {
        console.error('Get user reviews error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching reviews' 
        });
    }
};

// Update Review
const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;
        const user_id = req.user.id;

        if (rating && (rating < 1 || rating > 5)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Rating must be between 1 and 5' 
            });
        }

        const [reviews] = await db.query(
            'SELECT * FROM reviews WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (reviews.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Review not found' 
            });
        }

        await db.query(
            'UPDATE reviews SET rating = ?, comment = ? WHERE id = ?',
            [rating || reviews[0].rating, comment || reviews[0].comment, id]
        );

        res.json({
            success: true,
            message: 'Review updated successfully'
        });
    } catch (error) {
        console.error('Update review error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating review' 
        });
    }
};

// Delete Review
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const [reviews] = await db.query(
            'SELECT * FROM reviews WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (reviews.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Review not found' 
            });
        }

        await db.query('DELETE FROM reviews WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Review deleted successfully'
        });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting review' 
        });
    }
};

module.exports = {
    createReview,
    getHotelReviews,
    getUserReviews,
    updateReview,
    deleteReview
};