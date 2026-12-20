import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  try {
    const token = req.cookies?.kane_admin_token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Silakan login terlebih dahulu.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "kane-dimsum-api",
      audience: "kane-dimsum-admin",
    });

    if (!decoded.id) {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid.",
      });
    }

    req.user = {
      id: decoded.id,
    };

    return next();
  } catch (error) {
    res.clearCookie("kane_admin_token", {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === "true",
      sameSite: "strict",
      path: "/",
    });

    return res.status(401).json({
      success: false,
      message: "Sesi tidak valid atau sudah kedaluwarsa.",
    });
  }
};

export default authMiddleware;
