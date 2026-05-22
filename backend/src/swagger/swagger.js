const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'WES Chat App API',
      version: '1.0.0',
      description: 'Dokumentasi API untuk WES Chat App — Real-time Chat Application',
      contact: {
        name: 'WES Chat Team',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Masukkan JWT token dengan format: Bearer &lt;token&gt;',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', description: 'Pesan error' },
            code: { type: 'string', description: 'Kode error (opsional)' },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            username: { type: 'string' },
            email: { type: 'string' },
            avatar: { type: 'string', nullable: true },
            isOnline: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Room: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            name: { type: 'string' },
            description: { type: 'string', nullable: true },
            createdBy: { type: 'integer' },
            memberCount: { type: 'integer' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Message: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            content: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                username: { type: 'string' },
                avatar: { type: 'string', nullable: true },
              },
            },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            totalPages: { type: 'integer' },
          },
        },
        RegisterInput: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            username: { type: 'string', example: 'john_doe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', format: 'password', example: 'password123' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', format: 'password', example: 'password123' },
          },
        },
        CreateRoomInput: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'General' },
            description: { type: 'string', example: 'Room umum untuk semua' },
          },
        },
        UpdateProfileInput: {
          type: 'object',
          required: ['username'],
          properties: {
            username: { type: 'string', example: 'john_updated' },
            avatar: { type: 'string', format: 'uri', example: 'https://example.com/avatar.png' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Autentikasi pengguna (register, login, session)' },
      { name: 'Users', description: 'Manajemen profil pengguna' },
      { name: 'Rooms', description: 'Manajemen room chat (CRUD, join, leave)' },
      { name: 'Messages', description: 'Riwayat pesan dalam room' },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
