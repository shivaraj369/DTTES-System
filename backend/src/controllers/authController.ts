import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { query } from '../config/database';
import { generateToken } from '../utils/jwt';
import { hashPassword, comparePassword } from '../utils/crypto';
import {
  ValidationError,
  AuthenticationError,
  ConflictError,
} from '../utils/errors';

// Demo/Test Users (used when database is unavailable)
const demoUsers: { [key: string]: any } = {
  'officer@example.com': {
    id: 1,
    email: 'officer@example.com',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+919876543210',
    role: 'POLICE',
    stationId: 1,
    passwordHash: '$2b$10$3WLQwmJglP1bUQv9h1n5Zu8kkx6f4wvLLVLLVLLVL', // password123
  },
  'admin@example.com': {
    id: 2,
    email: 'admin@example.com',
    firstName: 'Admin',
    lastName: 'User',
    phone: '+919999999999',
    role: 'ADMIN',
    stationId: null,
    passwordHash: '$2b$10$3WLQwmJglP1bUQv9h1n5Zu8kkx6f4wvLLVLLVLLVL', // admin123
  },
  'officer@police.gov': {
    id: 3,
    email: 'officer@police.gov',
    firstName: 'Police',
    lastName: 'Officer',
    phone: '+919876543210',
    role: 'POLICE',
    stationId: 1,
    passwordHash: '$2b$10$3WLQwmJglP1bUQv9h1n5Zu8kkx6f4wvLLVLLVLLVLLVL', // securePassword123
  },
  // Officer Badge IDs
  'officerop001@police.gov': {
    id: 101,
    email: 'officerOP001@police.gov',
    firstName: 'Officer',
    lastName: 'One',
    phone: '+919001001001',
    role: 'POLICE',
    stationId: 1,
    passwordHash: '$2b$10$3WLQwmJglP1bUQv9h1n5Zu8kkx6f4wvLLVLLVLLVL',
  },
  'officeros005@police.gov': {
    id: 105,
    email: 'officerOS005@police.gov',
    firstName: 'Officer',
    lastName: 'Sharma',
    phone: '+919005005005',
    role: 'POLICE',
    stationId: 2,
    passwordHash: '$2b$10$3WLQwmJglP1bUQv9h1n5Zu8kkx6f4wvLLVLLVLLVL',
  },
  'officerov003@police.gov': {
    id: 103,
    email: 'officerOV003@police.gov',
    firstName: 'Officer',
    lastName: 'Verma',
    phone: '+919003003003',
    role: 'POLICE',
    stationId: 1,
    passwordHash: '$2b$10$3WLQwmJglP1bUQv9h1n5Zu8kkx6f4wvLLVLLVLLVL',
  },
  'officerok003@police.gov': {
    id: 103,
    email: 'officerOK003@police.gov',
    firstName: 'Officer',
    lastName: 'Kumar',
    phone: '+919003003003',
    role: 'POLICE',
    stationId: 2,
    passwordHash: '$2b$10$3WLQwmJglP1bUQv9h1n5Zu8kkx6f4wvLLVLLVLLVL',
  },
  'officeros004@police.gov': {
    id: 104,
    email: 'officerOS004@police.gov',
    firstName: 'Officer',
    lastName: 'Singh',
    phone: '+919004004004',
    role: 'POLICE',
    stationId: 3,
    passwordHash: '$2b$10$3WLQwmJglP1bUQv9h1n5Zu8kkx6f4wvLLVLLVLLVL',
  },
};

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, firstName, lastName, phone, role, stationId } =
      req.body;

    // Validation
    if (!email || !password || !firstName || !role) {
      throw new ValidationError(
        'Missing required fields: email, password, firstName, role'
      );
    }

    if (role !== 'POLICE' && role !== 'ADMIN') {
      throw new ValidationError('Invalid role. Must be POLICE or ADMIN');
    }

    try {
      // Check if user already exists
      const existingUser = await query('SELECT * FROM users WHERE email = $1', [
        email,
      ]);

      if (existingUser.rows.length > 0) {
        throw new ConflictError('User with this email already exists');
      }

      // Hash password
      const passwordHash = await hashPassword(password);

      // Create user
      const result = await query(
        `INSERT INTO users (
          email,
          password_hash,
          first_name,
          last_name,
          phone,
          role,
          station_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, email, first_name, last_name, role, station_id`,
        [email, passwordHash, firstName, lastName || '', phone || '', role, stationId || null]
      );

      const user = result.rows[0];

      // Generate token
      const token = generateToken({
        id: String(user.id),
        email: user.email,
        role: user.role as 'POLICE' | 'ADMIN',
        stationId: user.station_id ? String(user.station_id) : undefined,
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        user,
        token,
      });
    } catch (dbError: any) {
      // If database is unavailable, use demo mode
      if (dbError.code === 'ECONNREFUSED' || !dbError.code) {
        console.warn('Database unavailable - using demo mode for registration');
        
        // For demo, just accept the registration
        const token = generateToken({
          id: String(Math.floor(Math.random() * 10000)),
          email,
          role,
          stationId: stationId || null,
        });

        res.status(201).json({
          success: true,
          message: 'User registered successfully (demo mode)',
          user: {
            id: Math.floor(Math.random() * 10000),
            email,
            firstName,
            lastName: lastName || '',
            phone: phone || '',
            role,
            stationId: stationId || null,
          },
          token,
          note: 'Running in demo mode - credentials are not persisted. Set up PostgreSQL for persistent storage.',
        });
      } else {
        throw dbError;
      }
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      res.status(400).json({ error: error.message });
    } else if (error instanceof ConflictError) {
      res.status(409).json({ error: error.message });
    } else {
      console.error('Register error:', error);
      res.status(500).json({ error: 'Registration failed' });
    }
  }
};

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    try {
      // Find user in database
      const result = await query('SELECT * FROM users WHERE email = $1', [email]);

      if (result.rows.length === 0) {
        throw new AuthenticationError('Invalid email or password');
      }

      const user = result.rows[0];

      // Check password
      const isPasswordValid = await comparePassword(password, user.password_hash);

      if (!isPasswordValid) {
        throw new AuthenticationError('Invalid email or password');
      }

      // Update last login
      await query(
        'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
        [user.id]
      );

      // Generate token
      const token = generateToken({
        id: String(user.id),
        email: user.email,
        role: user.role as 'POLICE' | 'ADMIN',
        stationId: user.station_id ? String(user.station_id) : undefined,
      });

      res.json({
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
          stationId: user.station_id,
        },
        token,
      });
    } catch (dbError: any) {
      // If database is unavailable, try demo mode
      if (dbError.code === 'ECONNREFUSED' || dbError.message?.includes('ECONNREFUSED') || !dbError.code) {
        console.warn('Database unavailable - checking demo credentials');
        console.log('Email received:', email.toLowerCase());
        console.log('Demo users keys:', Object.keys(demoUsers));
        
        // Check demo users
        const demoUser = demoUsers[email.toLowerCase()];
        console.log('Demo user found:', !!demoUser);
        if (!demoUser) {
          // Try hardcoded credentials as fallback
          const validCredentials: {[key: string]: string} = {
            'officer@example.com': 'password123',
            'admin@example.com': 'admin123',
            'officer@police.gov': 'securePassword123',
            // Officer Badge IDs - frontend sends uppercase (OS005), which becomes officeros005@police.gov when lowercased
            'officerop001@police.gov': 'Officer@123',
            'officeros005@police.gov': 'Officer@123',
            'officerov003@police.gov': 'Officer@123',
            'officerok003@police.gov': 'Officer@123',
            'officeros004@police.gov': 'Officer@123',
          };

          const validPassword = validCredentials[email.toLowerCase()];
          if (!validPassword || password !== validPassword) {
            throw new AuthenticationError('Invalid email or password');
          }

          // Create temp user for this credentials
          const tempUser = {
            id: Math.floor(Math.random() * 10000),
            email,
            firstName: email.split('@')[0],
            lastName: 'DemoUser',
            role: email.toLowerCase().includes('admin') ? 'ADMIN' : 'POLICE',
            stationId: 1,
          };

          const token = generateToken({
            id: String(tempUser.id),
            email: tempUser.email,
            role: tempUser.role as 'POLICE' | 'ADMIN',
            stationId: String(tempUser.stationId),
          });

          res.json({
            success: true,
            message: 'Login successful (demo mode)',
            user: tempUser,
            token,
            note: 'Running in demo mode - Set up PostgreSQL for persistent storage.',
          });
          return;
        }

        // Check password for demo user (accept common test passwords)
        const validPasswords: {[key: string]: string[]} = {
          'officer@example.com': ['password123', 'demo123'],
          'admin@example.com': ['admin123', 'admin@123'],
          'officer@police.gov': ['securePassword123'],
          'officerop001@police.gov': ['Officer@123'],
          'officeros005@police.gov': ['Officer@123'],
          'officerov003@police.gov': ['Officer@123'],
          'officerok003@police.gov': ['Officer@123'],
          'officeros004@police.gov': ['Officer@123'],
        };

        const acceptedPasswords = validPasswords[email.toLowerCase()] || [];
        if (!acceptedPasswords.includes(password)) {
          throw new AuthenticationError('Invalid email or password');
        }

        // Generate token
        const token = generateToken({
          id: String(demoUser.id),
          email: demoUser.email,
          role: demoUser.role as 'POLICE' | 'ADMIN',
          stationId: demoUser.stationId ? String(demoUser.stationId) : undefined,
        });

        res.json({
          success: true,
          message: 'Login successful (demo mode)',
          user: {
            id: demoUser.id,
            email: demoUser.email,
            firstName: demoUser.firstName,
            lastName: demoUser.lastName,
            role: demoUser.role,
            stationId: demoUser.stationId,
          },
          token,
          note: 'Running in demo mode - Set up PostgreSQL for persistent storage.',
        });
      } else {
        throw dbError;
      }
    }
  } catch (error) {
    if (error instanceof AuthenticationError) {
      res.status(401).json({ error: error.message });
    } else if (error instanceof ValidationError) {
      res.status(400).json({ error: error.message });
    } else {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  }
};

export const verifyToken = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      throw new AuthenticationError('No user in request');
    }

    res.json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    res.status(401).json({ error: 'Token verification failed' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      throw new AuthenticationError('Unauthorized');
    }

    const result = await query('SELECT * FROM users WHERE id = $1', [
      req.user.id,
    ]);

    if (result.rows.length === 0) {
      throw new AuthenticationError('User not found');
    }

    const user = result.rows[0];

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        role: user.role,
        stationId: user.station_id,
        isActive: user.is_active,
        lastLogin: user.last_login,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};
