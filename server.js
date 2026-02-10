const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

const EMAIL = "khushi3861.beai23@chitkara.edu.in";

/* ---------- Helper Functions ---------- */

function fibonacci(n) {
  if (n < 0) return [];
  let arr = [0, 1];
  for (let i = 2; i <= n; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }
  return arr.slice(0, n + 1);
}

function isPrime(num) {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  while (b !== 0) {
    let t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function hcfArray(arr) {
  return arr.reduce((a, b) => gcd(a, b));
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

function lcmArray(arr) {
  return arr.reduce((a, b) => lcm(a, b));
}

/* ---------- Routes ---------- */

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

// Main API
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Exactly one key required"
      });
    }

    let key = keys[0];
    let value = body[key];
    let result;

    switch (key) {

      case "fibonacci":
        if (typeof value !== "number")
          throw new Error("Invalid fibonacci input");
        result = fibonacci(value);
        break;

      case "prime":
        if (!Array.isArray(value))
          throw new Error("Invalid prime input");
        result = value.filter(isPrime);
        break;

      case "hcf":
        if (!Array.isArray(value))
          throw new Error("Invalid hcf input");
        result = hcfArray(value);
        break;

      case "lcm":
        if (!Array.isArray(value))
          throw new Error("Invalid lcm input");
        result = lcmArray(value);
        break;

      case "AI":

        if (typeof value !== "string")
          throw new Error("Invalid AI input");

        try {

          const aiResponse = await axios.post(
            `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_KEY}`,
            {
              contents: [
                {
                  parts: [
                    {
                      text: value + " Answer in one word only."
                    }
                  ]
                }
              ]
            }
          );

          let aiText =
            aiResponse?.data?.candidates?.[0]?.content?.parts?.[0]?.text;

          if (!aiText) aiText = "Unknown";

          result = aiText.split(" ")[0];

        } catch (error) {

          console.log("AI ERROR:", error.response?.data || error.message);

          return res.status(500).json({
            is_success: false,
            message: "AI service failed"
          });

        }

        break;

      default:
        return res.status(400).json({
          is_success: false,
          message: "Invalid key"
        });
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data: result
    });

  } catch (err) {

    res.status(500).json({
      is_success: false,
      message: err.message
    });

  }
});

/* ---------- Start Server ---------- */

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});