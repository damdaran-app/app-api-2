// require("dotenv").config();
// const express = require("express");
// const mongoose = require("mongoose");
// const multer = require("multer");
// const upload = multer();
// const app = express();
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// const productRouter = require("./src/router/level1/product.router");
// const locationRouter = require("./src/router/level1/location.router");
// const loginRouter = require("./src/router/level1/login.router");
// const landingRouter = require("./src/router/level1/landing.router");
// const commentAboutUseRouter = require("./src/router/level1/commentAboutUse.router");
// const sellerInformationRouter = require("./src/router/level1/sellerInformation.router");
// const productPieceRouter = require("./src/router/level1/productPiece.router");
// const exportingCountryRouter = require("./src/router/level1/exportingCountry.router");
// const productTypeRouter = require("./src/router/level1/productType.router");
// const newsRouter = require("./src/router/level1/news.router");
// const productCommentRouter = require("./src/router/level1/productComment.router");
// const newsCommentRouter = require("./src/router/level1/newsComment.router");
// const authRouter = require("./src/router/level1/auth.router");
// const cors = require("cors");

// app.use(
//   cors({
//     origin: process.env.SITE_ADDRESS,
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Authorization", "Content-Type"],
//     credentials: true,
//   }),
// );

// app.use("/project/api", productRouter);
// app.use("/project/api", locationRouter);
// // app.use("/project/api", loginRouter);
// app.use("/project/api", landingRouter);
// app.use("/project/api", commentAboutUseRouter);
// app.use("/project/api", sellerInformationRouter);
// app.use("/project/api", productPieceRouter);
// app.use("/project/api", exportingCountryRouter);
// app.use("/project/api", productTypeRouter);
// app.use("/project/api", newsRouter);
// app.use("/project/api", productCommentRouter);
// app.use("/project/api", newsCommentRouter);
// app.use("/project/api", authRouter);

// // const PORT = process.env.PORT || 3000;
// const PORT2 = process.env.PORT || 4001;

// async function startServer() {
//   try {
//     // await mongoose.connect(process.env.PARSPACK_MONGODB_URI, {
//     //   serverSelectionTimeoutMS: 15000,
//     // });
//     await mongoose.connect(process.env.MONGODB_URI, {
//       serverSelectionTimeoutMS: 15000,
//     });

//     app.listen(PORT2, () => {
//       console.log(`Server running on port ${PORT2}`);
//     });
//     console.log("MongoDB connected");
//   } catch (err) {
//     console.log("MongoDB connection failed:", err);
//   }

//   app.listen(PORT2, () => {
//     console.log(`Server running on port ${PORT2}`);
//   });
// }

// startServer();




require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// =====================================
// Middleware
// =====================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: process.env.SITE_ADDRESS,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
    credentials: true,
  })
);

// =====================================
// Routers
// =====================================

const productRouter = require("./src/router/level1/product.router");
const locationRouter = require("./src/router/level1/location.router");
// const loginRouter = require("./src/router/level1/login.router");
const landingRouter = require("./src/router/level1/landing.router");
const commentAboutUseRouter = require("./src/router/level1/commentAboutUse.router");
const sellerInformationRouter = require("./src/router/level1/sellerInformation.router");
const productPieceRouter = require("./src/router/level1/productPiece.router");
const exportingCountryRouter = require("./src/router/level1/exportingCountry.router");
const productTypeRouter = require("./src/router/level1/productType.router");
const newsRouter = require("./src/router/level1/news.router");
const productCommentRouter = require("./src/router/level1/productComment.router");
const newsCommentRouter = require("./src/router/level1/newsComment.router");
const authRouter = require("./src/router/level1/auth.router");

// =====================================
// Root Routes
// =====================================

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Express API is running!",
    status: "success",
  });
});

app.get("/healthz", (req, res) => {
  res.status(200).json({
    status: "ok",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
  });
});

// =====================================
// MongoDB Connection
// =====================================

let dbConnectionPromise;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined!");
  }

  if (!dbConnectionPromise) {
    dbConnectionPromise = mongoose
      .connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 15000,
      })
      .catch((error) => {
        dbConnectionPromise = null;
        throw error;
      });
  }

  await dbConnectionPromise;
}

// =====================================
// Database Middleware
// =====================================

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection failed:", error);

    res.status(503).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

// =====================================
// API Routes
// =====================================

app.use("/project/api", productRouter);
app.use("/project/api", locationRouter);
// app.use("/project/api", loginRouter);
app.use("/project/api", landingRouter);
app.use("/project/api", commentAboutUseRouter);
app.use("/project/api", sellerInformationRouter);
app.use("/project/api", productPieceRouter);
app.use("/project/api", exportingCountryRouter);
app.use("/project/api", productTypeRouter);
app.use("/project/api", newsRouter);
app.use("/project/api", productCommentRouter);
app.use("/project/api", newsCommentRouter);
app.use("/project/api", authRouter);

// =====================================
// 404 Handler
// =====================================

app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
    path: req.originalUrl,
  });
});

// =====================================
// Local Development
// =====================================

const PORT = process.env.PORT || 4001;

if (require.main === module) {
  connectDB()
    .then(() => {
      console.log("MongoDB connected successfully");

      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error("Server startup failed:", error);
      process.exit(1);
    });
}

// =====================================
// Vercel Export
// =====================================

module.exports = app;
