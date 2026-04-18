const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

// Secret key (important)
const SECRET_KEY = "mysecretkey";

// Dummy DB (later replace with real DB)
let users = [
  { 
    username: "admin1", 
    password: "$2b$10$wHh9p9q...hashedpassword1...", // bcrypt se hashed password
    role: "admin",
    fullName: "Admin One", 
    email: "admin@example.com",
    profilePic: "default.png"
  },
  { 
    username: "user1", 
    password: "$2b$10$abcd...hashedpassword2...", // bcrypt se hashed password
    role: "user",
    fullName: "User One", 
    email: "user@example.com",
    profilePic: "default.png"
  }
];
// For testing, roles manually
(async () => {
    const bcrypt = require("bcrypt");

    users.push({
        username: "admin1",
        password: await bcrypt.hash("admin123", 10),
        role: "admin"
    });

    users.push({
        username: "user1",
        password: await bcrypt.hash("user123", 10),
        role: "user"
    });

    users.push({
        username: "guest1",
        password: await bcrypt.hash("guest123", 10),
        role: "guest"
    });
})();

// 🔐 REGISTER API
app.post("/register", async (req, res) => {
    const { username, password, role } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    // Add user with chosen role
    users.push({ username, password: hashedPassword, role: role || "user" });

    res.json({ message: `User registered successfully with role ${role || "user"} ✅` });
});

// 🔐 LOGIN API
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.json({ message: "User not found ❌" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.json({ message: "Wrong password ❌" });
  }

  // Generate token (JWT) me role bhi store kar rahe hain
  const token = jwt.sign({ username, role: user.role }, SECRET_KEY, { expiresIn: "1h" });

  // ✅ Response me role bhi bhej rahe hain
  res.json({ message: "Login successful ✅", token, role: user.role });
});
  
// 🔐 PROTECTED ROUTE
app.get("/dashboard", (req, res) => {
  const token = req.headers["authorization"];

  if (!token) return res.send("Access denied ❌");

  try {
    const verified = jwt.verify(token, SECRET_KEY);
    res.json({ message: "Welcome " + verified.username + " 🎉" });
  } catch {
    res.send("Invalid token ❌");
  }
});

// Start server
app.listen(3000, () => {
  console.log("Secure server running on port 3000 🔐");
});

app.use(express.static("public"));

// 🔐 GET PROFILE
app.get("/profile", (req, res) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "Access denied ❌" });

  try {
    const verified = jwt.verify(token, SECRET_KEY);
    const user = users.find(u => u.username === verified.username);

    if (!user) return res.status(404).json({ message: "User not found ❌" });

    // Return user info (password hide karenge)
    const { password, ...userInfo } = user;
    res.json({ user: userInfo });
  } catch (err) {
    res.status(400).json({ message: "Invalid token ❌" });
  }
});

// 🔐 UPDATE PROFILE
app.put("/profile", async (req, res) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "Access denied ❌" });

  try {
    const verified = jwt.verify(token, SECRET_KEY);
    const user = users.find(u => u.username === verified.username);
    if (!user) return res.status(404).json({ message: "User not found ❌" });

    const { fullName, email } = req.body;
    if (fullName) user.fullName = fullName;
    if (email) user.email = email;

    res.json({ message: "Profile updated successfully ✅", user });
  } catch (err) {
    res.status(400).json({ message: "Invalid token ❌" });
  }
});

// Start server
app.listen(3000, () => {
  console.log("Secure server running on port 3000 🔐");
});

app.put("/change-password", async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const token = req.headers["authorization"];
  const verified = jwt.verify(token, SECRET_KEY);
  const user = users.find(u => u.username === verified.username);
  
  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) return res.json({ message: "Old password is incorrect ❌" });

  user.password = await bcrypt.hash(newPassword, 10);
  res.json({ message: "Password changed successfully ✅" });
});

// 🔐 Authentication middleware
function authenticate(req, res, next) {
    const token = req.headers["authorization"];
    if (!token) return res.status(401).json({ message: "Access denied ❌" });

    try {
        const verified = jwt.verify(token, SECRET_KEY);
        req.user = verified; // username + role
        next();
    } catch {
        res.status(400).json({ message: "Invalid token ❌" });
    }
}

// 🔐 Authentication middleware
function authenticate(req, res, next) {
    const token = req.headers["authorization"];
    if (!token) return res.status(401).json({ message: "Access denied ❌" });

    try {
        const verified = jwt.verify(token, SECRET_KEY);
        req.user = verified; // username + role
        next();
    } catch {
        res.status(400).json({ message: "Invalid token ❌" });
    }
}

// 🔐 Authorization middleware (role-based)
function authorize(allowedRoles) {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden ❌" });
        }
        next();
    }
}

// 🔐 Authorization middleware (role-based)
function authorize(allowedRoles) {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden ❌" });
        }
        next();
    }
}

app.get("/dashboard", authenticate, (req, res) => {
    res.json({ message: `Welcome ${req.user.username} 🎉` });
});

app.get("/admin/users", authenticate, authorize(["admin"]), (req, res) => {
    res.json(users);
});