import jwt from 'jsonwebtoken';

export const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET || 'campusvoice_jwt_secret_key_secure_2026',
    { expiresIn: '7d' }
  );
};

export const verifyJwt = (token) => {
  return jwt.verify(
    token,
    process.env.JWT_SECRET || 'campusvoice_jwt_secret_key_secure_2026'
  );
};
