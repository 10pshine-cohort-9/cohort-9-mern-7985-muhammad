import dotenv from "dotenv";
dotenv.config();
import Jwt from "jsonwebtoken";
import logger from "../utils/logger.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      logger.warn({ url: req.url }, "Access denied: no token");
      return res.status(401).json({
        success: false,
        message: "Access denied. No valid token provided.",
      });
    }

    const decoded = Jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded.userId;
    next();
  } catch (error) {
    logger.warn({ err: error.message }, "Access denied: invalid token");
    return res.status(401).json({
      success: false,
      message: "Access denied. Invalid token.",
    });
  }
};
