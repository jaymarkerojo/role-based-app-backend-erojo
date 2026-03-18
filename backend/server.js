const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const SECRET = "secretkey";

// in-memory database
let users = [
  {
    username: "admin@example.com",
    password: bcrypt.hashSync("Password123!", 10),
    role: "Admin"
  }
];

// REGISTER
app.post("/api/register", async (req, res) => {
  const { username, password, role } = req.body;

  const exists = users.find(u => u.username === username);
  if (exists) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  users.push({
    username,
    password: hashedPassword,
    role
  });

  res.json({ message: "Registered successfully" });
  console.log(users);
});


// LOGIN
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) return res.status(400).json({ message: "User not found" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ message: "Wrong password" });

  const token = jwt.sign(
    { username: user.username, role: user.role },
    SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token, role: user.role });
});

// ADMIN PROTECTED ROUTE
app.get("/api/admin", (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token" });

  const token = auth.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);

    if (decoded.role !== "Admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ message: "Welcome Admin!" });
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));