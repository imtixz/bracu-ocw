export default () => ({
  port: parseInt(process.env.PORT || '3000'),
  database: {
    uri:
      process.env.MONGODB_URI ||
      'mongodb://admin:password123@localhost:27017/bracu_ocw?authSource=admin',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  email: {
    host: process.env.SMTP_HOST || 'localhost',
    port: parseInt(process.env.SMTP_PORT || '587'),
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    from: process.env.EMAIL_FROM || 'noreply@bracu-ocw.com',
  },
  app: {
    env: process.env.NODE_ENV || 'development',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  },
  magicLink: {
    secret: process.env.MAGIC_LINK_SECRET || 'magic-link-secret',
    expiresIn: process.env.MAGIC_LINK_EXPIRES_IN || '1h',
  },
});
