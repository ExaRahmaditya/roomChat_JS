const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/rooms:
 *   get:
 *     summary: Ambil semua room yang tersedia
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar semua room
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 rooms:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Room'
 *       401:
 *         description: Tidak terautentikasi
 */
router.get('/', authMiddleware, roomController.getAllRooms);

/**
 * @swagger
 * /api/rooms:
 *   post:
 *     summary: Buat room baru
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRoomInput'
 *     responses:
 *       201:
 *         description: Room berhasil dibuat
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Room berhasil dibuat
 *                 room:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     description:
 *                       type: string
 *                     createdBy:
 *                       type: integer
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       409:
 *         description: Nama room sudah digunakan
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       400:
 *         description: Nama room wajib diisi
 *       401:
 *         description: Tidak terautentikasi
 */
router.post('/', authMiddleware, roomController.createRoom);

/**
 * @swagger
 * /api/rooms/{id}:
 *   get:
 *     summary: Ambil detail satu room (termasuk daftar member)
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID room
 *     responses:
 *       200:
 *         description: Detail room
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 createdBy:
 *                   type: integer
 *                 members:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Room tidak ditemukan
 *       400:
 *         description: ID room tidak valid
 */
router.get('/:id', authMiddleware, roomController.getRoomDetail);

/**
 * @swagger
 * /api/rooms/{id}/join:
 *   post:
 *     summary: User bergabung ke room
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID room
 *     responses:
 *       200:
 *         description: Berhasil bergabung
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Berhasil bergabung ke room General
 *       400:
 *         description: Anda sudah bergabung di room ini
 *       404:
 *         description: Room tidak ditemukan
 */
router.post('/:id/join', authMiddleware, roomController.joinRoom);

/**
 * @swagger
 * /api/rooms/{id}/leave:
 *   delete:
 *     summary: User keluar dari room
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID room
 *     responses:
 *       200:
 *         description: Berhasil keluar
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Berhasil keluar dari room General
 *       400:
 *         description: Anda belum bergabung di room ini
 *       404:
 *         description: Room tidak ditemukan
 */
router.delete('/:id/leave', authMiddleware, roomController.leaveRoom);

/**
 * @swagger
 * /api/rooms/{id}/messages:
 *   get:
 *     summary: Ambil riwayat pesan dalam room (dengan pagination)
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID room
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Halaman ke-
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Jumlah pesan per halaman
 *     responses:
 *       200:
 *         description: Riwayat pesan
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 messages:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Message'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       403:
 *         description: Anda tidak memiliki akses ke room ini
 *       404:
 *         description: Room tidak ditemukan
 */
router.get('/:id/messages', authMiddleware, messageController.getRoomMessages);

module.exports = router;
