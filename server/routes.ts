import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertStudentSchema, updateStudentSchema, studentLoginSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import multer from "multer";
import path from "path";
import fs from "fs";
import "./types"; // Import session types

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads', 'profiles');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Serve uploaded files
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Admin check middleware (for this demo, any authenticated user is admin)
  const isAdmin = isAuthenticated;

  // Student management routes (Admin only)
  app.get('/api/students', isAdmin, async (req, res) => {
    try {
      const students = await storage.getAllStudents();
      res.json(students);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.post('/api/students', isAdmin, upload.single('profilePhoto'), async (req, res) => {
    try {
      const validatedData = insertStudentSchema.parse(req.body);
      
      // Check if username or email already exists
      const existingByUsername = await storage.getStudentByUsername(validatedData.username);
      if (existingByUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingByEmail = await storage.getStudentByEmail(validatedData.email);
      if (existingByEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);

      // Handle profile photo
      let profilePhotoUrl = null;
      if (req.file) {
        profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;
      }

      const studentData = {
        ...validatedData,
        password: hashedPassword,
        profilePhotoUrl,
        isActive: validatedData.isActive ?? true,
      };

      const student = await storage.createStudent(studentData);
      
      // Don't return password
      const { password, ...studentResponse } = student;
      res.json(studentResponse);
    } catch (error) {
      console.error("Error creating student:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create student" });
    }
  });

  app.put('/api/students/:id', isAdmin, upload.single('profilePhoto'), async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = updateStudentSchema.parse(req.body);

      // Handle profile photo
      if (req.file) {
        validatedData.profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;
      }

      // Hash password if provided
      if (validatedData.password) {
        validatedData.password = await bcrypt.hash(validatedData.password, 10);
      }

      const student = await storage.updateStudent(id, validatedData);
      
      // Don't return password
      const { password, ...studentResponse } = student;
      res.json(studentResponse);
    } catch (error) {
      console.error("Error updating student:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to update student" });
    }
  });

  app.delete('/api/students/:id', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteStudent(id);
      res.json({ message: "Student deleted successfully" });
    } catch (error) {
      console.error("Error deleting student:", error);
      res.status(500).json({ message: "Failed to delete student" });
    }
  });

  app.patch('/api/students/:id/status', isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      
      const student = await storage.toggleStudentStatus(id, isActive);
      
      // Don't return password
      const { password, ...studentResponse } = student;
      res.json(studentResponse);
    } catch (error) {
      console.error("Error updating student status:", error);
      res.status(500).json({ message: "Failed to update student status" });
    }
  });

  // Student authentication routes
  app.post('/api/student/login', async (req, res) => {
    try {
      const { username, password } = studentLoginSchema.parse(req.body);
      
      const student = await storage.getStudentByUsername(username);
      if (!student) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      if (!student.isActive) {
        return res.status(401).json({ message: "Account is inactive. Please contact administrator." });
      }

      const isValidPassword = await bcrypt.compare(password, student.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      // Store student session
      req.session.studentId = student.id;
      
      // Don't return password
      const { password: _, ...studentResponse } = student;
      res.json(studentResponse);
    } catch (error) {
      console.error("Error during student login:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Login failed" });
    }
  });

  app.post('/api/student/logout', (req, res) => {
    req.session.studentId = null;
    res.json({ message: "Logged out successfully" });
  });

  app.get('/api/student/profile', async (req, res) => {
    try {
      const studentId = req.session.studentId;
      if (!studentId) {
        return res.status(401).json({ message: "Not logged in" });
      }

      const student = await storage.getStudent(studentId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      // Don't return password
      const { password, ...studentResponse } = student;
      res.json(studentResponse);
    } catch (error) {
      console.error("Error fetching student profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.put('/api/student/profile', upload.single('profilePhoto'), async (req, res) => {
    try {
      const studentId = req.session.studentId;
      if (!studentId) {
        return res.status(401).json({ message: "Not logged in" });
      }

      const validatedData = updateStudentSchema.parse(req.body);

      // Handle profile photo
      if (req.file) {
        validatedData.profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;
      }

      // Hash password if provided
      if (validatedData.password) {
        validatedData.password = await bcrypt.hash(validatedData.password, 10);
      }

      const student = await storage.updateStudent(studentId, validatedData);
      
      // Don't return password
      const { password, ...studentResponse } = student;
      res.json(studentResponse);
    } catch (error) {
      console.error("Error updating student profile:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to update profile" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
