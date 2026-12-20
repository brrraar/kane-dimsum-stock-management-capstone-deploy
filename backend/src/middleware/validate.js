import fs from "fs/promises";

const validate = (schema, property = "body") => {
  return async (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: false,
      convert: true,
    });

    if (error) {
      // Jika multer sudah menyimpan gambar, hapus file agar tidak menjadi file yatim.
      if (req.file?.path) {
        try {
          await fs.unlink(req.file.path);
        } catch (cleanupError) {
          if (cleanupError.code !== "ENOENT") console.error("Gagal menghapus upload invalid:", cleanupError);
        }
      }

      return res.status(400).json({
        success: false,
        message: "Validasi data gagal.",
        errors: error.details.map((detail) => ({
          field: detail.path.join("."),
          message: detail.message.replace(/"/g, ""),
        })),
      });
    }

    req[property] = value;
    return next();
  };
};

export default validate;
