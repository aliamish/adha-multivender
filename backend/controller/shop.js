const express = require("express");
const path = require("path");
const router = express.Router();
const fs = require("fs");
const sendToken = require("../utils/jwtToken");
const { isAuthenticated, isSeller } = require("../middleware/Auth");
const sendMail = require("../utils/sendMail");
const jwt = require("jsonwebtoken");
const shop = require("../model/shop");
const { upload } = require("../multer");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/ErrorHandler");

// ✅ Create Shop (file optional)
router.post("/create-shop", upload.single("file"), async (req, res, next) => {
  try {
    const { email } = req.body;
    const filename = req.file?.filename || null; // Optional

    const sellerEmail = await shop.findOne({ email });

    if (sellerEmail) {
      // delete file if exists
      if (filename) {
        fs.unlink(`uploads/${filename}`, (err) => {
          if (err) console.log("File deletion error:", err);
        });
      }
      return next(new ErrorHandler("User already exists", 400));
    }

    const fileUrl = filename
      ? `${req.protocol}://${req.get("host")}/uploads/${filename}`
      : null;

    const seller = {
      name: req.body.name,
      email,
      password: req.body.password,
      address: req.body.address,
      phoneNumber: req.body.phoneNumber,
      zipCode: req.body.zipCode,
      avatar: { url: fileUrl },
    };

    const activationToken = createActivationToken(seller);
    const activationUrl = `http://localhost:3000/seller/activation/${activationToken}`;

    try {
      await sendMail({
        email: seller.email,
        subject: "Activate your shop",
        message: `Hello ${seller.name}, Please click on the link to activate your shop: ${activationUrl}`,
      });

      res.status(201).json({
        success: true,
        message: `Please check your email (${seller.email}) to activate your shop.`,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }

  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

// ✅ Create activation token
const createActivationToken = (seller) => {
  return jwt.sign(seller, process.env.ACTIVATION_SECRET, {
    expiresIn: "24h",
  });
};

// ✅ Activate Seller
router.post(
  "/activation",
  catchAsyncErrors(async (req, res, next) => {
    const { activation_token } = req.body;

    let newSeller;
    try {
      newSeller = jwt.verify(activation_token, process.env.ACTIVATION_SECRET);
    } catch (err) {
      return next(new ErrorHandler("Invalid or expired activation token", 400));
    }

    const { name, email, password, avatar, zipCode, address, phoneNumber } = newSeller;

    let seller = await shop.findOne({ email });
    if (seller) {
      return next(new ErrorHandler("User already exists", 400));
    }

    seller = await shop.create({
      name,
      email,
      avatar,
      password,
      zipCode,
      address,
      phoneNumber,
    });

    res.status(201).json({
      success: true,
      message: "User activated successfully",
      seller,
    });
  })
);


// login shop

router.post("/login-shop", upload.single("avatar"), async (req, res, next) => {
  const filename = req?.file?.filename;
  const { name, email, password } = req.body;

  const userEmail = await shop.findOne({ email });

  if (userEmail) {
    const filePath = `uploads/${filename}`;
    fs.unlink(filePath, (err) => {
      if (err) {
        console.log("File deletion error:", err);
      }
    });
    return next(new ErrorHandler("User already exists", 400));
  }

  const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${filename}`;

  const user = {
    name,
    email,
    password,
    avatar: {
      url: fileUrl,
    },
  };

  const activationToken = createActivationToken(user);
  const activationUrl = `http://localhost:3000/activation/${activationToken}`;

  try {
    await sendMail({
      email: user.email,
      subject: "Activate your account",
      message: `Hello ${user.name}, Please click on the link to activate your account: ${activationUrl}`,
    });

    res.status(201).json({
      success: true,
      message: `Please check your email (${user.email}) to activate your account.`,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});


// Load shop
router.get(
  "/getSeller",
  isSeller,
  catchAsyncErrors(async (req, res, next) => { 
     console.log(req.seller);
    const seller = await shop.findById(req.seller._id);

    if (!seller) {
      return next(new ErrorHandler("User doesn't exist", 400));
    }

    res.status(200).json({
      success: true,
      seller,
    });
  })
);


module.exports = router;
