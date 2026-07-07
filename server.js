const express = require("express");
const cors = require("cors");
const supabase = require("./lib/db");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Signup
app.post("/signup", async (req, res) => {
  const { fullname, email, password } = req.body;

  try {
    // Check if email already exists
    const { data: existingUser, error: checkError } = await supabase
      .from("Signup")
      .select("*")
      .eq("email", email);

    if (checkError) {
      return res.status(400).json({
        error: checkError.message,
      });
    }

    if (existingUser.length > 0) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    // Create new user
    const { data, error } = await supabase
      .from("Signup")
      .insert([
        {
          fullname,
          email,
          password,
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({
        error: error.message,
      });
    }

    res.status(201).json(data);

  } catch (err) {
    res.status(500).json({
      error: "Internal server error",
    });
  }
});

// Login
app.post("/", async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase
      .from("Signup")
      .select("*")
      .eq("email", email)
      .single(); // Get only one user

    if (error) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (data.password !== password) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    res.status(200).json({
      message: "Login successful",
      user: data,
    });

  } catch (err) {
    res.status(500).json({
      error: "Internal server error",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});