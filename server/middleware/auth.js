import jwt from "jsonwebtoken";

const auth = async (req, res, next) => {
  try {
    // Get Token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "Authorization failed" });
    }

    // Verify Token
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach decoded user info to request object
    req.userId = decoded.id;

    next();
  } catch (error) {
    console.log("Auth middleware error: ", error.message);
    return res.status(403).json({ success: false, message: "Invalid token" });
  }
};

export default auth;
