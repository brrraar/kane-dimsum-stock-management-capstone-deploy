import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import authModel from "../models/authModel.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true",
  sameSite: "strict",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

const clearCookieOptions = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true",
  sameSite: "strict",
  path: "/",
};

const authController = {
  async login(req, res, next) {
    try {
      const { username, password } = req.body;

      if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message: "Username dan password wajib diisi.",
        });
      }

      const user = await authModel.findByUsername(username.trim());

      if (!user || !user.is_active) {
        return res.status(401).json({
          success: false,
          message: "Username atau password salah.",
        });
      }

      const passwordValid = await bcrypt.compare(password, user.password);

      if (!passwordValid) {
        return res.status(401).json({
          success: false,
          message: "Username atau password salah.",
        });
      }

      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
        issuer: "kane-dimsum-api",
        audience: "kane-dimsum-admin",
      });

      res.cookie("kane_admin_token", token, cookieOptions);

      return res.status(200).json({
        success: true,
        message: "Login berhasil.",
        data: {
          id: user.id,
          name: user.name,
          username: user.username,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authModel.findById(req.user.id);

      if (!user || !user.is_active) {
        res.clearCookie("kane_admin_token", clearCookieOptions);

        return res.status(401).json({
          success: false,
          message: "Akun tidak ditemukan atau tidak aktif.",
        });
      }

      return res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  },

  logout(req, res) {
    res.clearCookie("kane_admin_token", clearCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logout berhasil.",
    });
  },
};

export default authController;
